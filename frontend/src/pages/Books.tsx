import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { api } from '../services/api';
import type { Book } from '../types';

export const Books = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [ratings, setRatings] = useState<Record<string, { average: number; total: number }>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const booksData = await api.getAllBooks();
      setBooks(booksData);

      // Load average ratings for all books
      const ratingsData: Record<string, { average: number; total: number }> = {};
      await Promise.all(
        booksData.map(async (book) => {
          try {
            const avg = await api.getBookAverageRating(book.id);
            ratingsData[book.id] = {
              average: avg.averageRating,
              total: avg.totalRatings
            };
          } catch (error) {
            console.error(`Failed to load rating for book ${book.id}:`, error);
          }
        })
      );
      setRatings(ratingsData);
    } catch (error) {
      console.error('Failed to load books:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={star <= rating ? 'text-yellow-400' : 'text-gray-300'}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-900">All Books</h1>

        {books.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => {
              const bookRating = ratings[book.id];
              return (
                <div key={book.id} className="card">
                  {book.coverImage && (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-full h-64 object-cover rounded-lg mb-4"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {book.title}
                  </h3>
                  <p className="text-gray-600 mb-2">by {book.author}</p>
                  <p className="text-sm text-gray-500 mb-3">{book.pageCount} pages</p>

                  {bookRating && bookRating.total > 0 ? (
                    <div>
                      {renderStars(Math.round(bookRating.average))}
                      <p className="text-sm text-gray-600 mt-1">
                        {bookRating.average.toFixed(1)} ({bookRating.total}{' '}
                        {bookRating.total === 1 ? 'rating' : 'ratings'})
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No ratings yet</p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-12">No books available</p>
        )}
      </div>
    </Layout>
  );
};
