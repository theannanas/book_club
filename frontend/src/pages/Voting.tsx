import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { api } from '../services/api';
import type { BookSuggestion, Vote, Book } from '../types';

export const Voting = () => {
  const [suggestions, setSuggestions] = useState<BookSuggestion[]>([]);
  const [myVotes, setMyVotes] = useState<Vote[]>([]);
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSuggestForm, setShowSuggestForm] = useState(false);
  const [unreadBooks, setUnreadBooks] = useState<Book[]>([]);
  const [newSuggestion, setNewSuggestion] = useState({ bookId: '', reason: '' });
  const [showAddBookForm, setShowAddBookForm] = useState(false);
  const [newBook, setNewBook] = useState({ title: '', author: '', pageCount: 0, isbn: '', coverImage: '' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [suggestionsData, votesData, booksData, meetingsData, readingQueueData] = await Promise.all([
        api.getAllSuggestions({ active: true }),
        api.getMyVotes(),
        api.getAllBooks(),
        api.getAllMeetings(),
        api.getReadingQueue()
      ]);
      setSuggestions(suggestionsData);
      setMyVotes(votesData);

      // Filter out books that have been read (have meetings or are in reading queue)
      const readBookIds = new Set([
        ...meetingsData.filter(m => m.bookId).map(m => m.bookId!),
        ...readingQueueData.map(q => q.bookId)
      ]);
      const unread = booksData.filter(book => !readBookIds.has(book.id));
      setUnreadBooks(unread);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const hasVoted = (suggestionId: string) => {
    return myVotes.some((vote) => vote.suggestionId === suggestionId);
  };

  const handleToggleSelection = (suggestionId: string) => {
    if (hasVoted(suggestionId)) return;

    if (selectedSuggestions.includes(suggestionId)) {
      setSelectedSuggestions(selectedSuggestions.filter((id) => id !== suggestionId));
    } else if (selectedSuggestions.length < 3) {
      setSelectedSuggestions([...selectedSuggestions, suggestionId]);
    }
  };

  const handleSubmitVotes = async () => {
    if (selectedSuggestions.length === 0) return;

    setSubmitting(true);
    try {
      await api.vote(selectedSuggestions);
      setSelectedSuggestions([]);
      await loadData();
    } catch (error) {
      console.error('Failed to submit votes:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSuggestBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createSuggestion(newSuggestion);
      setNewSuggestion({ bookId: '', reason: '' });
      setShowSuggestForm(false);
      await loadData();
    } catch (error) {
      console.error('Failed to suggest book:', error);
    }
  };

  const handleAddNewBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createBook(newBook);
      setNewBook({ title: '', author: '', pageCount: 0, isbn: '', coverImage: '' });
      setShowAddBookForm(false);
      await loadData();
    } catch (error) {
      console.error('Failed to add new book:', error);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Book Voting</h1>
          <button
            onClick={() => setShowSuggestForm(!showSuggestForm)}
            className="btn-primary"
          >
            {showSuggestForm ? 'Cancel' : 'Suggest a Book'}
          </button>
        </div>

        {showSuggestForm && (
          <div className="card mb-8">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Suggest a Book</h2>

            {!showAddBookForm ? (
              <form onSubmit={handleSuggestBook} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select Book (Unread Books Only)
                  </label>
                  <select
                    value={newSuggestion.bookId}
                    onChange={(e) => setNewSuggestion({ ...newSuggestion, bookId: e.target.value })}
                    required
                    className="input"
                  >
                    <option value="">Choose a book...</option>
                    {unreadBooks.map((book) => (
                      <option key={book.id} value={book.id}>
                        {book.title} by {book.author}
                      </option>
                    ))}
                  </select>
                  <p className="text-sm text-gray-500 mt-1">
                    Don't see the book you want? <button type="button" onClick={() => setShowAddBookForm(true)} className="text-primary-600 hover:text-primary-800 font-medium">Add a new book</button>
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reason (optional)
                  </label>
                  <textarea
                    value={newSuggestion.reason}
                    onChange={(e) => setNewSuggestion({ ...newSuggestion, reason: e.target.value })}
                    className="input"
                    rows={3}
                    placeholder="Why should we read this book?"
                  />
                </div>
                <button type="submit" className="btn-primary">
                  Submit Suggestion
                </button>
              </form>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Add a New Book</h3>
                  <button
                    onClick={() => setShowAddBookForm(false)}
                    className="text-sm text-gray-600 hover:text-gray-800"
                  >
                    ← Back to book selection
                  </button>
                </div>
                <form onSubmit={handleAddNewBook} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={newBook.title}
                      onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                      required
                      className="input"
                      placeholder="Enter book title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Author *
                    </label>
                    <input
                      type="text"
                      value={newBook.author}
                      onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                      required
                      className="input"
                      placeholder="Enter author name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Page Count *
                    </label>
                    <input
                      type="number"
                      value={newBook.pageCount || ''}
                      onChange={(e) => setNewBook({ ...newBook, pageCount: parseInt(e.target.value) || 0 })}
                      required
                      min="1"
                      className="input"
                      placeholder="Enter page count"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ISBN (optional)
                    </label>
                    <input
                      type="text"
                      value={newBook.isbn}
                      onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                      className="input"
                      placeholder="Enter ISBN"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cover Image URL (optional)
                    </label>
                    <input
                      type="url"
                      value={newBook.coverImage}
                      onChange={(e) => setNewBook({ ...newBook, coverImage: e.target.value })}
                      className="input"
                      placeholder="https://example.com/cover.jpg"
                    />
                  </div>
                  <button type="submit" className="btn-primary">
                    Add Book
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {suggestions.length > 0 ? (
          <>
            <div className="bg-primary-50 p-4 rounded-lg mb-6">
              <p className="text-gray-700">
                Vote for up to 3 books! The top {suggestions[0]?.batch?.batchSize || 3} books will be added to our reading queue.
              </p>
              {selectedSuggestions.length > 0 && (
                <p className="text-gray-700 mt-2">
                  Selected: {selectedSuggestions.length}/3
                </p>
              )}
            </div>

            <div className="space-y-4 mb-6">
              {suggestions.map((suggestion) => {
                const voted = hasVoted(suggestion.id);
                const selected = selectedSuggestions.includes(suggestion.id);

                return (
                  <div
                    key={suggestion.id}
                    className={`card cursor-pointer transition-all ${
                      selected ? 'ring-2 ring-primary-500' : ''
                    } ${voted ? 'bg-gray-50' : ''}`}
                    onClick={() => handleToggleSelection(suggestion.id)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {suggestion.book?.title}
                        </h3>
                        <p className="text-gray-600">by {suggestion.book?.author}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Suggested by {suggestion.suggestedBy?.name}
                        </p>
                        {suggestion.reason && (
                          <p className="text-gray-700 mt-2 text-sm italic">
                            "{suggestion.reason}"
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="badge-info mb-2">
                          {suggestion.voteCount} {suggestion.voteCount === 1 ? 'vote' : 'votes'}
                        </div>
                        {voted && <div className="badge-success">You voted</div>}
                        {selected && !voted && <div className="badge-warning">Selected</div>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedSuggestions.length > 0 && (
              <div className="flex justify-center">
                <button
                  onClick={handleSubmitVotes}
                  disabled={submitting}
                  className="btn-primary text-lg px-8"
                >
                  {submitting ? 'Submitting...' : `Submit ${selectedSuggestions.length} Vote${selectedSuggestions.length > 1 ? 's' : ''}`}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No active voting period at the moment</p>
            <p className="text-gray-600">Check back later or suggest a book for the next voting period!</p>
          </div>
        )}
      </div>
    </Layout>
  );
};
