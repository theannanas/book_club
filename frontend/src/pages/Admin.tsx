import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { api } from '../services/api';
import type { User, Book, Meeting, VotingBatch } from '../types';

export const Admin = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'books' | 'meetings' | 'batches'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [batches, setBatches] = useState<VotingBatch[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showBookForm, setShowBookForm] = useState(false);
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [showBatchForm, setShowBatchForm] = useState(false);

  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    pageCount: 0,
    coverImage: ''
  });

  const [meetingForm, setMeetingForm] = useState({
    date: '',
    location: '',
    description: '',
    bookId: ''
  });

  const [batchForm, setBatchForm] = useState({
    startDate: '',
    endDate: '',
    batchSize: 3
  });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'users':
          const usersData = await api.getAllUsers();
          setUsers(usersData);
          break;
        case 'books':
          const booksData = await api.getAllBooks();
          setBooks(booksData);
          break;
        case 'meetings':
          const meetingsData = await api.getAllMeetings();
          setMeetings(meetingsData);
          break;
        case 'batches':
          const batchesData = await api.getAllVotingBatches();
          setBatches(batchesData);
          break;
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createBook(bookForm);
      setBookForm({ title: '', author: '', isbn: '', pageCount: 0, coverImage: '' });
      setShowBookForm(false);
      loadData();
    } catch (error) {
      console.error('Failed to create book:', error);
    }
  };

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createMeeting({
        ...meetingForm,
        date: new Date(meetingForm.date).toISOString()
      });
      setMeetingForm({ date: '', location: '', description: '', bookId: '' });
      setShowMeetingForm(false);
      loadData();
    } catch (error) {
      console.error('Failed to create meeting:', error);
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createVotingBatch({
        startDate: new Date(batchForm.startDate).toISOString(),
        endDate: new Date(batchForm.endDate).toISOString(),
        batchSize: batchForm.batchSize,
        isActive: true
      });
      setBatchForm({ startDate: '', endDate: '', batchSize: 3 });
      setShowBatchForm(false);
      loadData();
    } catch (error) {
      console.error('Failed to create batch:', error);
    }
  };

  const handleCloseBatch = async (id: string) => {
    if (!confirm('Close this voting batch and add winners to reading queue?')) return;
    try {
      await api.closeVotingBatch(id);
      loadData();
    } catch (error) {
      console.error('Failed to close batch:', error);
    }
  };

  const handleToggleAdmin = async (userId: string, currentStatus: boolean) => {
    try {
      await api.updateUser(userId, { isAdmin: !currentStatus });
      loadData();
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  };

  const handleDeleteBook = async (id: string) => {
    if (!confirm('Are you sure you want to delete this book?')) return;
    try {
      await api.deleteBook(id);
      loadData();
    } catch (error) {
      console.error('Failed to delete book:', error);
    }
  };

  const handleDeleteMeeting = async (id: string) => {
    if (!confirm('Are you sure you want to delete this meeting?')) return;
    try {
      await api.deleteMeeting(id);
      loadData();
    } catch (error) {
      console.error('Failed to delete meeting:', error);
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-900">Admin Panel</h1>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8 border-b">
          {(['users', 'books', 'meetings', 'batches'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium capitalize ${
                activeTab === tab
                  ? 'border-b-2 border-primary-600 text-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {/* Users Tab */}
            {activeTab === 'users' && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Manage Users</h2>
                <div className="space-y-3">
                  {users.map((user) => (
                    <div key={user.id} className="card flex justify-between items-center">
                      <div>
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        {user.isAdmin && <span className="badge-info">Admin</span>}
                        <button
                          onClick={() => handleToggleAdmin(user.id, user.isAdmin)}
                          className={user.isAdmin ? 'btn-danger text-sm' : 'btn-primary text-sm'}
                        >
                          {user.isAdmin ? 'Remove Admin' : 'Make Admin'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Books Tab */}
            {activeTab === 'books' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Manage Books</h2>
                  <button
                    onClick={() => setShowBookForm(!showBookForm)}
                    className="btn-primary"
                  >
                    {showBookForm ? 'Cancel' : 'Add Book'}
                  </button>
                </div>

                {showBookForm && (
                  <div className="card mb-6">
                    <form onSubmit={handleCreateBook} className="space-y-4">
                      <input
                        type="text"
                        placeholder="Title"
                        value={bookForm.title}
                        onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                        required
                        className="input"
                      />
                      <input
                        type="text"
                        placeholder="Author"
                        value={bookForm.author}
                        onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                        required
                        className="input"
                      />
                      <input
                        type="text"
                        placeholder="ISBN (optional)"
                        value={bookForm.isbn}
                        onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                        className="input"
                      />
                      <input
                        type="number"
                        placeholder="Page Count"
                        value={bookForm.pageCount || ''}
                        onChange={(e) => setBookForm({ ...bookForm, pageCount: parseInt(e.target.value) || 0 })}
                        required
                        className="input"
                      />
                      <input
                        type="url"
                        placeholder="Cover Image URL (optional)"
                        value={bookForm.coverImage}
                        onChange={(e) => setBookForm({ ...bookForm, coverImage: e.target.value })}
                        className="input"
                      />
                      <button type="submit" className="btn-primary">Create Book</button>
                    </form>
                  </div>
                )}

                <div className="space-y-3">
                  {books.map((book) => (
                    <div key={book.id} className="card flex justify-between items-center">
                      <div>
                        <p className="font-semibold">{book.title}</p>
                        <p className="text-sm text-gray-600">by {book.author} • {book.pageCount} pages</p>
                      </div>
                      <button
                        onClick={() => handleDeleteBook(book.id)}
                        className="btn-danger text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Meetings Tab */}
            {activeTab === 'meetings' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Manage Meetings</h2>
                  <button
                    onClick={() => setShowMeetingForm(!showMeetingForm)}
                    className="btn-primary"
                  >
                    {showMeetingForm ? 'Cancel' : 'Create Meeting'}
                  </button>
                </div>

                {showMeetingForm && (
                  <div className="card mb-6">
                    <form onSubmit={handleCreateMeeting} className="space-y-4">
                      <input
                        type="datetime-local"
                        value={meetingForm.date}
                        onChange={(e) => setMeetingForm({ ...meetingForm, date: e.target.value })}
                        required
                        className="input"
                      />
                      <input
                        type="text"
                        placeholder="Location"
                        value={meetingForm.location}
                        onChange={(e) => setMeetingForm({ ...meetingForm, location: e.target.value })}
                        required
                        className="input"
                      />
                      <textarea
                        placeholder="Description (optional)"
                        value={meetingForm.description}
                        onChange={(e) => setMeetingForm({ ...meetingForm, description: e.target.value })}
                        className="input"
                      />
                      <select
                        value={meetingForm.bookId}
                        onChange={(e) => setMeetingForm({ ...meetingForm, bookId: e.target.value })}
                        className="input"
                      >
                        <option value="">No book (optional)</option>
                        {books.map((book) => (
                          <option key={book.id} value={book.id}>{book.title}</option>
                        ))}
                      </select>
                      <button type="submit" className="btn-primary">Create Meeting</button>
                    </form>
                  </div>
                )}

                <div className="space-y-3">
                  {meetings.map((meeting) => (
                    <div key={meeting.id} className="card flex justify-between items-center">
                      <div>
                        <p className="font-semibold">{meeting.location}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(meeting.date).toLocaleString()}
                        </p>
                        {meeting.book && (
                          <p className="text-sm text-gray-700">Book: {meeting.book.title}</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteMeeting(meeting.id)}
                        className="btn-danger text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Voting Batches Tab */}
            {activeTab === 'batches' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Manage Voting Batches</h2>
                  <button
                    onClick={() => setShowBatchForm(!showBatchForm)}
                    className="btn-primary"
                  >
                    {showBatchForm ? 'Cancel' : 'Create Batch'}
                  </button>
                </div>

                {showBatchForm && (
                  <div className="card mb-6">
                    <form onSubmit={handleCreateBatch} className="space-y-4">
                      <input
                        type="date"
                        value={batchForm.startDate}
                        onChange={(e) => setBatchForm({ ...batchForm, startDate: e.target.value })}
                        required
                        className="input"
                      />
                      <input
                        type="date"
                        value={batchForm.endDate}
                        onChange={(e) => setBatchForm({ ...batchForm, endDate: e.target.value })}
                        required
                        className="input"
                      />
                      <input
                        type="number"
                        placeholder="Batch Size (number of winners)"
                        value={batchForm.batchSize}
                        onChange={(e) => setBatchForm({ ...batchForm, batchSize: parseInt(e.target.value) })}
                        required
                        min="1"
                        max="10"
                        className="input"
                      />
                      <button type="submit" className="btn-primary">Create Batch</button>
                    </form>
                  </div>
                )}

                <div className="space-y-3">
                  {batches.map((batch) => (
                    <div key={batch.id} className="card flex justify-between items-center">
                      <div>
                        <p className="font-semibold">
                          {new Date(batch.startDate).toLocaleDateString()} - {new Date(batch.endDate).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-gray-600">
                          Batch size: {batch.batchSize}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {batch.isActive ? (
                          <>
                            <span className="badge-success">Active</span>
                            <button
                              onClick={() => handleCloseBatch(batch.id)}
                              className="btn-primary text-sm"
                            >
                              Close Batch
                            </button>
                          </>
                        ) : (
                          <span className="badge-info">Closed</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};
