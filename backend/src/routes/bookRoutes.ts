import { Router } from 'express';
import {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
  createBookValidation
} from '../controllers/bookController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createBookValidation, createBook);
router.get('/', authenticateToken, getAllBooks);
router.get('/:id', authenticateToken, getBookById);
router.put('/:id', authenticateToken, requireAdmin, createBookValidation, updateBook);
router.delete('/:id', authenticateToken, requireAdmin, deleteBook);

export default router;
