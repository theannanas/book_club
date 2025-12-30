import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../utils/db';
import { AuthRequest } from '../types';

export const voteValidation = [
  body('suggestionIds')
    .isArray({ min: 1, max: 3 })
    .withMessage('Must vote for 1-3 suggestions')
];

export const vote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { suggestionIds } = req.body;
    const userId = req.user!.userId;

    // Verify all suggestions exist
    const suggestions = await prisma.bookSuggestion.findMany({
      where: {
        id: { in: suggestionIds }
      }
    });

    if (suggestions.length !== suggestionIds.length) {
      res.status(404).json({ error: 'One or more suggestions not found' });
      return;
    }

    // Check if user has already voted for any of these suggestions
    const existingVotes = await prisma.vote.findMany({
      where: {
        userId,
        suggestionId: { in: suggestionIds }
      }
    });

    if (existingVotes.length > 0) {
      res.status(400).json({ error: 'You have already voted for one or more of these suggestions' });
      return;
    }

    // Create votes in a transaction
    const votes = await prisma.$transaction(
      suggestionIds.map((suggestionId: string) =>
        prisma.vote.create({
          data: {
            userId,
            suggestionId
          },
          include: {
            suggestion: {
              include: {
                book: true
              }
            }
          }
        })
      )
    );

    // Update vote counts
    await Promise.all(
      suggestionIds.map((suggestionId: string) =>
        prisma.bookSuggestion.update({
          where: { id: suggestionId },
          data: {
            voteCount: {
              increment: 1
            }
          }
        })
      )
    );

    res.status(201).json({
      message: 'Votes recorded successfully',
      votes
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ error: 'Failed to record votes' });
  }
};

export const getMyVotes = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const { batchId } = req.query;

    const where: Record<string, unknown> = { userId };

    if (batchId) {
      where.suggestion = {
        batchId
      };
    }

    const votes = await prisma.vote.findMany({
      where,
      include: {
        suggestion: {
          include: {
            book: true,
            batch: true
          }
        }
      },
      orderBy: { votedAt: 'desc' }
    });

    res.json(votes);
  } catch (error) {
    console.error('Get my votes error:', error);
    res.status(500).json({ error: 'Failed to fetch votes' });
  }
};

export const removeVote = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { suggestionId } = req.params;
    const userId = req.user!.userId;

    const vote = await prisma.vote.findUnique({
      where: {
        userId_suggestionId: {
          userId,
          suggestionId
        }
      }
    });

    if (!vote) {
      res.status(404).json({ error: 'Vote not found' });
      return;
    }

    await prisma.$transaction([
      prisma.vote.delete({
        where: {
          userId_suggestionId: {
            userId,
            suggestionId
          }
        }
      }),
      prisma.bookSuggestion.update({
        where: { id: suggestionId },
        data: {
          voteCount: {
            decrement: 1
          }
        }
      })
    ]);

    res.json({ message: 'Vote removed successfully' });
  } catch (error) {
    console.error('Remove vote error:', error);
    res.status(500).json({ error: 'Failed to remove vote' });
  }
};
