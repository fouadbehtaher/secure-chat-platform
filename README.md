# Secure Chat Platform 🔒

A highly secure chat platform with end-to-end encryption, built using modern web technologies and strong cryptographic protocols.

## Features

### 🛡️ Security Features
- **End-to-End Encryption**: All messages are encrypted using AES-256-GCM
- **RSA-2048 Key Exchange**: Secure key exchange between users
- **JWT Authentication**: Token-based secure authentication
- **No Server-Side Message Storage**: Messages are never stored on the server
- **Secure WebSocket Communication**: Real-time encrypted messaging
- **Rate Limiting**: Protection against brute force attacks
- **Security Headers**: Helmet.js for HTTP security headers
- **CORS Protection**: Configurable CORS policies

### 💬 Chat Features
- Real-time messaging using WebSocket (Socket.IO)
- Multiple chat rooms
- Direct messaging between users
- Typing indicators
- Online user presence
- User-friendly interface

### 🌐 Privacy Features
- Optional Tor/Onion service support for anonymous access
- Client-side encryption (messages encrypted before leaving your device)
- No message logging or persistence

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.IO** - Real-time bidirectional communication
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **helmet** - Security headers
- **express-rate-limit** - Rate limiting

### Frontend
- **Vanilla JavaScript** - No framework dependencies
- **Web Crypto API** - Client-side encryption
- **Socket.IO Client** - Real-time communication
- **Modern CSS** - Responsive design

### Cryptography
- **AES-256-GCM** - Symmetric encryption for messages
- **RSA-2048** - Asymmetric encryption for key exchange
- **PBKDF2** - Key derivation
- **SHA-256** - Hashing

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd secure-chat-platform
```

2. Install dependencies:
```bash
npm install
```

3. Create environment configuration:
```bash
cp .env.example .env
```

4. Edit `.env` and configure your settings:
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your-very-strong-secret-key-here
ENCRYPTION_KEY=your-encryption-key-here
ALLOWED_ORIGINS=http://localhost:3000
```

**⚠️ IMPORTANT**: Change the JWT_SECRET and ENCRYPTION_KEY to strong random values in production!

5. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Register a new account or login
3. Your encryption keys are automatically generated
4. Join a chat room or start a direct message
5. Send encrypted messages securely!

## Security Best Practices

### For Production Deployment

1. **Environment Variables**:
   - Generate strong random values for JWT_SECRET and ENCRYPTION_KEY
   - Never commit `.env` file to version control
   - Use environment-specific configurations

2. **HTTPS**:
   - Always use HTTPS in production
   - Obtain SSL/TLS certificates (Let's Encrypt recommended)
   - Configure secure WebSocket (WSS)

3. **Database**:
   - This implementation uses in-memory storage
   - For production, implement a proper database
   - Never store plaintext passwords or unencrypted messages

4. **Rate Limiting**:
   - Configure appropriate rate limits
   - Implement IP-based blocking for abuse prevention

5. **Monitoring**:
   - Set up logging and monitoring
   - Monitor for suspicious activities
   - Implement alerting for security events

## Tor/Onion Service Setup (Optional)

To enable anonymous access via Tor network:

1. Install Tor:
```bash
# Ubuntu/Debian
sudo apt-get install tor

# macOS
brew install tor
```

2. Configure Tor hidden service:
Edit `/etc/tor/torrc` or create a custom configuration:
```
HiddenServiceDir /var/lib/tor/hidden_service/
HiddenServicePort 80 127.0.0.1:3000
```

3. Start Tor:
```bash
tor -f /path/to/torrc
```

4. Get your onion address:
```bash
cat /var/lib/tor/hidden_service/hostname
```

5. Enable in `.env`:
```env
TOR_ENABLED=true
```

**Note**: Tor/Onion services are for legitimate privacy purposes only. Do not use for illegal activities.

## API Endpoints

### Authentication

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}
```

#### Verify Token
```
GET /api/auth/verify
Authorization: Bearer <token>
```

### Chat

#### Get Rooms
```
GET /api/chat/rooms
Authorization: Bearer <token>
```

#### Create Room
```
POST /api/chat/rooms
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "string",
  "description": "string"
}
```

## WebSocket Events

### Client to Server

- `crypto:publicKey` - Share public key
- `room:join` - Join a chat room
- `room:leave` - Leave a chat room
- `message:send` - Send encrypted message
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator

### Server to Client

- `users:update` - Updated list of online users
- `room:userJoined` - User joined room
- `room:userLeft` - User left room
- `message:receive` - Receive encrypted message
- `typing:indicator` - Typing indicator update

## Development

### Run Tests
```bash
npm test
```

### Linting
```bash
npm run lint
```

## Security Considerations

### What This Platform Protects Against

✅ Message interception (end-to-end encryption)
✅ Man-in-the-middle attacks (encryption + HTTPS)
✅ Server-side data breaches (no message storage)
✅ Password theft (bcrypt hashing)
✅ Session hijacking (JWT with expiration)
✅ Brute force attacks (rate limiting)

### What This Platform Does NOT Protect Against

❌ Compromised client devices (malware, keyloggers)
❌ Phishing attacks
❌ Social engineering
❌ User sharing of credentials
❌ Advanced persistent threats with client access

### Important Disclaimers

- This platform is for **legitimate privacy and security purposes only**
- Do not use for illegal activities
- Users are responsible for their own compliance with local laws
- The developers are not liable for misuse of this software
- This is a demonstration/educational project - thorough security audit recommended for production use

## License

MIT License - See LICENSE file for details

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Support

For issues, questions, or contributions, please open an issue on GitHub.

## Acknowledgments

- Built with modern web security best practices
- Inspired by privacy-focused communication platforms
- Uses industry-standard cryptographic algorithms

---

**Remember**: True security requires proper implementation, regular updates, and user awareness. Stay safe! 🔒
