import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const dayPlanSchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    date: { type: String, default: '' },
    title: { type: String, default: '' },
    activities: [
      {
        time: { type: String, default: '' },
        title: { type: String, required: true },
        description: { type: String, default: '' },
        location: { type: String, default: '' },
        type: {
          type: String,
          enum: ['flight', 'hotel', 'transport', 'activity', 'meal', 'other'],
          default: 'activity',
        },
      },
    ],
    notes: { type: String, default: '' },
  },
  { _id: false }
);

const itinerarySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
      },
    ],
    title: {
      type: String,
      required: true,
      trim: true,
    },
    destination: {
      type: String,
      default: '',
    },
    startDate: {
      type: String,
      default: '',
    },
    endDate: {
      type: String,
      default: '',
    },
    summary: {
      type: String,
      default: '',
    },
    days: [dayPlanSchema],
    travelTips: [{ type: String }],
    packingList: [{ type: String }],
    status: {
      type: String,
      enum: ['generating', 'ready', 'failed'],
      default: 'generating',
    },
    shareToken: {
      type: String,
      unique: true,
      default: () => uuidv4().replace(/-/g, '').slice(0, 16),
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

itinerarySchema.index({ user: 1, createdAt: -1 });

const Itinerary = mongoose.model('Itinerary', itinerarySchema);
export default Itinerary;
