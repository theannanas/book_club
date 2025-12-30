import { Router } from 'express';
import {
  createVotingBatch,
  getAllVotingBatches,
  getActiveVotingBatch,
  getVotingBatchById,
  closeVotingBatch,
  deleteVotingBatch,
  createVotingBatchValidation
} from '../controllers/votingBatchController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, requireAdmin, createVotingBatchValidation, createVotingBatch);
router.get('/', authenticateToken, getAllVotingBatches);
router.get('/active', authenticateToken, getActiveVotingBatch);
router.get('/:id', authenticateToken, getVotingBatchById);
router.post('/:id/close', authenticateToken, requireAdmin, closeVotingBatch);
router.delete('/:id', authenticateToken, requireAdmin, deleteVotingBatch);

export default router;
