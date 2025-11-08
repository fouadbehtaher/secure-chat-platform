# Quick Start Guide

Get the Secure Chat Platform up and running in 5 minutes!

## Prerequisites

- Node.js v14+ installed ([Download](https://nodejs.org/))
- A terminal/command prompt
- A modern web browser

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/fouadbehtaher/secure-chat-platform.git
cd secure-chat-platform
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages.

### 3. Configure Environment

```bash
cp .env.example .env
```

**Optional**: Edit `.env` to customize settings (default values work for local development).

### 4. Start the Server

```bash
npm start
```

You should see:
```
Secure chat server running on port 3000
Environment: development
```

### 5. Open in Browser

Navigate to: **http://localhost:3000**

## First Time Use

### Register an Account

1. Click the **Register** tab
2. Enter a username (minimum 3 characters)
3. Enter a password (minimum 8 characters)
4. Click **Register**

### Start Chatting

1. After registration, you'll automatically be logged in
2. Select a chat room from the sidebar (General, Technology, or Random)
3. Type your message in the input box
4. Click **Send** or press Enter

**🔒 Note**: All messages are automatically encrypted before being sent!

## Testing with Multiple Users

### Option 1: Multiple Browser Windows

1. Open the app in one browser window
2. Register a user (e.g., "alice")
3. Open the app in an incognito/private window
4. Register another user (e.g., "bob")
5. Join the same room in both windows
6. Start chatting!

### Option 2: Different Browsers

1. Open in Chrome and register "alice"
2. Open in Firefox and register "bob"
3. Both join the same room
4. Chat securely!

## Common Commands

```bash
# Start server
npm start

# Start with auto-reload (development)
npm run dev

# Run tests
npm test

# Run linter
npm run lint

# Check for vulnerabilities
npm audit
```

## Features to Try

### 1. Room Chat
- Join different rooms
- See other users join/leave
- Real-time message delivery

### 2. Encryption Verification
- Open browser DevTools (F12)
- Go to Network tab
- Send a message
- Look at the WebSocket frame - you'll see encrypted data!

### 3. Typing Indicators
- Start typing in the message box
- Other users in the room will see "username is typing..."

### 4. User Presence
- Check the "Online Users" section
- See who's currently connected
- See when users join or leave

## Troubleshooting

### Port 3000 is already in use

Change the port in `.env`:
```env
PORT=3001
```

Then restart the server.

### Can't connect to server

1. Make sure the server is running (`npm start`)
2. Check console for errors
3. Try a different browser
4. Clear browser cache

### Messages not decrypting

This is rare but can happen if:
- Keys weren't exchanged properly
- Try refreshing the page
- Re-login

### ESLint errors

Fix automatically:
```bash
npx eslint . --fix
```

## What's Next?

### Learn More
- Read [README.md](README.md) for detailed documentation
- Check [SECURITY.md](SECURITY.md) for security features
- See [ARCHITECTURE.md](ARCHITECTURE.md) for system design
- Review [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment

### Customize
- Add more chat rooms
- Modify the UI colors and style
- Add more security features
- Integrate a database

### Deploy
- Deploy to Heroku, DigitalOcean, AWS, etc.
- Set up HTTPS with Let's Encrypt
- Configure for production use

## Quick Reference

| Feature | Description |
|---------|-------------|
| **Encryption** | AES-256-GCM + RSA-2048 |
| **Authentication** | JWT tokens + bcrypt |
| **Real-time** | Socket.IO WebSockets |
| **Security** | Helmet, CORS, Rate limiting |
| **Default Port** | 3000 |
| **Test Coverage** | 94.59% |

## Support

- **Issues**: Open an issue on GitHub
- **Docs**: See README.md
- **Security**: See SECURITY.md

---

**Happy Secure Chatting! 🔒**

Remember: All your messages are end-to-end encrypted. Even the server cannot read them!
