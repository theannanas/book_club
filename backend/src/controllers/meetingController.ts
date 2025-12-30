import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../utils/db';
import { AuthRequest } from '../types';

export const createMeetingValidation = [
  body('date').isISO8601().withMessage('Date must be a valid date'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('description').optional().trim(),
  body('bookId').optional().trim()
];

export const createMeeting = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { date, location, description, bookId } = req.body;

    if (bookId) {
      const book = await prisma.book.findUnique({ where: { id: bookId } });
      if (!book) {
        res.status(404).json({ error: 'Book not found' });
        return;
      }
    }

    const meeting = await prisma.meeting.create({
      data: {
        date: new Date(date),
        location,
        description,
        bookId
      },
      include: {
        book: true
      }
    });

    res.status(201).json(meeting);
  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({ error: 'Failed to create meeting' });
  }
};

export const getAllMeetings = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { upcoming } = req.query;

    const where: Record<string, unknown> = {};

    if (upcoming === 'true') {
      where.date = {
        gte: new Date()
      };
    }

    const meetings = await prisma.meeting.findMany({
      where,
      include: {
        book: true,
        _count: {
          select: {
            rsvps: true
          }
        }
      },
      orderBy: { date: 'asc' }
    });

    res.json(meetings);
  } catch (error) {
    console.error('Get all meetings error:', error);
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
};

export const getMeetingById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const meeting = await prisma.meeting.findUnique({
      where: { id },
      include: {
        book: true,
        rsvps: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        }
      }
    });

    if (!meeting) {
      res.status(404).json({ error: 'Meeting not found' });
      return;
    }

    res.json(meeting);
  } catch (error) {
    console.error('Get meeting by ID error:', error);
    res.status(500).json({ error: 'Failed to fetch meeting' });
  }
};

export const updateMeeting = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { id } = req.params;
    const { date, location, description, bookId } = req.body;

    if (bookId) {
      const book = await prisma.book.findUnique({ where: { id: bookId } });
      if (!book) {
        res.status(404).json({ error: 'Book not found' });
        return;
      }
    }

    const meeting = await prisma.meeting.update({
      where: { id },
      data: {
        ...(date && { date: new Date(date) }),
        ...(location && { location }),
        ...(description !== undefined && { description }),
        ...(bookId !== undefined && { bookId })
      },
      include: {
        book: true
      }
    });

    res.json(meeting);
  } catch (error) {
    console.error('Update meeting error:', error);
    res.status(500).json({ error: 'Failed to update meeting' });
  }
};

export const deleteMeeting = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.meeting.delete({
      where: { id }
    });

    res.json({ message: 'Meeting deleted successfully' });
  } catch (error) {
    console.error('Delete meeting error:', error);
    res.status(500).json({ error: 'Failed to delete meeting' });
  }
};
