import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import Booking from '../src/models/Booking.js';
import Itinerary from '../src/models/Itinerary.js';
import { setupTestDB, teardownTestDB, clearCollections } from './setup.js';

let authToken;
let userId;
let bookingId;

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
      name: 'Itinerary Tester',
      email: 'itinerary@example.com',
      password: 'password123',
    });

  authToken = res.body.data.token;
  userId = res.body.data.user.id;

  const booking = await Booking.create({
    user: userId,
    originalFilename: 'flight.pdf',
    storedFilename: 'test-file.pdf',
    filePath: '/tmp/test-file.pdf',
    mimeType: 'application/pdf',
    fileSize: 1024,
    documentType: 'flight',
    extractedData: {
      passengerName: 'John Smith',
      departure: 'New York',
      arrival: 'Paris',
      startDate: '2024-06-15',
      endDate: '2024-06-22',
      airlineOrProvider: 'Air France',
    },
    status: 'processed',
  });

  bookingId = booking._id;
});

describe('Itinerary API', () => {
  describe('POST /api/itineraries', () => {
    it('should generate itinerary from bookings', async () => {
      const res = await request(app)
        .post('/api/itineraries')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ bookingIds: [bookingId.toString()] });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.itinerary.title).toBeDefined();
      expect(res.body.data.itinerary.days).toBeDefined();
    });

    it('should reject without booking IDs', async () => {
      const res = await request(app)
        .post('/api/itineraries')
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(res.status).toBe(400);
    });

    it('should reject invalid booking IDs', async () => {
      const res = await request(app)
        .post('/api/itineraries')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ bookingIds: [new mongoose.Types.ObjectId().toString()] });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/itineraries', () => {
    it('should list user itineraries', async () => {
      await Itinerary.create({
        user: userId,
        bookings: [bookingId],
        title: 'Paris Trip',
        destination: 'Paris',
        status: 'ready',
        days: [{ day: 1, date: '2024-06-15', title: 'Day 1', activities: [] }],
      });

      const res = await request(app)
        .get('/api/itineraries')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(1);
    });
  });

  describe('PATCH /api/itineraries/:id/share', () => {
    it('should enable sharing and return share URL', async () => {
      const itinerary = await Itinerary.create({
        user: userId,
        bookings: [bookingId],
        title: 'Shareable Trip',
        destination: 'Tokyo',
        status: 'ready',
        days: [],
      });

      const res = await request(app)
        .patch(`/api/itineraries/${itinerary._id}/share`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ isPublic: true });

      expect(res.status).toBe(200);
      expect(res.body.data.isPublic).toBe(true);
      expect(res.body.data.shareUrl).toContain('/share/');
    });
  });

  describe('GET /api/itineraries/share/:token', () => {
    it('should return public shared itinerary', async () => {
      const itinerary = await Itinerary.create({
        user: userId,
        bookings: [bookingId],
        title: 'Public Trip',
        destination: 'London',
        status: 'ready',
        isPublic: true,
        days: [{ day: 1, date: '2024-07-01', title: 'Arrival', activities: [] }],
      });

      const res = await request(app).get(`/api/itineraries/share/${itinerary.shareToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.itinerary.title).toBe('Public Trip');
      expect(res.body.data.itinerary.sharedBy).toBe('Itinerary Tester');
    });

    it('should return 404 for private itinerary', async () => {
      const itinerary = await Itinerary.create({
        user: userId,
        bookings: [bookingId],
        title: 'Private Trip',
        status: 'ready',
        isPublic: false,
        days: [],
      });

      const res = await request(app).get(`/api/itineraries/share/${itinerary.shareToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/itineraries/:id', () => {
    it('should delete itinerary', async () => {
      const itinerary = await Itinerary.create({
        user: userId,
        bookings: [bookingId],
        title: 'To Delete',
        status: 'ready',
        days: [],
      });

      const res = await request(app)
        .delete(`/api/itineraries/${itinerary._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);

      const check = await Itinerary.findById(itinerary._id);
      expect(check).toBeNull();
    });
  });
});
