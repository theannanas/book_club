import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { api } from '../services/api';
import type { Meeting, VotingBatch } from '../types';

export const Home = () => {
  const [upcomingMeetings, setUpcomingMeetings] = useState<Meeting[]>([]);
  const [activeBatch, setActiveBatch] = useState<VotingBatch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [meetings, batch] = await Promise.all([
        api.getAllMeetings(true),
        api.getActiveVotingBatch().catch(() => null)
      ]);
      setUpcomingMeetings(meetings.slice(0, 3));
      setActiveBatch(batch);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-900">
          Welcome to Book Club!
        </h1>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Upcoming Meetings */}
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Upcoming Meetings</h2>
              <Link to="/meetings" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                View All
              </Link>
            </div>
            {upcomingMeetings.length > 0 ? (
              <div className="space-y-4">
                {upcomingMeetings.map((meeting) => (
                  <div key={meeting.id} className="border-l-4 border-primary-500 pl-4 py-2">
                    <p className="font-semibold text-gray-900">{meeting.location}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(meeting.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit'
                      })}
                    </p>
                    {meeting.book && (
                      <p className="text-sm text-gray-700 mt-1">
                        Discussing: <span className="font-medium">{meeting.book.title}</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No upcoming meetings scheduled</p>
            )}
          </div>

          {/* Active Voting */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Book Voting</h2>
            {activeBatch ? (
              <div>
                <p className="text-gray-700 mb-4">
                  Active voting period ends on{' '}
                  <span className="font-semibold">
                    {new Date(activeBatch.endDate).toLocaleDateString()}
                  </span>
                </p>
                <p className="text-gray-600 mb-6">
                  Cast your vote for the next {activeBatch.batchSize} books we'll read!
                </p>
                <Link to="/voting" className="btn-primary">
                  Vote Now
                </Link>
              </div>
            ) : (
              <div>
                <p className="text-gray-500 mb-4">No active voting period</p>
                <Link to="/voting" className="btn-secondary">
                  View Past Votes
                </Link>
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Quick Links</h2>
            <div className="space-y-3">
              <Link to="/books" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <p className="font-semibold text-gray-900">Browse Books</p>
                <p className="text-sm text-gray-600">View all books and ratings</p>
              </Link>
              <Link to="/ratings" className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <p className="font-semibold text-gray-900">My Ratings</p>
                <p className="text-sm text-gray-600">Rate books you've read</p>
              </Link>
            </div>
          </div>

          {/* About */}
          <div className="card bg-gradient-to-br from-primary-50 to-primary-100">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">About Our Club</h2>
            <p className="text-gray-700 mb-3">
              Join us for monthly discussions of great literature! We meet on the first Tuesday of every month.
            </p>
            <p className="text-gray-700">
              Suggest books, vote for your favorites, and share your thoughts with fellow book lovers.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};
