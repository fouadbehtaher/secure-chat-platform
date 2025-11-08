/**
 * Client-side encryption utilities using Web Crypto API
 */
class CryptoService {
  constructor() {
    this.keyPair = null;
    this.symmetricKey = null;
    this.remotePublicKeys = new Map();
  }

  /**
     * Initialize crypto service and generate key pair
     */
  async initialize() {
    try {
      // Generate RSA key pair for asymmetric encryption
      this.keyPair = await window.crypto.subtle.generateKey(
        {
          name: 'RSA-OAEP',
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: 'SHA-256'
        },
        true,
        ['encrypt', 'decrypt']
      );

      // Generate symmetric key for message encryption
      this.symmetricKey = await window.crypto.subtle.generateKey(
        {
          name: 'AES-GCM',
          length: 256
        },
        true,
        ['encrypt', 'decrypt']
      );

      console.log('Crypto service initialized');
      return true;
    } catch (error) {
      console.error('Crypto initialization failed:', error);
      return false;
    }
  }

  /**
     * Export public key for sharing
     */
  async exportPublicKey() {
    try {
      const exported = await window.crypto.subtle.exportKey(
        'spki',
        this.keyPair.publicKey
      );
      return this.arrayBufferToBase64(exported);
    } catch (error) {
      console.error('Public key export failed:', error);
      return null;
    }
  }

  /**
     * Import remote user's public key
     */
  async importPublicKey(userId, publicKeyBase64) {
    try {
      const keyData = this.base64ToArrayBuffer(publicKeyBase64);
      const publicKey = await window.crypto.subtle.importKey(
        'spki',
        keyData,
        {
          name: 'RSA-OAEP',
          hash: 'SHA-256'
        },
        true,
        ['encrypt']
      );
      this.remotePublicKeys.set(userId, publicKey);
      return true;
    } catch (error) {
      console.error('Public key import failed:', error);
      return false;
    }
  }

  /**
     * Encrypt message using AES-GCM
     */
  async encryptMessage(message) {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(message);
            
      // Generate random IV
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
            
      // Encrypt the message
      const encrypted = await window.crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        this.symmetricKey,
        data
      );

      return {
        encrypted: this.arrayBufferToBase64(encrypted),
        iv: this.arrayBufferToBase64(iv)
      };
    } catch (error) {
      console.error('Message encryption failed:', error);
      return null;
    }
  }

  /**
     * Decrypt message using AES-GCM
     */
  async decryptMessage(encryptedData, ivBase64) {
    try {
      const encrypted = this.base64ToArrayBuffer(encryptedData);
      const iv = this.base64ToArrayBuffer(ivBase64);
            
      const decrypted = await window.crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        this.symmetricKey,
        encrypted
      );

      const decoder = new TextDecoder();
      return decoder.decode(decrypted);
    } catch (error) {
      console.error('Message decryption failed:', error);
      return '[Decryption failed]';
    }
  }

  /**
     * Encrypt symmetric key with recipient's public key
     */
  async encryptKeyForRecipient(recipientId) {
    try {
      const publicKey = this.remotePublicKeys.get(recipientId);
      if (!publicKey) {
        throw new Error('Recipient public key not found');
      }

      const keyData = await window.crypto.subtle.exportKey(
        'raw',
        this.symmetricKey
      );

      const encrypted = await window.crypto.subtle.encrypt(
        {
          name: 'RSA-OAEP'
        },
        publicKey,
        keyData
      );

      return this.arrayBufferToBase64(encrypted);
    } catch (error) {
      console.error('Key encryption failed:', error);
      return null;
    }
  }

  /**
     * Decrypt symmetric key with own private key
     */
  async decryptKey(encryptedKeyBase64) {
    try {
      const encryptedKey = this.base64ToArrayBuffer(encryptedKeyBase64);
            
      const keyData = await window.crypto.subtle.decrypt(
        {
          name: 'RSA-OAEP'
        },
        this.keyPair.privateKey,
        encryptedKey
      );

      return await window.crypto.subtle.importKey(
        'raw',
        keyData,
        {
          name: 'AES-GCM',
          length: 256
        },
        true,
        ['encrypt', 'decrypt']
      );
    } catch (error) {
      console.error('Key decryption failed:', error);
      return null;
    }
  }

  /**
     * Generate hash of data
     */
  async hash(data) {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', dataBuffer);
    return this.arrayBufferToBase64(hashBuffer);
  }

  /**
     * Helper: Convert ArrayBuffer to Base64
     */
  arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  /**
     * Helper: Convert Base64 to ArrayBuffer
     */
  base64ToArrayBuffer(base64) {
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }
}

// Export for use in app.js
window.CryptoService = CryptoService;
