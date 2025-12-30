import { Router } from 'express';
import {
  updateRSVP,
  getMyRSVPs,
  getMeetingRSVPs,
  deleteRSVP,
  updateRSVPValidation
} from '../controllers/rsvpController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/:meetingId', authenticateToken, updateRSVPValidation, updateRSVP);
router.get('/my-rsvps', authenticateToken, getMyRSVPs);
router.get('/meeting/:meetingId', authenticateToken, getMeetingRSVPs);
router.delete('/:meetingId', authenticateToken, deleteRSVP);

export default router;
