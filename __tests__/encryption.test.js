const encryptionService = require('../server/utils/encryption');

describe('EncryptionService', () => {
  describe('Key Generation', () => {
    test('should generate a random key', () => {
      const key = encryptionService.generateKey();
      expect(key).toBeDefined();
      expect(key.length).toBe(32); // 256 bits
    });

    test('should generate different keys each time', () => {
      const key1 = encryptionService.generateKey();
      const key2 = encryptionService.generateKey();
      expect(key1.equals(key2)).toBe(false);
    });
  });

  describe('Key Derivation', () => {
    test('should derive a key from password', () => {
      const password = 'testpassword123';
      const salt = Buffer.from('testsalt');
      const key = encryptionService.deriveKey(password, salt);
      
      expect(key).toBeDefined();
      expect(key.length).toBe(32);
    });

    test('should derive the same key for same password and salt', () => {
      const password = 'testpassword123';
      const salt = Buffer.from('testsalt');
      const key1 = encryptionService.deriveKey(password, salt);
      const key2 = encryptionService.deriveKey(password, salt);
      
      expect(key1.equals(key2)).toBe(true);
    });

    test('should derive different keys for different passwords', () => {
      const salt = Buffer.from('testsalt');
      const key1 = encryptionService.deriveKey('password1', salt);
      const key2 = encryptionService.deriveKey('password2', salt);
      
      expect(key1.equals(key2)).toBe(false);
    });
  });

  describe('Symmetric Encryption/Decryption', () => {
    test('should encrypt and decrypt message correctly', () => {
      const plaintext = 'Hello, this is a secret message!';
      const key = encryptionService.generateKey();
      
      const encrypted = encryptionService.encrypt(plaintext, key);
      expect(encrypted).toBeDefined();
      expect(encrypted.encrypted).toBeDefined();
      expect(encrypted.iv).toBeDefined();
      expect(encrypted.tag).toBeDefined();
      
      const decrypted = encryptionService.decrypt(
        encrypted.encrypted,
        key,
        encrypted.iv,
        encrypted.tag
      );
      
      expect(decrypted).toBe(plaintext);
    });

    test('should fail to decrypt with wrong key', () => {
      const plaintext = 'Secret message';
      const key1 = encryptionService.generateKey();
      const key2 = encryptionService.generateKey();
      
      const encrypted = encryptionService.encrypt(plaintext, key1);
      
      expect(() => {
        encryptionService.decrypt(
          encrypted.encrypted,
          key2,
          encrypted.iv,
          encrypted.tag
        );
      }).toThrow();
    });

    test('should handle unicode characters', () => {
      const plaintext = 'مرحبا! 你好! 🔒';
      const key = encryptionService.generateKey();
      
      const encrypted = encryptionService.encrypt(plaintext, key);
      const decrypted = encryptionService.decrypt(
        encrypted.encrypted,
        key,
        encrypted.iv,
        encrypted.tag
      );
      
      expect(decrypted).toBe(plaintext);
    });
  });

  describe('RSA Key Pair Generation', () => {
    test('should generate RSA key pair', () => {
      const keyPair = encryptionService.generateKeyPair();
      
      expect(keyPair).toBeDefined();
      expect(keyPair.publicKey).toBeDefined();
      expect(keyPair.privateKey).toBeDefined();
      expect(keyPair.publicKey).toContain('BEGIN PUBLIC KEY');
      expect(keyPair.privateKey).toContain('BEGIN PRIVATE KEY');
    });
  });

  describe('Asymmetric Encryption/Decryption', () => {
    test('should encrypt and decrypt with RSA key pair', () => {
      const plaintext = 'Secret data';
      const keyPair = encryptionService.generateKeyPair();
      
      const encrypted = encryptionService.encryptWithPublicKey(
        plaintext,
        keyPair.publicKey
      );
      
      expect(encrypted).toBeDefined();
      
      const decrypted = encryptionService.decryptWithPrivateKey(
        encrypted,
        keyPair.privateKey
      );
      
      expect(decrypted).toBe(plaintext);
    });

    test('should fail to decrypt with wrong private key', () => {
      const plaintext = 'Secret data';
      const keyPair1 = encryptionService.generateKeyPair();
      const keyPair2 = encryptionService.generateKeyPair();
      
      const encrypted = encryptionService.encryptWithPublicKey(
        plaintext,
        keyPair1.publicKey
      );
      
      expect(() => {
        encryptionService.decryptWithPrivateKey(
          encrypted,
          keyPair2.privateKey
        );
      }).toThrow();
    });
  });

  describe('Hashing', () => {
    test('should generate hash', () => {
      const data = 'test data';
      const hash = encryptionService.hash(data);
      
      expect(hash).toBeDefined();
      expect(hash.length).toBe(64); // SHA-256 produces 64 hex characters
    });

    test('should generate same hash for same data', () => {
      const data = 'test data';
      const hash1 = encryptionService.hash(data);
      const hash2 = encryptionService.hash(data);
      
      expect(hash1).toBe(hash2);
    });

    test('should generate different hashes for different data', () => {
      const hash1 = encryptionService.hash('data1');
      const hash2 = encryptionService.hash('data2');
      
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('HMAC', () => {
    test('should generate HMAC', () => {
      const data = 'test data';
      const key = 'secret key';
      const hmac = encryptionService.hmac(data, key);
      
      expect(hmac).toBeDefined();
      expect(hmac.length).toBe(64);
    });

    test('should generate same HMAC for same data and key', () => {
      const data = 'test data';
      const key = 'secret key';
      const hmac1 = encryptionService.hmac(data, key);
      const hmac2 = encryptionService.hmac(data, key);
      
      expect(hmac1).toBe(hmac2);
    });

    test('should generate different HMACs for different keys', () => {
      const data = 'test data';
      const hmac1 = encryptionService.hmac(data, 'key1');
      const hmac2 = encryptionService.hmac(data, 'key2');
      
      expect(hmac1).not.toBe(hmac2);
    });
  });
});
