require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const { authenticateSocket } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
});
app.use(limiter);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);

// Serve static files
app.use(express.static('public'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Socket.IO connection handling
const activeUsers = new Map();
const chatRooms = new Map();

io.use(authenticateSocket);

io.on('connection', (socket) => {
  console.log('New client connected:', socket.user.username);
  
  // Store active user
  activeUsers.set(socket.user.id, {
    socketId: socket.id,
    username: socket.user.username,
    publicKey: null
  });

  // Broadcast user list update
  io.emit('users:update', Array.from(activeUsers.values()));

  // Handle public key exchange
  socket.on('crypto:publicKey', (publicKey) => {
    const user = activeUsers.get(socket.user.id);
    if (user) {
      user.publicKey = publicKey;
      activeUsers.set(socket.user.id, user);
      io.emit('users:update', Array.from(activeUsers.values()));
    }
  });

  // Join room
  socket.on('room:join', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.user.username} joined room ${roomId}`);
    
    if (!chatRooms.has(roomId)) {
      chatRooms.set(roomId, new Set());
    }
    chatRooms.get(roomId).add(socket.user.id);
    
    socket.to(roomId).emit('room:userJoined', {
      userId: socket.user.id,
      username: socket.user.username
    });
  });

  // Leave room
  socket.on('room:leave', (roomId) => {
    socket.leave(roomId);
    console.log(`User ${socket.user.username} left room ${roomId}`);
    
    if (chatRooms.has(roomId)) {
      chatRooms.get(roomId).delete(socket.user.id);
      if (chatRooms.get(roomId).size === 0) {
        chatRooms.delete(roomId);
      }
    }
    
    socket.to(roomId).emit('room:userLeft', {
      userId: socket.user.id,
      username: socket.user.username
    });
  });

  // Handle encrypted messages
  socket.on('message:send', (data) => {
    const { roomId, encryptedMessage, timestamp, recipientId } = data;
    
    // Validate message data
    if (!encryptedMessage || !timestamp) {
      socket.emit('error', { message: 'Invalid message data' });
      return;
    }

    // If recipientId is specified, send direct message
    if (recipientId) {
      const recipient = activeUsers.get(recipientId);
      if (recipient) {
        io.to(recipient.socketId).emit('message:receive', {
          senderId: socket.user.id,
          senderUsername: socket.user.username,
          encryptedMessage,
          timestamp,
          isDirect: true
        });
      }
    } else if (roomId) {
      // Broadcast to room
      socket.to(roomId).emit('message:receive', {
        senderId: socket.user.id,
        senderUsername: socket.user.username,
        encryptedMessage,
        timestamp,
        roomId
      });
    }
  });

  // Handle typing indicator
  socket.on('typing:start', (roomId) => {
    socket.to(roomId).emit('typing:indicator', {
      userId: socket.user.id,
      username: socket.user.username,
      isTyping: true
    });
  });

  socket.on('typing:stop', (roomId) => {
    socket.to(roomId).emit('typing:indicator', {
      userId: socket.user.id,
      username: socket.user.username,
      isTyping: false
    });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.user.username);
    activeUsers.delete(socket.user.id);
    
    // Remove from all rooms
    chatRooms.forEach((users, roomId) => {
      if (users.has(socket.user.id)) {
        users.delete(socket.user.id);
        io.to(roomId).emit('room:userLeft', {
          userId: socket.user.id,
          username: socket.user.username
        });
      }
    });
    
    io.emit('users:update', Array.from(activeUsers.values()));
  });
});

// Error handling
app.use((err, req, res) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Secure chat server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  if (process.env.TOR_ENABLED === 'true') {
    console.log('Tor integration enabled');
  }
});

module.exports = { app, server, io };
