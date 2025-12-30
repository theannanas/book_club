import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../utils/db';
import { AuthRequest } from '../types';

export const createVotingBatchValidation = [
  body('startDate').isISO8601().withMessage('Start date must be a valid date'),
  body('endDate').isISO8601().withMessage('End date must be a valid date'),
  body('batchSize').optional().isInt({ min: 1, max: 10 }).withMessage('Batch size must be between 1 and 10')
];

export const createVotingBatch = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { startDate, endDate, batchSize } = req.body;

    if (new Date(endDate) <= new Date(startDate)) {
      res.status(400).json({ error: 'End date must be after start date' });
      return;
    }

    const batch = await prisma.votingBatch.create({
      data: {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        batchSize: batchSize || 3
      }
    });

    res.status(201).json(batch);
  } catch (error) {
    console.error('Create voting batch error:', error);
    res.status(500).json({ error: 'Failed to create voting batch' });
  }
};

export const getAllVotingBatches = async (
  _req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const batches = await prisma.votingBatch.findMany({
      include: {
        _count: {
          select: {
            suggestions: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(batches);
  } catch (error) {
    console.error('Get all voting batches error:', error);
    res.status(500).json({ error: 'Failed to fetch voting batches' });
  }
};

export const getActiveVotingBatch = async (
  _req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const batch = await prisma.votingBatch.findFirst({
      where: { isActive: true },
      include: {
        suggestions: {
          include: {
            book: true,
            suggestedBy: {
              select: {
                id: true,
                name: true
              }
            },
            _count: {
              select: {
                votes: true
              }
            }
          }
        }
      }
    });

    if (!batch) {
      res.status(404).json({ error: 'No active voting batch found' });
      return;
    }

    res.json(batch);
  } catch (error) {
    console.error('Get active voting batch error:', error);
    res.status(500).json({ error: 'Failed to fetch active voting batch' });
  }
};

export const getVotingBatchById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const batch = await prisma.votingBatch.findUnique({
      where: { id },
      include: {
        suggestions: {
          include: {
            book: true,
            suggestedBy: {
              select: {
                id: true,
                name: true
              }
            },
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
        }
      }
    });

    if (!batch) {
      res.status(404).json({ error: 'Voting batch not found' });
      return;
    }

    res.json(batch);
  } catch (error) {
    console.error('Get voting batch by ID error:', error);
    res.status(500).json({ error: 'Failed to fetch voting batch' });
  }
};

export const closeVotingBatch = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const batch = await prisma.votingBatch.update({
      where: { id },
      data: { isActive: false },
      include: {
        suggestions: {
          include: {
            book: true
          },
          orderBy: {
            voteCount: 'desc'
          }
        }
      }
    });

    // Get the winning books (top 3 by vote count)
    const winningBooks = batch.suggestions
      .slice(0, batch.batchSize)
      .map(s => s.book);

    // Add winning books to reading queue, sorted by page count
    const sortedWinners = winningBooks.sort((a, b) => a.pageCount - b.pageCount);

    // Get the current max order index
    const maxOrder = await prisma.readingQueue.findFirst({
      orderBy: { orderIndex: 'desc' },
      select: { orderIndex: true }
    });

    const startIndex = (maxOrder?.orderIndex || 0) + 1;

    await Promise.all(
      sortedWinners.map((book, index) =>
        prisma.readingQueue.upsert({
          where: { bookId: book.id },
          create: {
            bookId: book.id,
            orderIndex: startIndex + index
          },
          update: {}
        })
      )
    );

    res.json({
      message: 'Voting batch closed successfully',
      batch,
      winningBooks: sortedWinners
    });
  } catch (error) {
    console.error('Close voting batch error:', error);
    res.status(500).json({ error: 'Failed to close voting batch' });
  }
};

export const deleteVotingBatch = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.votingBatch.delete({
      where: { id }
    });

    res.json({ message: 'Voting batch deleted successfully' });
  } catch (error) {
    console.error('Delete voting batch error:', error);
    res.status(500).json({ error: 'Failed to delete voting batch' });
  }
};
