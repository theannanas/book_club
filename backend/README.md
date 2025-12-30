# Book Club Management API

A RESTful API for managing book club activities, built with Node.js, Express, TypeScript, and Prisma.

## Features

- User authentication with JWT
- Member and admin role management
- Book suggestions and voting system
- Meeting management with RSVP functionality
- Book ratings and reviews
- Reading queue management
- Automatic meeting scheduling

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: MySQL
- **Authentication**: JWT + bcrypt
- **Validation**: express-validator

## Prerequisites

- Node.js (v18 or higher)
- MySQL (v8 or higher)
- npm or yarn

## Installation

1. Clone the repository and navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the `.env` file with your database credentials and other configuration:
```env
DATABASE_URL="mysql://user:password@localhost:3306/bookclub"
PORT=3001
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

## Database Setup

1. Generate Prisma Client:
```bash
npm run prisma:generate
```

2. Run database migrations:
```bash
npm run prisma:migrate
```

3. Seed the database with sample data:
```bash
npm run prisma:seed
```

## Running the Application

### Development mode
```bash
npm run dev
```

### Production build
```bash
npm run build
npm start
```

### Open Prisma Studio (Database GUI)
```bash
npm run prisma:studio
```

## API Endpoints

Base URL: `http://localhost:3001/api`

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get JWT token
- `GET /auth/me` - Get current user info (requires auth)

### Users
- `GET /users` - Get all users (requires auth)
- `GET /users/:id` - Get user by ID (requires auth)
- `PUT /users/:id` - Update user (requires admin)
- `DELETE /users/:id` - Delete user (requires admin)

### Books
- `POST /books` - Create a new book (requires admin)
- `GET /books` - Get all books (requires auth)
- `GET /books/:id` - Get book by ID (requires auth)
- `PUT /books/:id` - Update book (requires admin)
- `DELETE /books/:id` - Delete book (requires admin)

### Book Suggestions
- `POST /suggestions` - Create a book suggestion (requires auth)
- `GET /suggestions` - Get all suggestions (requires auth)
- `GET /suggestions/:id` - Get suggestion by ID (requires auth)
- `DELETE /suggestions/:id` - Delete suggestion (requires admin)

### Voting
- `POST /votes` - Vote for book suggestions (requires auth)
- `GET /votes/my-votes` - Get current user's votes (requires auth)
- `DELETE /votes/:suggestionId` - Remove a vote (requires auth)

### Voting Batches
- `POST /voting-batches` - Create voting batch (requires admin)
- `GET /voting-batches` - Get all voting batches (requires auth)
- `GET /voting-batches/active` - Get active voting batch (requires auth)
- `GET /voting-batches/:id` - Get voting batch by ID (requires auth)
- `POST /voting-batches/:id/close` - Close batch and add winners to queue (requires admin)
- `DELETE /voting-batches/:id` - Delete voting batch (requires admin)

### Meetings
- `POST /meetings` - Create a meeting (requires admin)
- `GET /meetings` - Get all meetings (requires auth)
- `GET /meetings/:id` - Get meeting by ID (requires auth)
- `PUT /meetings/:id` - Update meeting (requires admin)
- `DELETE /meetings/:id` - Delete meeting (requires admin)

### RSVPs
- `POST /rsvps/:meetingId` - Create or update RSVP (requires auth)
- `GET /rsvps/my-rsvps` - Get current user's RSVPs (requires auth)
- `GET /rsvps/meeting/:meetingId` - Get all RSVPs for a meeting (requires auth)
- `DELETE /rsvps/:meetingId` - Delete RSVP (requires auth)

### Ratings
- `POST /ratings` - Create or update a rating (requires auth)
- `GET /ratings` - Get all ratings (requires auth)
- `GET /ratings/my-ratings` - Get current user's ratings (requires auth)
- `GET /ratings/average/:bookId` - Get average rating for a book (requires auth)
- `DELETE /ratings/:bookId` - Delete rating (requires auth)

### Reading Queue
- `GET /reading-queue` - Get the reading queue (requires auth)
- `POST /reading-queue` - Add book to queue (requires admin)
- `DELETE /reading-queue/:bookId` - Remove book from queue (requires admin)
- `PUT /reading-queue/reorder` - Reorder the queue (requires admin)

## Test Accounts

After seeding the database, you can use these accounts:

- **Admin**: `admin@bookclub.com` / `password123`
- **User 1**: `john@bookclub.com` / `password123`
- **User 2**: `jane@bookclub.com` / `password123`
- **User 3**: `bob@bookclub.com` / `password123`

## Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Database seeding script
├── src/
│   ├── controllers/       # Request handlers
│   ├── middleware/        # Express middleware
│   ├── routes/            # API routes
│   ├── types/             # TypeScript types
│   ├── utils/             # Utility functions
│   └── server.ts          # Main application file
├── .env.example           # Environment variables template
├── package.json
└── tsconfig.json
```

## Business Logic

### Voting System
- Users can vote for up to 3 book suggestions per voting batch
- When a voting batch is closed, the top 3 books (by vote count) are added to the reading queue
- Books in the queue are automatically sorted by page count (shortest first)

### Meeting Scheduling
- Meetings are typically scheduled for the first Tuesday of each month
- Members can RSVP with statuses: ATTENDING, NOT_ATTENDING, MAYBE, or PENDING

### Ratings
- Members can rate books on a scale of 1-5 stars
- Optional text reviews can be added
- Average ratings are calculated for each book

## Development

### Database Migrations

Create a new migration:
```bash
npx prisma migrate dev --name migration_name
```

Reset database:
```bash
npx prisma migrate reset
```

## License

ISC
