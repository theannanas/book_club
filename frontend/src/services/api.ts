import axios, { AxiosInstance } from 'axios';
import type {
  AuthResponse,
  LoginCredentials,
  RegisterData,
  User,
  Book,
  Meeting,
  RSVP,
  RSVPStatus,
  BookSuggestion,
  Vote,
  VotingBatch,
  Rating,
  ReadingQueue
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Authentication
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/auth/register', data);
    return response.data;
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.api.get<User>('/auth/me');
    return response.data;
  }

  // Users
  async getAllUsers(): Promise<User[]> {
    const response = await this.api.get<User[]>('/users');
    return response.data;
  }

  async getUserById(id: string): Promise<User> {
    const response = await this.api.get<User>(`/users/${id}`);
    return response.data;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    const response = await this.api.put<User>(`/users/${id}`, data);
    return response.data;
  }

  async deleteUser(id: string): Promise<void> {
    await this.api.delete(`/users/${id}`);
  }

  // Books
  async getAllBooks(): Promise<Book[]> {
    const response = await this.api.get<Book[]>('/books');
    return response.data;
  }

  async getBookById(id: string): Promise<Book> {
    const response = await this.api.get<Book>(`/books/${id}`);
    return response.data;
  }

  async createBook(data: Partial<Book>): Promise<Book> {
    const response = await this.api.post<Book>('/books', data);
    return response.data;
  }

  async updateBook(id: string, data: Partial<Book>): Promise<Book> {
    const response = await this.api.put<Book>(`/books/${id}`, data);
    return response.data;
  }

  async deleteBook(id: string): Promise<void> {
    await this.api.delete(`/books/${id}`);
  }

  // Meetings
  async getAllMeetings(upcoming?: boolean): Promise<Meeting[]> {
    const response = await this.api.get<Meeting[]>('/meetings', {
      params: { upcoming: upcoming ? 'true' : undefined }
    });
    return response.data;
  }

  async getMeetingById(id: string): Promise<Meeting> {
    const response = await this.api.get<Meeting>(`/meetings/${id}`);
    return response.data;
  }

  async createMeeting(data: Partial<Meeting>): Promise<Meeting> {
    const response = await this.api.post<Meeting>('/meetings', data);
    return response.data;
  }

  async updateMeeting(id: string, data: Partial<Meeting>): Promise<Meeting> {
    const response = await this.api.put<Meeting>(`/meetings/${id}`, data);
    return response.data;
  }

  async deleteMeeting(id: string): Promise<void> {
    await this.api.delete(`/meetings/${id}`);
  }

  // RSVPs
  async updateRSVP(meetingId: string, status: RSVPStatus): Promise<RSVP> {
    const response = await this.api.post<RSVP>(`/rsvps/${meetingId}`, { status });
    return response.data;
  }

  async getMyRSVPs(): Promise<RSVP[]> {
    const response = await this.api.get<RSVP[]>('/rsvps/my-rsvps');
    return response.data;
  }

  async getMeetingRSVPs(meetingId: string): Promise<RSVP[]> {
    const response = await this.api.get<RSVP[]>(`/rsvps/meeting/${meetingId}`);
    return response.data;
  }

  async deleteRSVP(meetingId: string): Promise<void> {
    await this.api.delete(`/rsvps/${meetingId}`);
  }

  // Book Suggestions
  async getAllSuggestions(params?: { batchId?: string; active?: boolean }): Promise<BookSuggestion[]> {
    const response = await this.api.get<BookSuggestion[]>('/suggestions', { params });
    return response.data;
  }

  async getSuggestionById(id: string): Promise<BookSuggestion> {
    const response = await this.api.get<BookSuggestion>(`/suggestions/${id}`);
    return response.data;
  }

  async createSuggestion(data: { bookId: string; reason?: string }): Promise<BookSuggestion> {
    const response = await this.api.post<BookSuggestion>('/suggestions', data);
    return response.data;
  }

  async deleteSuggestion(id: string): Promise<void> {
    await this.api.delete(`/suggestions/${id}`);
  }

  // Votes
  async vote(suggestionIds: string[]): Promise<{ message: string; votes: Vote[] }> {
    const response = await this.api.post('/votes', { suggestionIds });
    return response.data;
  }

  async getMyVotes(batchId?: string): Promise<Vote[]> {
    const response = await this.api.get<Vote[]>('/votes/my-votes', {
      params: { batchId }
    });
    return response.data;
  }

  async removeVote(suggestionId: string): Promise<void> {
    await this.api.delete(`/votes/${suggestionId}`);
  }

  // Voting Batches
  async getAllVotingBatches(): Promise<VotingBatch[]> {
    const response = await this.api.get<VotingBatch[]>('/voting-batches');
    return response.data;
  }

  async getActiveVotingBatch(): Promise<VotingBatch> {
    const response = await this.api.get<VotingBatch>('/voting-batches/active');
    return response.data;
  }

  async getVotingBatchById(id: string): Promise<VotingBatch> {
    const response = await this.api.get<VotingBatch>(`/voting-batches/${id}`);
    return response.data;
  }

  async createVotingBatch(data: Partial<VotingBatch>): Promise<VotingBatch> {
    const response = await this.api.post<VotingBatch>('/voting-batches', data);
    return response.data;
  }

  async closeVotingBatch(id: string): Promise<{ message: string; batch: VotingBatch; winningBooks: Book[] }> {
    const response = await this.api.post(`/voting-batches/${id}/close`);
    return response.data;
  }

  async deleteVotingBatch(id: string): Promise<void> {
    await this.api.delete(`/voting-batches/${id}`);
  }

  // Ratings
  async getAllRatings(bookId?: string): Promise<Rating[]> {
    const response = await this.api.get<Rating[]>('/ratings', {
      params: { bookId }
    });
    return response.data;
  }

  async getMyRatings(): Promise<Rating[]> {
    const response = await this.api.get<Rating[]>('/ratings/my-ratings');
    return response.data;
  }

  async createRating(data: { bookId: string; stars: number; review?: string }): Promise<Rating> {
    const response = await this.api.post<Rating>('/ratings', data);
    return response.data;
  }

  async getBookAverageRating(bookId: string): Promise<{ bookId: string; averageRating: number; totalRatings: number }> {
    const response = await this.api.get(`/ratings/average/${bookId}`);
    return response.data;
  }

  async deleteRating(bookId: string): Promise<void> {
    await this.api.delete(`/ratings/${bookId}`);
  }

  // Reading Queue
  async getReadingQueue(): Promise<ReadingQueue[]> {
    const response = await this.api.get<ReadingQueue[]>('/reading-queue');
    return response.data;
  }

  async addToReadingQueue(bookId: string): Promise<ReadingQueue> {
    const response = await this.api.post<ReadingQueue>('/reading-queue', { bookId });
    return response.data;
  }

  async removeFromReadingQueue(bookId: string): Promise<void> {
    await this.api.delete(`/reading-queue/${bookId}`);
  }

  async reorderReadingQueue(bookIds: string[]): Promise<ReadingQueue[]> {
    const response = await this.api.put<ReadingQueue[]>('/reading-queue/reorder', { bookIds });
    return response.data;
  }
}

export const api = new ApiService();
