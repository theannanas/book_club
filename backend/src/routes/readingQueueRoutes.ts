import { Router } from 'express';
import {
  getReadingQueue,
  addToReadingQueue,
  removeFromReadingQueue,
  reorderReadingQueue
} from '../controllers/readingQueueController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getReadingQueue);
router.post('/', authenticateToken, requireAdmin, addToReadingQueue);
router.delete('/:bookId', authenticateToken, requireAdmin, removeFromReadingQueue);
router.put('/reorder', authenticateToken, requireAdmin, reorderReadingQueue);

export default router;
