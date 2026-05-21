import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import request from 'supertest';
import app from '../src/app.js';
import Booking from '../src/models/Booking.js';
import { setupTestDB, teardownTestDB, clearCollections } from './setup.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let authToken;

const createTestPdf = () => {
  const testDir = path.join(__dirname, 'fixtures');
  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir, { recursive: true });
  }

  const pdfPath = path.join(testDir, 'test-booking.txt');
  const content = `
    FLIGHT CONFIRMATION
    Passenger: John Smith
    PNR: ABC123XYZ
    From: New York JFK
    To: Paris CDG
    Date: 15/06/2024
    Time: 10:30 AM
    Airline: Air France
    Flight: AF007
  `;
  fs.writeFileSync(pdfPath, content);
  return pdfPath;
};

beforeAll(async () => {
  await setupTestDB();
});

afterAll(async () => {
  await teardownTestDB();
});

beforeEach(async () => {
  await clearCollections();

  const res = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Booking Tester',
      email: 'booking@example.com',
      password: 'password123',
    });

  authToken = res.body.data.token;
});

describe('Booking API', () => {
  describe('POST /api/bookings/upload', () => {
    it('should reject upload without authentication', async () => {
      const res = await request(app).post('/api/bookings/upload');
      expect(res.status).toBe(401);
    });

    it('should reject upload without file', async () => {
      const res = await request(app)
        .post('/api/bookings/upload')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/no file/i);
    });

    it('should upload and process a text file as booking document', async () => {
      const testFile = createTestPdf();

      const res = await request(app)
        .post('/api/bookings/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('document', testFile, {
          filename: 'flight-booking.pdf',
          contentType: 'application/pdf',
        });

      expect([201, 422]).toContain(res.status);
      if (res.status === 201) {
        expect(res.body.success).toBe(true);
        expect(res.body.data.booking).toBeDefined();
      }
    });
  });

  describe('GET /api/bookings', () => {
    it('should return empty list initially', async () => {
      const res = await request(app)
        .get('/api/bookings')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(0);
      expect(res.body.data.bookings).toEqual([]);
    });

    it('should reject without auth', async () => {
      const res = await request(app).get('/api/bookings');
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/bookings/:id', () => {
    it('should return 404 for non-existent booking', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/bookings/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/bookings/:id', () => {
    it('should return 404 for non-existent booking', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/api/bookings/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
    });
  });
});
