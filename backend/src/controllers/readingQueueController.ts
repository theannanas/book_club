import { Response } from 'express';
import prisma from '../utils/db';
import { AuthRequest } from '../types';

export const getReadingQueue = async (
  _req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const queue = await prisma.readingQueue.findMany({
      include: {
        book: true
      },
      orderBy: { orderIndex: 'asc' }
    });

    res.json(queue);
  } catch (error) {
    console.error('Get reading queue error:', error);
    res.status(500).json({ error: 'Failed to fetch reading queue' });
  }
};

export const addToReadingQueue = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { bookId } = req.body;

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      res.status(404).json({ error: 'Book not found' });
      return;
    }

    // Check if book is already in queue
    const existing = await prisma.readingQueue.findUnique({
      where: { bookId }
    });

    if (existing) {
      res.status(400).json({ error: 'Book is already in the reading queue' });
      return;
    }

    // Get the current max order index
    const maxOrder = await prisma.readingQueue.findFirst({
      orderBy: { orderIndex: 'desc' },
      select: { orderIndex: true }
    });

    const queueItem = await prisma.readingQueue.create({
      data: {
        bookId,
        orderIndex: (maxOrder?.orderIndex || 0) + 1
      },
      include: {
        book: true
      }
    });

    res.status(201).json(queueItem);
  } catch (error) {
    console.error('Add to reading queue error:', error);
    res.status(500).json({ error: 'Failed to add to reading queue' });
  }
};

export const removeFromReadingQueue = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { bookId } = req.params;

    await prisma.readingQueue.delete({
      where: { bookId }
    });

    // Reorder remaining items
    const remainingItems = await prisma.readingQueue.findMany({
      orderBy: { orderIndex: 'asc' }
    });

    await Promise.all(
      remainingItems.map((item, index) =>
        prisma.readingQueue.update({
          where: { id: item.id },
          data: { orderIndex: index + 1 }
        })
      )
    );

    res.json({ message: 'Book removed from reading queue' });
  } catch (error) {
    console.error('Remove from reading queue error:', error);
    res.status(500).json({ error: 'Failed to remove from reading queue' });
  }
};

export const reorderReadingQueue = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { bookIds } = req.body;

    if (!Array.isArray(bookIds)) {
      res.status(400).json({ error: 'bookIds must be an array' });
      return;
    }

    await Promise.all(
      bookIds.map((bookId: string, index: number) =>
        prisma.readingQueue.update({
          where: { bookId },
          data: { orderIndex: index + 1 }
        })
      )
    );

    const updatedQueue = await prisma.readingQueue.findMany({
      include: {
        book: true
      },
      orderBy: { orderIndex: 'asc' }
    });

    res.json(updatedQueue);
  } catch (error) {
    console.error('Reorder reading queue error:', error);
    res.status(500).json({ error: 'Failed to reorder reading queue' });
  }
};
