import { Router } from 'express';
import {
  createSuggestion,
  getAllSuggestions,
  getSuggestionById,
  deleteSuggestion,
  createSuggestionValidation
} from '../controllers/suggestionController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, createSuggestionValidation, createSuggestion);
router.get('/', authenticateToken, getAllSuggestions);
router.get('/:id', authenticateToken, getSuggestionById);
router.delete('/:id', authenticateToken, requireAdmin, deleteSuggestion);

export default router;
