const request = require('supertest');
const app = require('../src/app');
const { 
  validatePassword, 
  validateEmail, 
  hashPassword, 
  verifyPassword,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken
} = require('../src/utils/authUtils');
const db = require('../src/db');

// Mock db query functions to avoid requiring a running PostgreSQL server for unit tests
jest.mock('../src/db', () => {
  const mQuery = jest.fn();
  return {
    query: mQuery,
    pool: {
      on: jest.fn()
    }
  };
});

describe('Auth Service & Utils', () => {
  describe('Password Hashing', () => {
    test('Should hash password correctly and verify successfully', async () => {
      const password = 'SecurePass123!';
      const hash = await hashPassword(password);
      
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      
      const isMatch = await verifyPassword(password, hash);
      expect(isMatch).toBe(true);
      
      const isWrongMatch = await verifyPassword('WrongPass123!', hash);
      expect(isWrongMatch).toBe(false);
    });
  });

  describe('Token Generation', () => {
    test('Should generate and verify access tokens with claims', () => {
      const mockUser = { id: 'uuid-123', email: 'test@cinewave.com', role: 'creator' };
      const token = generateAccessToken(mockUser);
      
      expect(token).toBeDefined();
      
      const decoded = verifyAccessToken(token);
      expect(decoded).not.toBeNull();
      expect(decoded.id).toBe(mockUser.id);
      expect(decoded.email).toBe(mockUser.email);
      expect(decoded.role).toBe(mockUser.role);
    });

    test('Should generate and verify refresh tokens', () => {
      const mockUser = { id: 'uuid-123', email: 'test@cinewave.com' };
      const token = generateRefreshToken(mockUser);
      
      expect(token).toBeDefined();
      
      const decoded = verifyRefreshToken(token);
      expect(decoded).not.toBeNull();
      expect(decoded.id).toBe(mockUser.id);
      expect(decoded.email).toBe(mockUser.email);
    });
  });

  describe('Email & Password Validation', () => {
    test('Should accept valid email formats and reject invalid ones', () => {
      expect(validateEmail('test@cinewave.com')).toBe(true);
      expect(validateEmail('test.name+suffix@domain.co.uk')).toBe(true);
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('@domain.com')).toBe(false);
      expect(validateEmail('test@domain')).toBe(false);
    });

    test('Should require password with min 8 chars, uppercase, number, and special character', () => {
      // Valid passwords
      expect(validatePassword('SecurePass123!')).toBe(true);
      expect(validatePassword('P@ssword1')).toBe(true);
      // Invalid passwords
      expect(validatePassword('weak')).toBe(false); // too short
      expect(validatePassword('lowercase123!')).toBe(false); // no uppercase
      expect(validatePassword('UPPERCASE!!!')).toBe(false); // no number
      expect(validatePassword('NoSpecialChar123')).toBe(false); // no special
      expect(validatePassword('NoNumberPass!@#')).toBe(false); // no number
    });
  });
});

describe('Authentication API Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/v1/auth/signup', () => {
    test('Should register user successfully and create associated profile', async () => {
      // Mock db query results:
      // First query checking if email/username exists (returns empty rows)
      db.query.mockImplementationOnce(() => Promise.resolve({ rows: [] }));
      // Second query inserting user details
      db.query.mockImplementationOnce(() => Promise.resolve({
        rows: [{
          id: 'user-id-abc',
          email: 'newuser@test.com',
          username: 'newuser',
          role: 'user',
          status: 'pending',
          email_verified: false,
          created_at: new Date()
        }]
      }));
      // Third query creating profile
      db.query.mockImplementationOnce(() => Promise.resolve({ rows: [] }));
      // Fourth query logging audit
      db.query.mockImplementationOnce(() => Promise.resolve({ rows: [] }));

      const res = await request(app)
        .post('/api/v1/auth/signup')
        .send({
          email: 'newuser@test.com',
          password: 'Password123!',
          full_name: 'New User'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.message).toContain('Registration successful');
      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe('newuser@test.com');
      expect(res.body.development_verification_token).toBeDefined();
    });

    test('Should reject weak password during registration', async () => {
      const res = await request(app)
        .post('/api/v1/auth/signup')
        .send({
          email: 'newuser@test.com',
          password: 'weak',
          full_name: 'New User'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toContain('Password must be at least 8 characters');
    });
  });

  describe('POST /api/v1/auth/login', () => {
    test('Should login successfully and return access token', async () => {
      const mockHash = await hashPassword('SecurePass123!');
      
      // Mock db query for fetching user
      db.query.mockImplementationOnce(() => Promise.resolve({
        rows: [{
          id: 'user-id-123',
          email: 'test@cinewave.com',
          username: 'testuser',
          password_hash: mockHash,
          role: 'user',
          status: 'active',
          email_verified: true,
          failed_login_attempts: 0,
          lockout_until: null
        }]
      }));

      // Mock DB reset queries
      db.query.mockImplementationOnce(() => Promise.resolve({ rows: [] }));
      // Mock audit log query
      db.query.mockImplementationOnce(() => Promise.resolve({ rows: [] }));

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@cinewave.com',
          password: 'SecurePass123!'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('test@cinewave.com');
      expect(res.headers['set-cookie']).toBeDefined();
    });

    test('Should trigger account lockout after 5 failed attempts', async () => {
      const mockHash = await hashPassword('CorrectPassword1!');
      
      // Mock db queries:
      // 1. Fetch user (returns current 4 failed attempts)
      db.query.mockImplementationOnce(() => Promise.resolve({
        rows: [{
          id: 'user-id-123',
          email: 'test@cinewave.com',
          username: 'testuser',
          password_hash: mockHash,
          role: 'user',
          status: 'active',
          email_verified: true,
          failed_login_attempts: 4,
          lockout_until: null
        }]
      }));
      // 2. Update query setting lockout timestamp
      db.query.mockImplementationOnce(() => Promise.resolve({ rows: [] }));
      // 3. Audit log query
      db.query.mockImplementationOnce(() => Promise.resolve({ rows: [] }));

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@cinewave.com',
          password: 'WrongPassword2!' // incorrect
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.error).toContain('locked for 30 minutes');
    });
  });
});
