export interface User {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  createdAt: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  pageCount: number;
  coverImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Meeting {
  id: string;
  date: string;
  location: string;
  description?: string;
  bookId?: string;
  book?: Book;
  createdAt: string;
  updatedAt: string;
  _count?: {
    rsvps: number;
  };
}

export type RSVPStatus = 'PENDING' | 'ATTENDING' | 'NOT_ATTENDING' | 'MAYBE';

export interface RSVP {
  id: string;
  userId: string;
  meetingId: string;
  status: RSVPStatus;
  respondedAt?: string;
  createdAt: string;
  updatedAt: string;
  meeting?: Meeting;
  user?: User;
}

export interface VotingBatch {
  id: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  batchSize: number;
  createdAt: string;
  updatedAt: string;
  suggestions?: BookSuggestion[];
  _count?: {
    suggestions: number;
  };
}

export interface BookSuggestion {
  id: string;
  bookId: string;
  suggestedById: string;
  batchId?: string;
  suggestedAt: string;
  reason?: string;
  voteCount: number;
  createdAt: string;
  updatedAt: string;
  book?: Book;
  suggestedBy?: User;
  batch?: VotingBatch;
  _count?: {
    votes: number;
  };
}

export interface Vote {
  id: string;
  userId: string;
  suggestionId: string;
  votedAt: string;
  createdAt: string;
  suggestion?: BookSuggestion;
}

export interface ReadingQueue {
  id: string;
  bookId: string;
  orderIndex: number;
  addedAt: string;
  createdAt: string;
  updatedAt: string;
  book?: Book;
}

export interface Rating {
  id: string;
  userId: string;
  bookId: string;
  stars: number;
  review?: string;
  ratedAt: string;
  createdAt: string;
  updatedAt: string;
  book?: Book;
  user?: User;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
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
