# Architecture Documentation

## System Overview

The Secure Chat Platform is a real-time, end-to-end encrypted messaging application built with security and privacy as the primary concerns.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT SIDE                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐    ┌──────────────┐   ┌──────────────┐  │
│  │   HTML/CSS   │───▶│  JavaScript  │──▶│ Crypto API   │  │
│  │  (UI Layer)  │    │  (App Logic) │   │ (Encryption) │  │
│  └──────────────┘    └──────────────┘   └──────────────┘  │
│         │                    │                   │          │
│         └────────────────────┴───────────────────┘          │
│                              │                              │
│                              ▼                              │
│                   ┌──────────────────┐                      │
│                   │   Socket.IO      │                      │
│                   │   Client         │                      │
│                   └──────────────────┘                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
                     WSS/HTTPS
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                        SERVER SIDE                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Express.js Application                  │  │
│  ├──────────────────────────────────────────────────────┤  │
│  │                                                      │  │
│  │  ┌────────────┐  ┌────────────┐  ┌──────────────┐  │  │
│  │  │  Security  │  │   Socket   │  │   Routes     │  │  │
│  │  │ Middleware │  │   Handler  │  │   (API)      │  │  │
│  │  │  - Helmet  │  │            │  │  - Auth      │  │  │
│  │  │  - CORS    │  │   Real-    │  │  - Chat      │  │  │
│  │  │  - Rate    │  │   Time     │  │              │  │  │
│  │  │   Limit    │  │   Events   │  │              │  │  │
│  │  └────────────┘  └────────────┘  └──────────────┘  │  │
│  │                                                      │  │
│  │  ┌────────────────────────────────────────────────┐ │  │
│  │  │         Authentication & Authorization         │ │  │
│  │  │            - JWT Token Validation              │ │  │
│  │  │            - bcrypt Password Hashing           │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  │                                                      │  │
│  │  ┌────────────────────────────────────────────────┐ │  │
│  │  │           Encryption Services                  │ │  │
│  │  │            - AES-256-GCM                       │ │  │
│  │  │            - RSA-2048                          │ │  │
│  │  │            - Key Management                    │ │  │
│  │  └────────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              In-Memory Storage                       │  │
│  │         (Users, Active Sessions, Rooms)              │  │
│  │         ⚠️  Production: Use Database                 │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### Frontend Components

#### 1. User Interface (HTML/CSS)
- **Location**: `public/index.html`, `public/css/style.css`
- **Purpose**: Provides the visual interface for users
- **Features**:
  - Authentication forms (Login/Register)
  - Chat interface with rooms and messages
  - User list display
  - Real-time status indicators

#### 2. Application Logic (JavaScript)
- **Location**: `public/js/app.js`
- **Purpose**: Manages application state and user interactions
- **Key Functions**:
  - Authentication handling
  - WebSocket connection management
  - Message sending/receiving
  - UI updates
  - Event handling

#### 3. Cryptography Module
- **Location**: `public/js/crypto.js`
- **Purpose**: Client-side encryption/decryption
- **Features**:
  - RSA key pair generation
  - AES-GCM message encryption
  - Key exchange management
  - Web Crypto API integration

### Backend Components

#### 1. Server Core
- **Location**: `server/index.js`
- **Purpose**: Main application server
- **Features**:
  - Express.js HTTP server
  - Socket.IO WebSocket server
  - Route mounting
  - Middleware configuration
  - Error handling

#### 2. Authentication System
- **Location**: `server/middleware/auth.js`
- **Purpose**: User authentication and authorization
- **Components**:
  - JWT token generation
  - Token validation middleware
  - Socket authentication
  - User session management

#### 3. API Routes

##### Auth Routes
- **Location**: `server/routes/auth.js`
- **Endpoints**:
  - `POST /api/auth/register` - User registration
  - `POST /api/auth/login` - User login
  - `GET /api/auth/verify` - Token verification

##### Chat Routes
- **Location**: `server/routes/chat.js`
- **Endpoints**:
  - `GET /api/chat/rooms` - List chat rooms
  - `POST /api/chat/rooms` - Create chat room

#### 4. Encryption Services
- **Location**: `server/utils/encryption.js`
- **Purpose**: Server-side cryptographic operations
- **Features**:
  - AES-256-GCM encryption/decryption
  - RSA key pair generation
  - Key derivation (PBKDF2)
  - Hashing (SHA-256)
  - HMAC generation

## Data Flow

### Registration/Login Flow

```
1. User enters credentials
   ↓
2. Client sends to /api/auth/register or /api/auth/login
   ↓
3. Server validates input
   ↓
4. Server hashes password with bcrypt
   ↓
5. Server stores user (in-memory)
   ↓
6. Server generates JWT token
   ↓
7. Server returns token to client
   ↓
8. Client stores token in localStorage
   ↓
9. Client connects to WebSocket with token
```

### Message Flow

```
1. User types message in input field
   ↓
2. Client encrypts message with AES-GCM
   ↓
3. Client sends encrypted data via WebSocket
   │   - encrypted: base64 encrypted content
   │   - iv: initialization vector
   │   - timestamp: message timestamp
   ↓
4. Server validates sender (JWT)
   ↓
5. Server broadcasts to room/recipient
   │   (Server NEVER decrypts messages)
   ↓
6. Recipients receive encrypted message
   ↓
7. Recipients decrypt with their key
   ↓
8. Decrypted message displayed in UI
```

### Key Exchange Flow

```
1. User connects to server
   ↓
2. Client generates RSA key pair
   ↓
3. Client exports public key
   ↓
4. Client sends public key to server
   ↓
5. Server broadcasts public key to all users
   ↓
6. Other users store public key
   ↓
7. Direct messages encrypted with recipient's public key
```

## Security Layers

### Layer 1: Transport Security
- HTTPS for all HTTP traffic
- WSS (WebSocket Secure) for real-time communication
- TLS 1.2+ required

### Layer 2: Authentication
- JWT tokens with expiration
- bcrypt password hashing (10 rounds)
- Token-based WebSocket authentication

### Layer 3: Authorization
- Middleware validates JWT on protected routes
- Socket authentication before connection
- Room-based access control

### Layer 4: Encryption
- Client-side message encryption (AES-256-GCM)
- RSA-2048 for key exchange
- No plaintext messages on server

### Layer 5: Application Security
- Helmet.js security headers
- CORS protection
- Rate limiting
- Input validation
- XSS prevention

## Database Design (Future Implementation)

Currently uses in-memory storage. For production:

```sql
-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    last_login TIMESTAMP
);

-- Rooms Table
CREATE TABLE rooms (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    is_private BOOLEAN DEFAULT FALSE
);

-- Room Members Table
CREATE TABLE room_members (
    room_id UUID REFERENCES rooms(id),
    user_id UUID REFERENCES users(id),
    joined_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (room_id, user_id)
);

-- User Keys Table (for public key storage)
CREATE TABLE user_keys (
    user_id UUID REFERENCES users(id),
    public_key TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (user_id)
);
```

## Scalability Considerations

### Current Limitations
- Single server instance
- In-memory storage (not persistent)
- No load balancing
- No database

### Scaling Strategy

#### Horizontal Scaling
```
┌─────────────┐
│   Nginx     │ (Load Balancer)
│   + SSL     │
└──────┬──────┘
       │
   ┌───┴───┬───────┬───────┐
   │       │       │       │
┌──▼──┐ ┌──▼──┐ ┌──▼──┐ ┌──▼──┐
│App 1│ │App 2│ │App 3│ │App N│
└──┬──┘ └──┬──┘ └──┬──┘ └──┬──┘
   │       │       │       │
   └───┬───┴───┬───┴───┬───┘
       │       │       │
    ┌──▼───────▼───────▼──┐
    │   Redis (Sessions) │
    └────────────────────┘
    ┌──▼───────▼───────▼──┐
    │   PostgreSQL (DB)  │
    └────────────────────┘
```

#### Required Changes for Scaling
1. **Session Storage**: Move to Redis for shared sessions
2. **Database**: Implement PostgreSQL/MongoDB
3. **WebSocket**: Use Socket.IO Redis adapter for multi-server
4. **Load Balancer**: Nginx with sticky sessions
5. **Caching**: Redis for frequent queries
6. **CDN**: Static assets on CDN

## Performance Optimization

### Current Performance
- Single-threaded Node.js
- Synchronous operations where possible
- In-memory operations (fast but not persistent)

### Optimization Opportunities
1. **Clustering**: Use Node.js cluster module
2. **Caching**: Redis for user sessions and room data
3. **Database Indexing**: Proper indexes on queries
4. **Connection Pooling**: Database connection pool
5. **CDN**: Static asset delivery
6. **Compression**: Gzip/Brotli for HTTP responses

## Monitoring & Observability

### Metrics to Track
- Active connections
- Message throughput
- Authentication success/failure rate
- API response times
- Error rates
- Memory usage
- CPU usage

### Logging Strategy
- Application logs: Winston/Pino
- Access logs: Morgan
- Error tracking: Sentry
- Performance monitoring: New Relic/DataDog

## Testing Strategy

### Current Tests
- Unit tests for encryption utilities
- Unit tests for authentication middleware
- Jest for test framework

### Additional Testing Needed
1. **Integration Tests**: API endpoints
2. **E2E Tests**: Full user flows (Playwright/Cypress)
3. **Load Tests**: Artillery/k6
4. **Security Tests**: OWASP ZAP, Burp Suite
5. **Penetration Tests**: Professional audit

## Deployment Architecture

### Development
```
Developer Machine
  ↓
npm start
  ↓
http://localhost:3000
```

### Production (Recommended)
```
GitHub/GitLab
  ↓
CI/CD Pipeline
  ↓
Docker Container
  ↓
Kubernetes/Docker Swarm
  ↓
Nginx Load Balancer
  ↓
Multiple App Instances
  ↓
Database + Redis
```

## Future Enhancements

### Phase 1 (Core Improvements)
- [ ] Database integration
- [ ] Persistent message history (encrypted)
- [ ] File sharing with encryption
- [ ] Voice/video calling
- [ ] Mobile app (React Native)

### Phase 2 (Advanced Features)
- [ ] Multi-factor authentication
- [ ] Biometric authentication
- [ ] Self-destructing messages
- [ ] Screenshot protection
- [ ] Blockchain-based verification

### Phase 3 (Enterprise Features)
- [ ] Admin dashboard
- [ ] Analytics and reporting
- [ ] Compliance features (GDPR, HIPAA)
- [ ] Single Sign-On (SSO)
- [ ] Active Directory integration

## Technology Alternatives

### Current Stack vs Alternatives

| Component | Current | Alternative |
|-----------|---------|-------------|
| Backend | Node.js + Express | Python + FastAPI, Go + Gin |
| WebSocket | Socket.IO | Native WebSocket, SockJS |
| Database | In-memory | PostgreSQL, MongoDB, Redis |
| Encryption | Node crypto + Web Crypto | OpenSSL, libsodium |
| Frontend | Vanilla JS | React, Vue, Angular |
| Testing | Jest | Mocha, Vitest |

## References

- [OWASP Security Guidelines](https://owasp.org/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [Socket.IO Documentation](https://socket.io/docs/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
