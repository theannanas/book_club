import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { api } from '../services/api';
import type { Rating, Book } from '../types';

export const Ratings = () => {
  const [myRatings, setMyRatings] = useState<Rating[]>([]);
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [selectedBook, setSelectedBook] = useState('');
  const [stars, setStars] = useState(5);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ratingsData, booksData] = await Promise.all([
        api.getMyRatings(),
        api.getAllBooks()
      ]);
      setMyRatings(ratingsData);
      setAllBooks(booksData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createRating({ bookId: selectedBook, stars, review });
      setSelectedBook('');
      setStars(5);
      setReview('');
      setShowRatingForm(false);
      await loadData();
    } catch (error) {
      console.error('Failed to submit rating:', error);
    }
  };

  const handleDeleteRating = async (bookId: string) => {
    if (!confirm('Are you sure you want to delete this rating?')) return;

    try {
      await api.deleteRating(bookId);
      await loadData();
    } catch (error) {
      console.error('Failed to delete rating:', error);
    }
  };

  const renderStars = (rating: number, interactive = false, onSelect?: (star: number) => void) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            onClick={() => interactive && onSelect && onSelect(star)}
            className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'} ${
              interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''
            }`}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  const unratedBooks = allBooks.filter(
    (book) => !myRatings.some((rating) => rating.bookId === book.id)
  );

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">My Ratings</h1>
          {unratedBooks.length > 0 && (
            <button
              onClick={() => setShowRatingForm(!showRatingForm)}
              className="btn-primary"
            >
              {showRatingForm ? 'Cancel' : 'Rate a Book'}
            </button>
          )}
        </div>

        {showRatingForm && unratedBooks.length > 0 && (
          <div className="card mb-8">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Rate a Book</h2>
            <form onSubmit={handleSubmitRating} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Book
                </label>
                <select
                  value={selectedBook}
                  onChange={(e) => setSelectedBook(e.target.value)}
                  required
                  className="input"
                >
                  <option value="">Choose a book...</option>
                  {unratedBooks.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.title} by {book.author}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                {renderStars(stars, true, setStars)}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Review (optional)
                </label>
                <textarea
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  className="input"
                  rows={4}
                  placeholder="Share your thoughts about this book..."
                />
              </div>

              <button type="submit" className="btn-primary">
                Submit Rating
              </button>
            </form>
          </div>
        )}

        {myRatings.length > 0 ? (
          <div className="space-y-4">
            {myRatings.map((rating) => (
              <div key={rating.id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {rating.book?.title}
                    </h3>
                    <p className="text-gray-600">by {rating.book?.author}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteRating(rating.bookId)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>

                {renderStars(rating.stars)}

                {rating.review && (
                  <p className="text-gray-700 mt-3 italic">"{rating.review}"</p>
                )}

                <p className="text-sm text-gray-500 mt-2">
                  Rated on {new Date(rating.ratedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">You haven't rated any books yet</p>
            {unratedBooks.length > 0 && (
              <button onClick={() => setShowRatingForm(true)} className="btn-primary">
                Rate Your First Book
              </button>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};
