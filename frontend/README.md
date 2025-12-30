# Book Club Management Frontend

A modern, responsive React application for managing book club activities, built with TypeScript, Tailwind CSS, and Vite.

## Features

- User authentication (login/register)
- View and RSVP to upcoming meetings
- Browse all books in the collection
- Suggest books for the club
- Vote for book suggestions (up to 3 per voting period)
- Rate and review books
- Admin panel for managing users, books, meetings, and voting batches
- Mobile-first responsive design

## Tech Stack

- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **State Management**: React Context API

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Backend API running (see backend README)

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the `.env` file with your API URL:
```env
VITE_API_URL=http://localhost:3001/api
```

## Running the Application

### Development mode
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Production build
```bash
npm run build
npm run preview
```

## Project Structure

```
frontend/
├── public/                # Static assets
├── src/
│   ├── components/        # Reusable components
│   │   ├── Layout.tsx
│   │   ├── Navbar.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── ProtectedRoute.tsx
│   ├── contexts/          # React contexts
│   │   └── AuthContext.tsx
│   ├── pages/             # Page components
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Home.tsx
│   │   ├── Meetings.tsx
│   │   ├── Voting.tsx
│   │   ├── Books.tsx
│   │   ├── Ratings.tsx
│   │   └── Admin.tsx
│   ├── services/          # API service layer
│   │   └── api.ts
│   ├── types/             # TypeScript type definitions
│   │   └── index.ts
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # Application entry point
│   └── index.css          # Global styles with Tailwind
├── .env.example           # Environment variables template
├── index.html             # HTML entry point
├── package.json
├── tailwind.config.js     # Tailwind configuration
├── tsconfig.json          # TypeScript configuration
└── vite.config.ts         # Vite configuration
```

## Key Features

### Authentication
- JWT-based authentication
- Protected routes for authenticated users
- Admin-only routes for administrative functions

### User Features
- **Meetings**: View upcoming and past meetings, RSVP with status (Attending, Maybe, Not Attending)
- **Voting**: View active voting periods, vote for up to 3 book suggestions
- **Books**: Browse all books with ratings
- **Ratings**: Rate books (1-5 stars) and write reviews
- **Suggestions**: Suggest books to be added to voting batches

### Admin Features
- **User Management**: View all users, toggle admin status
- **Book Management**: Add, view, and delete books
- **Meeting Management**: Create, view, and delete meetings
- **Voting Batch Management**: Create voting periods, close batches (adds winners to reading queue)

## Component Overview

### Pages

- **Login/Register**: Authentication pages with form validation
- **Home**: Dashboard showing upcoming meetings and active voting period
- **Meetings**: List of all meetings with RSVP functionality
- **Voting**: Active voting period with book suggestions
- **Books**: Gallery of all books with ratings
- **Ratings**: User's personal ratings and review submission
- **Admin**: Comprehensive admin panel (admin-only)

### Components

- **Layout**: Wrapper component with navigation
- **Navbar**: Top navigation with user info and logout
- **ProtectedRoute**: Route guard for authentication and admin access
- **LoadingSpinner**: Loading state indicator

## Styling

The application uses Tailwind CSS with a custom color palette and utility classes:

- **Primary Color**: Blue theme (customizable in `tailwind.config.js`)
- **Utility Classes**: Custom button, input, card, and badge styles
- **Responsive Design**: Mobile-first approach with breakpoints

### Custom Classes

- `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-danger`: Button styles
- `.input`: Form input styling
- `.card`: Container with shadow and padding
- `.badge-*`: Status badges with various colors

## API Integration

The application communicates with the backend API through a centralized service (`services/api.ts`) that:

- Handles JWT token management
- Provides typed API methods
- Includes error handling
- Uses Axios interceptors for authentication

## Environment Variables

- `VITE_API_URL`: Backend API base URL (default: `http://localhost:3001/api`)

## Development

### Adding a New Page

1. Create component in `src/pages/`
2. Add route in `src/App.tsx`
3. Update navigation in `src/components/Navbar.tsx` if needed

### Adding API Methods

1. Define types in `src/types/index.ts`
2. Add methods to `src/services/api.ts`
3. Use in components with proper error handling

## Testing Credentials

After seeding the backend database, you can use these accounts:

- **Admin**: `admin@bookclub.com` / `password123`
- **User 1**: `john@bookclub.com` / `password123`
- **User 2**: `jane@bookclub.com` / `password123`
- **User 3**: `bob@bookclub.com` / `password123`

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

ISC
