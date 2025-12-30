import { Router } from 'express';
import {
  createMeeting,
  getAllMeetings,
  getMeetingById,
  updateMeeting,
  deleteMeeting,
  createMeetingValidation
} from '../controllers/meetingController';
import { authenticateToken, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, requireAdmin, createMeetingValidation, createMeeting);
router.get('/', authenticateToken, getAllMeetings);
router.get('/:id', authenticateToken, getMeetingById);
router.put('/:id', authenticateToken, requireAdmin, createMeetingValidation, updateMeeting);
router.delete('/:id', authenticateToken, requireAdmin, deleteMeeting);

export default router;
