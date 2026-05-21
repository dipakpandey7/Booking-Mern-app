import fs from 'fs/promises';
import Booking from '../models/Booking.js';
import { extractBookingData } from '../services/aiService.js';

export const uploadBooking = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please upload a PDF or image.',
      });
    }

    const booking = await Booking.create({
      user: req.user._id,
      originalFilename: req.file.originalname,
      storedFilename: req.file.filename,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      status: 'processing',
    });

    try {
      const result = await extractBookingData(req.file.path, req.file.mimetype);

      booking.extractedText = result.extractedText;
      booking.extractedData = result.extractedData;
      booking.documentType = result.documentType;
      booking.status = 'processed';
      await booking.save();

      res.status(201).json({
        success: true,
        message: 'Document uploaded and processed successfully.',
        data: {
          booking: {
            id: booking._id,
            originalFilename: booking.originalFilename,
            documentType: booking.documentType,
            extractedData: booking.extractedData,
            status: booking.status,
            aiPowered: result.aiPowered,
            createdAt: booking.createdAt,
          },
        },
      });
    } catch (processError) {
      booking.status = 'failed';
      booking.errorMessage = processError.message;
      await booking.save();

      res.status(422).json({
        success: false,
        message: 'File uploaded but processing failed.',
        data: {
          booking: {
            id: booking._id,
            status: booking.status,
            errorMessage: booking.errorMessage,
          },
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

export const getBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-extractedText');

    res.json({
      success: true,
      count: bookings.length,
      data: { bookings },
    });
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    res.json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    try {
      await fs.unlink(booking.filePath);
    } catch {
      // File may already be deleted
    }

    await booking.deleteOne();

    res.json({
      success: true,
      message: 'Booking deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const uploadMultipleBookings = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded.',
      });
    }

    const results = [];

    for (const file of req.files) {
      const booking = await Booking.create({
        user: req.user._id,
        originalFilename: file.originalname,
        storedFilename: file.filename,
        filePath: file.path,
        mimeType: file.mimetype,
        fileSize: file.size,
        status: 'processing',
      });

      try {
        const result = await extractBookingData(file.path, file.mimetype);
        booking.extractedText = result.extractedText;
        booking.extractedData = result.extractedData;
        booking.documentType = result.documentType;
        booking.status = 'processed';
        await booking.save();

        results.push({
          id: booking._id,
          originalFilename: booking.originalFilename,
          documentType: booking.documentType,
          status: 'processed',
          aiPowered: result.aiPowered,
        });
      } catch (processError) {
        booking.status = 'failed';
        booking.errorMessage = processError.message;
        await booking.save();

        results.push({
          id: booking._id,
          originalFilename: booking.originalFilename,
          status: 'failed',
          errorMessage: processError.message,
        });
      }
    }

    const processed = results.filter((r) => r.status === 'processed').length;

    res.status(201).json({
      success: true,
      message: `${processed} of ${results.length} documents processed successfully.`,
      data: { results },
    });
  } catch (error) {
    next(error);
  }
};
