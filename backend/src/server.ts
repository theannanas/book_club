import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import bookRoutes from './routes/bookRoutes';
import suggestionRoutes from './routes/suggestionRoutes';
import voteRoutes from './routes/voteRoutes';
import votingBatchRoutes from './routes/votingBatchRoutes';
import meetingRoutes from './routes/meetingRoutes';
import rsvpRoutes from './routes/rsvpRoutes';
import ratingRoutes from './routes/ratingRoutes';
import readingQueueRoutes from './routes/readingQueueRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/suggestions', suggestionRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/voting-batches', votingBatchRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/rsvps', rsvpRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/reading-queue', readingQueueRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`📍 API endpoint: http://localhost:${PORT}/api`);
  console.log(`💚 Health check: http://localhost:${PORT}/health\n`);
});

export default app;
