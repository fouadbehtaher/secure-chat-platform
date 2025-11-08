// Application state
let socket = null;
let currentUser = null;
let authToken = null;
let currentRoom = null;
let cryptoService = null;
let typingTimeout = null;

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
  // Initialize crypto service
  cryptoService = new CryptoService();
  await cryptoService.initialize();

  // Check for existing session
  const token = localStorage.getItem('authToken');
  if (token) {
    authToken = token;
    await verifyToken();
  }

  setupAuthHandlers();
});

// Setup authentication event handlers
function setupAuthHandlers() {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabButtons = document.querySelectorAll('.tab-btn');

  // Tab switching
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (tab === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
      } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
      }
      clearError();
    });
  });

  // Login form
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    await login(username, password);
  });

  // Register form
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;
    await register(username, password);
  });
}

// API calls
async function register(username, password) {
  try {
    clearError();
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();
        
    if (!response.ok) {
      showError(data.error || 'Registration failed');
      return;
    }

    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem('authToken', authToken);
        
    await initializeChat();
  } catch (error) {
    showError('Registration failed: ' + error.message);
  }
}

async function login(username, password) {
  try {
    clearError();
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();
        
    if (!response.ok) {
      showError(data.error || 'Login failed');
      return;
    }

    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem('authToken', authToken);
        
    await initializeChat();
  } catch (error) {
    showError('Login failed: ' + error.message);
  }
}

async function verifyToken() {
  try {
    const response = await fetch('/api/auth/verify', {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    if (response.ok) {
      const data = await response.json();
      currentUser = data.user;
      await initializeChat();
    } else {
      localStorage.removeItem('authToken');
      authToken = null;
    }
  } catch (error) {
    console.error('Token verification failed:', error);
    localStorage.removeItem('authToken');
    authToken = null;
  }
}

async function initializeChat() {
  // Switch to chat screen
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('chat-screen').classList.remove('hidden');
    
  // Set username
  document.getElementById('current-username').textContent = currentUser.username;
    
  // Setup logout
  document.getElementById('logout-btn').addEventListener('click', logout);
    
  // Connect to socket
  connectSocket();
    
  // Load rooms
  await loadRooms();
    
  // Setup message handlers
  setupMessageHandlers();
}

function connectSocket() {
  socket = io({
    auth: { token: authToken }
  });

  socket.on('connect', async () => {
    updateStatus('Connected', true);
    console.log('Connected to server');
        
    // Share public key
    const publicKey = await cryptoService.exportPublicKey();
    socket.emit('crypto:publicKey', publicKey);
  });

  socket.on('disconnect', () => {
    updateStatus('Disconnected', false);
    console.log('Disconnected from server');
  });

  socket.on('connect_error', (error) => {
    updateStatus('Connection Error', false);
    console.error('Connection error:', error);
  });

  socket.on('users:update', (users) => {
    updateUsersList(users);
  });

  socket.on('room:userJoined', (data) => {
    addSystemMessage(`${data.username} joined the room`);
  });

  socket.on('room:userLeft', (data) => {
    addSystemMessage(`${data.username} left the room`);
  });

  socket.on('message:receive', async (data) => {
    await receiveMessage(data);
  });

  socket.on('typing:indicator', (data) => {
    showTypingIndicator(data);
  });
}

async function loadRooms() {
  try {
    const response = await fetch('/api/chat/rooms', {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    if (response.ok) {
      const data = await response.json();
      displayRooms(data.rooms);
    }
  } catch (error) {
    console.error('Failed to load rooms:', error);
  }
}

function displayRooms(rooms) {
  const roomsList = document.getElementById('rooms-list');
  roomsList.innerHTML = '';

  rooms.forEach(room => {
    const roomEl = document.createElement('div');
    roomEl.className = 'room-item';
    roomEl.innerHTML = `
            <div class="room-name">📁 ${room.name}</div>
            <div class="room-desc">${room.description}</div>
        `;
    roomEl.addEventListener('click', () => joinRoom(room));
    roomsList.appendChild(roomEl);
  });
}

function updateUsersList(users) {
  const usersList = document.getElementById('users-list');
  const usersCount = document.getElementById('users-count');
    
  usersCount.textContent = users.length;
  usersList.innerHTML = '';

  users.forEach(user => {
    if (user.username !== currentUser.username) {
      const userEl = document.createElement('div');
      userEl.className = 'user-item';
      userEl.innerHTML = `
                <span class="status-dot online"></span>
                <span class="username">${user.username}</span>
            `;
      userEl.addEventListener('click', () => startDirectMessage(user));
      usersList.appendChild(userEl);
    }
  });
}

function joinRoom(room) {
  if (currentRoom) {
    socket.emit('room:leave', currentRoom.id);
  }

  currentRoom = room;
  socket.emit('room:join', room.id);
    
  document.getElementById('chat-title').textContent = `# ${room.name}`;
  document.getElementById('messages-container').innerHTML = '';
  document.getElementById('message-input').disabled = false;
  document.getElementById('send-btn').disabled = false;
    
  addSystemMessage(`Joined ${room.name}`);
}

function startDirectMessage(user) {
  // Implement direct messaging
  console.log('Start DM with:', user);
}

function setupMessageHandlers() {
  const messageInput = document.getElementById('message-input');
  const sendBtn = document.getElementById('send-btn');

  messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    } else {
      handleTyping();
    }
  });

  sendBtn.addEventListener('click', sendMessage);
}

function handleTyping() {
  if (currentRoom) {
    socket.emit('typing:start', currentRoom.id);
        
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      socket.emit('typing:stop', currentRoom.id);
    }, 1000);
  }
}

async function sendMessage() {
  const input = document.getElementById('message-input');
  const message = input.value.trim();

  if (!message || !currentRoom) return;

  try {
    // Encrypt message
    const encrypted = await cryptoService.encryptMessage(message);
        
    if (!encrypted) {
      console.error('Message encryption failed');
      return;
    }

    // Send encrypted message
    socket.emit('message:send', {
      roomId: currentRoom.id,
      encryptedMessage: encrypted,
      timestamp: Date.now()
    });

    // Display own message
    addMessage({
      username: currentUser.username,
      message: message,
      timestamp: Date.now(),
      isOwn: true
    });

    input.value = '';
    socket.emit('typing:stop', currentRoom.id);
  } catch (error) {
    console.error('Failed to send message:', error);
  }
}

async function receiveMessage(data) {
  try {
    // Decrypt message
    const decrypted = await cryptoService.decryptMessage(
      data.encryptedMessage.encrypted,
      data.encryptedMessage.iv
    );

    addMessage({
      username: data.senderUsername,
      message: decrypted,
      timestamp: data.timestamp,
      isOwn: false
    });
  } catch (error) {
    console.error('Failed to receive message:', error);
  }
}

function addMessage(data) {
  const container = document.getElementById('messages-container');
  const messageEl = document.createElement('div');
  messageEl.className = `message ${data.isOwn ? 'own' : ''}`;
    
  const time = new Date(data.timestamp).toLocaleTimeString();
    
  messageEl.innerHTML = `
        <div class="message-header">
            <span class="message-username">${data.username}</span>
            <span class="message-time">${time}</span>
        </div>
        <div class="message-content">${escapeHtml(data.message)}</div>
    `;
    
  container.appendChild(messageEl);
  container.scrollTop = container.scrollHeight;
}

function addSystemMessage(text) {
  const container = document.getElementById('messages-container');
  const messageEl = document.createElement('div');
  messageEl.className = 'message system';
  messageEl.innerHTML = `<div class="message-content">${escapeHtml(text)}</div>`;
  container.appendChild(messageEl);
  container.scrollTop = container.scrollHeight;
}

function showTypingIndicator(data) {
  const indicator = document.getElementById('typing-indicator');
  const text = indicator.querySelector('.typing-text');
    
  if (data.isTyping) {
    text.textContent = `${data.username} is typing...`;
    indicator.classList.remove('hidden');
  } else {
    indicator.classList.add('hidden');
  }
}

function updateStatus(text, isConnected) {
  const statusText = document.getElementById('status-text');
  const statusIndicator = document.getElementById('status-indicator');
    
  statusText.textContent = text;
  statusIndicator.className = `status-dot ${isConnected ? 'online' : 'offline'}`;
}

function logout() {
  if (socket) {
    socket.disconnect();
  }
  localStorage.removeItem('authToken');
  authToken = null;
  currentUser = null;
  currentRoom = null;
    
  document.getElementById('chat-screen').classList.add('hidden');
  document.getElementById('auth-screen').classList.remove('hidden');
}

function showError(message) {
  const errorEl = document.getElementById('auth-error');
  errorEl.textContent = message;
  errorEl.style.display = 'block';
}

function clearError() {
  const errorEl = document.getElementById('auth-error');
  errorEl.textContent = '';
  errorEl.style.display = 'none';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
