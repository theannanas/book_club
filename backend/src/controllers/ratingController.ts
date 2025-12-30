import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../utils/db';
import { AuthRequest } from '../types';

export const createRatingValidation = [
  body('bookId').notEmpty().withMessage('Book ID is required'),
  body('stars').isInt({ min: 1, max: 5 }).withMessage('Stars must be between 1 and 5'),
  body('review').optional().trim()
];

export const createRating = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { bookId, stars, review } = req.body;
    const userId = req.user!.userId;

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }

    const rating = await prisma.rating.upsert({
      where: {
        userId_bookId: {
          userId,
          bookId
        }
      },
      create: {
        userId,
        bookId,
        stars,
        review
      },
      update: {
        stars,
        review,
        ratedAt: new Date()
      },
      include: {
        book: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json(rating);
  } catch (error) {
    console.error('Create rating error:', error);
    res.status(500).json({ error: 'Failed to create rating' });
  }
};

export const getAllRatings = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { bookId } = req.query;

    const where: Record<string, unknown> = {};

    if (bookId) {
      where.bookId = bookId;
    }

    const ratings = await prisma.rating.findMany({
      where,
      include: {
        book: true,
        user: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: { ratedAt: 'desc' }
    });

    res.json(ratings);
  } catch (error) {
    console.error('Get all ratings error:', error);
    res.status(500).json({ error: 'Failed to fetch ratings' });
  }
};

export const getMyRatings = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const ratings = await prisma.rating.findMany({
      where: { userId },
      include: {
        book: true
      },
      orderBy: { ratedAt: 'desc' }
    });

    res.json(ratings);
  } catch (error) {
    console.error('Get my ratings error:', error);
    res.status(500).json({ error: 'Failed to fetch ratings' });
  }
};

export const deleteRating = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { bookId } = req.params;
    const userId = req.user!.userId;

    await prisma.rating.delete({
      where: {
        userId_bookId: {
          userId,
          bookId
        }
      }
    });

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    console.error('Delete rating error:', error);
    res.status(500).json({ error: 'Failed to delete rating' });
  }
};

export const getBookAverageRating = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { bookId } = req.params;

    const ratings = await prisma.rating.findMany({
      where: { bookId },
      select: { stars: true }
    });

    if (ratings.length === 0) {
      res.json({
        bookId,
        averageRating: 0,
        totalRatings: 0
      });
      return;
    }

    const sum = ratings.reduce((acc, rating) => acc + rating.stars, 0);
    const averageRating = sum / ratings.length;

    res.json({
      bookId,
      averageRating: Math.round(averageRating * 10) / 10,
      totalRatings: ratings.length
    });
  } catch (error) {
    console.error('Get book average rating error:', error);
    res.status(500).json({ error: 'Failed to calculate average rating' });
  }
};
