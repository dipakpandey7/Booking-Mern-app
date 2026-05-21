import Booking from '../models/Booking.js';
import Itinerary from '../models/Itinerary.js';
import config from '../config/env.js';
import { generateItinerary } from '../services/aiService.js';

export const createItinerary = async (req, res, next) => {
  try {
    const { bookingIds, title } = req.body;

    if (!bookingIds || !Array.isArray(bookingIds) || bookingIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one booking ID.',
      });
    }

    const bookings = await Booking.find({
      _id: { $in: bookingIds },
      user: req.user._id,
      status: 'processed',
    });

    if (bookings.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid processed bookings found.',
      });
    }

    const itinerary = await Itinerary.create({
      user: req.user._id,
      bookings: bookings.map((b) => b._id),
      title: title || 'My Travel Itinerary',
      status: 'generating',
    });

    try {
      const bookingsData = bookings.map((b) => ({
        documentType: b.documentType,
        extractedData: b.extractedData,
      }));

      const generated = await generateItinerary(bookingsData);

      itinerary.title = title || generated.title;
      itinerary.destination = generated.destination;
      itinerary.startDate = generated.startDate;
      itinerary.endDate = generated.endDate;
      itinerary.summary = generated.summary;
      itinerary.days = generated.days || [];
      itinerary.travelTips = generated.travelTips || [];
      itinerary.packingList = generated.packingList || [];
      itinerary.status = 'ready';
      await itinerary.save();

      res.status(201).json({
        success: true,
        message: 'Itinerary generated successfully.',
        data: {
          itinerary: formatItinerary(itinerary, generated.aiPowered),
        },
      });
    } catch (genError) {
      itinerary.status = 'failed';
      await itinerary.save();

      return res.status(500).json({
        success: false,
        message: 'Failed to generate itinerary.',
        error: genError.message,
      });
    }
  } catch (error) {
    next(error);
  }
};

export const getItineraries = async (req, res, next) => {
  try {
    const itineraries = await Itinerary.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('bookings', 'originalFilename documentType');

    res.json({
      success: true,
      count: itineraries.length,
      data: {
        itineraries: itineraries.map((it) => formatItinerary(it)),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getItineraryById = async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('bookings', 'originalFilename documentType extractedData status');

    if (!itinerary) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary not found.',
      });
    }

    res.json({
      success: true,
      data: {
        itinerary: formatItinerary(itinerary),
        shareUrl: `${config.clientUrl}/share/${itinerary.shareToken}`,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteItinerary = async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!itinerary) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary not found.',
      });
    }

    await itinerary.deleteOne();

    res.json({
      success: true,
      message: 'Itinerary deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const toggleShare = async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!itinerary) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary not found.',
      });
    }

    itinerary.isPublic = req.body.isPublic !== undefined ? req.body.isPublic : !itinerary.isPublic;
    await itinerary.save();

    res.json({
      success: true,
      message: itinerary.isPublic
        ? 'Itinerary is now publicly shareable.'
        : 'Itinerary sharing has been disabled.',
      data: {
        isPublic: itinerary.isPublic,
        shareToken: itinerary.shareToken,
        shareUrl: `${config.clientUrl}/share/${itinerary.shareToken}`,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getSharedItinerary = async (req, res, next) => {
  try {
    const itinerary = await Itinerary.findOne({
      shareToken: req.params.token,
      isPublic: true,
      status: 'ready',
    }).populate('user', 'name');

    if (!itinerary) {
      return res.status(404).json({
        success: false,
        message: 'Shared itinerary not found or sharing is disabled.',
      });
    }

    itinerary.viewCount += 1;
    await itinerary.save();

    res.json({
      success: true,
      data: {
        itinerary: {
          ...formatItinerary(itinerary),
          sharedBy: itinerary.user?.name || 'Traveler',
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const formatItinerary = (itinerary, aiPowered) => ({
  id: itinerary._id,
  title: itinerary.title,
  destination: itinerary.destination,
  startDate: itinerary.startDate,
  endDate: itinerary.endDate,
  summary: itinerary.summary,
  days: itinerary.days,
  travelTips: itinerary.travelTips,
  packingList: itinerary.packingList,
  status: itinerary.status,
  isPublic: itinerary.isPublic,
  shareToken: itinerary.shareToken,
  viewCount: itinerary.viewCount,
  bookings: itinerary.bookings,
  aiPowered,
  createdAt: itinerary.createdAt,
  updatedAt: itinerary.updatedAt,
});
