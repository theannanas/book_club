# Book Club Management Application

A full-stack web application for managing book club activities, including meetings, book suggestions, voting, and ratings.

## Overview

This application provides a complete solution for book clubs to:
- Schedule and manage monthly meetings
- Suggest and vote on books to read
- Track reading queues based on voting results
- Rate and review books
- Manage members and administrative tasks

## Project Structure

```
bookclub/
├── backend/          # Node.js + Express + Prisma API
└── frontend/         # React + TypeScript + Tailwind CSS
```

## Features

### For Members
- **Authentication**: Secure login and registration
- **Meetings**: View upcoming meetings and RSVP (Attending, Maybe, Not Attending)
- **Book Suggestions**: Suggest books for the club to read
- **Voting**: Vote for up to 3 books per voting period
- **Ratings**: Rate books (1-5 stars) and write reviews
- **Book Browser**: View all books with ratings and details

### For Admins
- **User Management**: Manage member accounts and admin privileges
- **Book Management**: Add, edit, and remove books
- **Meeting Management**: Create and schedule meetings
- **Voting Batches**: Create voting periods and close them to update reading queue
- **Reading Queue**: Automatically populated with winning books, sorted by page count

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: SQLite (development)
- **ORM**: Prisma
- **Authentication**: JWT + bcrypt
- **Validation**: express-validator

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Routing**: React Router v6
- **HTTP Client**: Axios

## Getting Started

### Prerequisites
- Node.js v18 or higher
- npm or yarn

### Quick Start

1. **Clone the repository**
```bash
git clone <repository-url>
cd bookclub
```

2. **Set up the backend**
```bash
cd backend
npm install
cp .env.example .env
# No need to edit .env - SQLite database will be created automatically
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

3. **Set up the frontend** (in a new terminal)
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env if needed (default API URL is http://localhost:3001/api)
npm run dev
```

4. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Health Check: http://localhost:3001/health

### Test Accounts

After seeding the database, you can log in with:

- **Admin**: `admin@bookclub.com` / `password123`
- **User 1**: `john@bookclub.com` / `password123`
- **User 2**: `jane@bookclub.com` / `password123`
- **User 3**: `bob@bookclub.com` / `password123`

## Business Logic

### Voting System
1. Admin creates a voting batch with start/end dates
2. Members suggest books and other members vote (up to 3 votes per member)
3. Admin closes the voting batch
4. Top books (by vote count) are automatically added to the reading queue
5. Books in queue are sorted by page count (shortest first)

### Meeting Scheduling
- Meetings are typically scheduled for the first Tuesday of each month
- Members can RSVP with statuses: ATTENDING, NOT_ATTENDING, MAYBE, or PENDING
- Each meeting can be associated with a book from the reading queue

### Ratings
- Members can rate books on a scale of 1-5 stars
- Optional text reviews can be added
- Average ratings are calculated and displayed

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and receive JWT token
- `GET /api/auth/me` - Get current user info

### Main Resource Endpoints
- `/api/users` - User management
- `/api/books` - Book catalog
- `/api/meetings` - Meeting management
- `/api/rsvps` - RSVP management
- `/api/suggestions` - Book suggestions
- `/api/votes` - Voting on suggestions
- `/api/voting-batches` - Voting period management
- `/api/ratings` - Book ratings and reviews
- `/api/reading-queue` - Reading queue management

See the backend README for detailed API documentation.

## Development

### Backend Development
```bash
cd backend
npm run dev              # Start development server
npm run prisma:studio    # Open Prisma Studio (database GUI)
npm run prisma:migrate   # Run database migrations
npm run prisma:seed      # Seed database with test data
```

### Frontend Development
```bash
cd frontend
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build
```

## Database Schema

Key models:
- **User**: Members and admins
- **Book**: Book catalog
- **Meeting**: Scheduled meetings
- **RSVP**: Meeting responses
- **BookSuggestion**: Member book suggestions
- **Vote**: Votes on book suggestions
- **VotingBatch**: Voting periods
- **Rating**: Book ratings and reviews
- **ReadingQueue**: Ordered list of books to read

## Security

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Protected API routes requiring authentication
- Admin-only routes for sensitive operations
- Input validation on all endpoints
- CORS configuration for API access

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

ISC

## Support

For issues or questions, please open an issue on the GitHub repository.
