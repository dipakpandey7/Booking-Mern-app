import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  createItinerary,
  getItineraries,
  getItineraryById,
  deleteItinerary,
  toggleShare,
  getSharedItinerary,
} from '../controllers/itineraryController.js';

const router = Router();

router.get('/share/:token', getSharedItinerary);

router.use(protect);

router.post('/', createItinerary);
router.get('/', getItineraries);
router.get('/:id', getItineraryById);
router.delete('/:id', deleteItinerary);
router.patch('/:id/share', toggleShare);

export default router;
