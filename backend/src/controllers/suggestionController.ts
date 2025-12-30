import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../utils/db';
import { AuthRequest } from '../types';

export const createSuggestionValidation = [
  body('bookId').notEmpty().withMessage('Book ID is required'),
  body('reason').optional().trim()
];

export const createSuggestion = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { bookId, reason } = req.body;
    const userId = req.user!.userId;

    // Check if book exists
    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }

    // Get active voting batch if exists
    const activeBatch = await prisma.votingBatch.findFirst({
      where: { isActive: true }
    });

    const suggestion = await prisma.bookSuggestion.create({
      data: {
        bookId,
        suggestedById: userId,
        reason,
        batchId: activeBatch?.id
      },
      include: {
        book: true,
        suggestedBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        batch: true
      }
    });

    res.status(201).json(suggestion);
  } catch (error) {
    console.error('Create suggestion error:', error);
    res.status(500).json({ error: 'Failed to create suggestion' });
  }
};

export const getAllSuggestions = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { batchId, active } = req.query;

    const where: Record<string, unknown> = {};

    if (batchId) {
      where.batchId = batchId;
    }

    if (active === 'true') {
      where.batch = {
        isActive: true
      };
    }

    const suggestions = await prisma.bookSuggestion.findMany({
      where,
      include: {
        book: true,
        suggestedBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        batch: true,
        _count: {
          select: {
            votes: true
          }
        }
      },
      orderBy: { suggestedAt: 'desc' }
    });

    res.json(suggestions);
  } catch (error) {
    console.error('Get all suggestions error:', error);
    res.status(500).json({ error: 'Failed to fetch suggestions' });
  }
};

export const getSuggestionById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const suggestion = await prisma.bookSuggestion.findUnique({
      where: { id },
      include: {
        book: true,
        suggestedBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        batch: true,
        votes: {
          include: {
            user: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    if (!suggestion) {
      res.status(404).json({ error: 'Suggestion not found' });
      return;
    }

    res.json(suggestion);
  } catch (error) {
    console.error('Get suggestion by ID error:', error);
    res.status(500).json({ error: 'Failed to fetch suggestion' });
  }
};

export const deleteSuggestion = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.bookSuggestion.delete({
      where: { id }
    });

    res.json({ message: 'Suggestion deleted successfully' });
  } catch (error) {
    console.error('Delete suggestion error:', error);
    res.status(500).json({ error: 'Failed to delete suggestion' });
  }
};
