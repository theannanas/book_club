import { Router } from 'express';
import {
  vote,
  getMyVotes,
  removeVote,
  voteValidation
} from '../controllers/voteController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, voteValidation, vote);
router.get('/my-votes', authenticateToken, getMyVotes);
router.delete('/:suggestionId', authenticateToken, removeVote);

export default router;
