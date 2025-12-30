import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../utils/db';
import { AuthRequest } from '../types';

export const updateRSVPValidation = [
  body('status')
    .isIn(['PENDING', 'ATTENDING', 'NOT_ATTENDING', 'MAYBE'])
    .withMessage('Status must be one of: PENDING, ATTENDING, NOT_ATTENDING, MAYBE')
];

export const updateRSVP = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { meetingId } = req.params;
    const { status } = req.body;
    const userId = req.user!.userId;

    const meeting = await prisma.meeting.findUnique({
      where: { id: meetingId }
    });

    if (!meeting) {
      res.status(404).json({ error: 'Meeting not found' });
      return;
    }

    const rsvp = await prisma.rSVP.upsert({
      where: {
        userId_meetingId: {
          userId,
          meetingId
        }
      },
      create: {
        userId,
        meetingId,
        status,
        respondedAt: new Date()
      },
      update: {
        status,
        respondedAt: new Date()
      },
      include: {
        meeting: {
          include: {
            book: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.json(rsvp);
  } catch (error) {
    console.error('Update RSVP error:', error);
    res.status(500).json({ error: 'Failed to update RSVP' });
  }
};

export const getMyRSVPs = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const rsvps = await prisma.rSVP.findMany({
      where: { userId },
      include: {
        meeting: {
          include: {
            book: true
          }
        }
      },
      orderBy: {
        meeting: {
          date: 'asc'
        }
      }
    });

    res.json(rsvps);
  } catch (error) {
    console.error('Get my RSVPs error:', error);
    res.status(500).json({ error: 'Failed to fetch RSVPs' });
  }
};

export const getMeetingRSVPs = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { meetingId } = req.params;

    const rsvps = await prisma.rSVP.findMany({
      where: { meetingId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.json(rsvps);
  } catch (error) {
    console.error('Get meeting RSVPs error:', error);
    res.status(500).json({ error: 'Failed to fetch RSVPs' });
  }
};

export const deleteRSVP = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { meetingId } = req.params;
    const userId = req.user!.userId;

    await prisma.rSVP.delete({
      where: {
        userId_meetingId: {
          userId,
          meetingId
        }
      }
    });

    res.json({ message: 'RSVP deleted successfully' });
  } catch (error) {
    console.error('Delete RSVP error:', error);
    res.status(500).json({ error: 'Failed to delete RSVP' });
  }
};
