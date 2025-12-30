import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    isAdmin: boolean;
  };
}

export interface JWTPayload {
  userId: string;
  email: string;
  isAdmin: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface CreateBookData {
  title: string;
  author: string;
  isbn?: string;
  pageCount: number;
  coverImage?: string;
}

export interface CreateMeetingData {
  date: Date;
  location: string;
  description?: string;
  bookId?: string;
}

export interface CreateSuggestionData {
  bookId: string;
  reason?: string;
}

export interface CreateVotingBatchData {
  startDate: Date;
  endDate: Date;
  batchSize?: number;
}

export interface CreateRatingData {
  bookId: string;
  stars: number;
  review?: string;
}

export interface UpdateRSVPData {
  status: 'PENDING' | 'ATTENDING' | 'NOT_ATTENDING' | 'MAYBE';
}
