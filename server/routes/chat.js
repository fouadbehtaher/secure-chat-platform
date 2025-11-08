const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// Get chat rooms (protected route)
router.get('/rooms', authenticateToken, (req, res) => {
  // In production, fetch from database
  const rooms = [
    { id: 'general', name: 'General', description: 'General discussion' },
    { id: 'tech', name: 'Technology', description: 'Tech talk' },
    { id: 'random', name: 'Random', description: 'Random conversations' }
  ];
  
  res.json({ rooms });
});

// Create chat room (protected route)
router.post('/rooms', authenticateToken, (req, res) => {
  const { name, description } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: 'Room name is required' });
  }

  // In production, save to database
  const room = {
    id: `room-${Date.now()}`,
    name,
    description: description || '',
    createdBy: req.user.username,
    createdAt: new Date().toISOString()
  };

  res.status(201).json({ room });
});

module.exports = router;
