import { Router } from 'express';
import {
  createRating,
  getAllRatings,
  getMyRatings,
  deleteRating,
  getBookAverageRating,
  createRatingValidation
} from '../controllers/ratingController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createRatingValidation, createRating);
router.get('/', authenticateToken, getAllRatings);
router.get('/my-ratings', authenticateToken, getMyRatings);
router.get('/average/:bookId', authenticateToken, getBookAverageRating);
router.delete('/:bookId', authenticateToken, deleteRating);

export default router;
