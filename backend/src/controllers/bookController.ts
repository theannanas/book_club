import { Response } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../utils/db';
import { AuthRequest } from '../types';

export const createBookValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('author').trim().notEmpty().withMessage('Author is required'),
  body('pageCount').isInt({ min: 1 }).withMessage('Page count must be a positive integer'),
  body('isbn').optional({ checkFalsy: true }).trim(),
  body('coverImage').optional({ checkFalsy: true }).trim().isURL().withMessage('Cover image must be a valid URL')
];

export const createBook = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { title, author, isbn, pageCount, coverImage } = req.body;

    const book = await prisma.book.create({
      data: {
        title,
        author,
        isbn,
        pageCount,
        coverImage
      }
    });

    res.status(201).json(book);
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({ error: 'Failed to create book' });
  }
};

export const getAllBooks = async (
  _req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const books = await prisma.book.findMany({
      include: {
        _count: {
          select: {
            suggestions: true,
            ratings: true,
            meetings: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(books);
  } catch (error) {
    console.error('Get all books error:', error);
    res.status(500).json({ error: 'Failed to fetch books' });
  }
};

export const getBookById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        suggestions: {
          include: {
            suggestedBy: {
              select: {
                id: true,
                name: true,
                email: true
              }
            },
            batch: true
          }
        },
        ratings: {
          include: {
            user: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
        meetings: true,
        readingQueue: true
      }
    });

    if (!book) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }

    res.json(book);
  } catch (error) {
    console.error('Get book by ID error:', error);
    res.status(500).json({ error: 'Failed to fetch book' });
  }
};

export const updateBook = async (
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
    const { title, author, isbn, pageCount, coverImage } = req.body;

    const book = await prisma.book.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(author && { author }),
        ...(isbn !== undefined && { isbn }),
        ...(pageCount && { pageCount }),
        ...(coverImage !== undefined && { coverImage })
      }
    });

    res.json(book);
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({ error: 'Failed to update book' });
  }
};

export const deleteBook = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.book.delete({
      where: { id }
    });

    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ error: 'Failed to delete book' });
  }
};
