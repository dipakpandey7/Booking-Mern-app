import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  uploadBooking,
  uploadMultipleBookings,
  getBookings,
  getBookingById,
  deleteBooking,
} from '../controllers/bookingController.js';

const router = Router();

router.use(protect);

router.post('/upload', upload.single('document'), uploadBooking);
router.post('/upload-multiple', upload.array('documents', 5), uploadMultipleBookings);
router.get('/', getBookings);
router.get('/:id', getBookingById);
router.delete('/:id', deleteBooking);

export default router;
