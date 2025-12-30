import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { api } from '../services/api';
import type { Meeting, RSVP, RSVPStatus } from '../types';

export const Meetings = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [myRSVPs, setMyRSVPs] = useState<RSVP[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [meetingsData, rsvpsData] = await Promise.all([
        api.getAllMeetings(),
        api.getMyRSVPs()
      ]);
      setMeetings(meetingsData);
      setMyRSVPs(rsvpsData);
    } catch (error) {
      console.error('Failed to load meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRSVP = async (meetingId: string, status: RSVPStatus) => {
    try {
      await api.updateRSVP(meetingId, status);
      await loadData();
    } catch (error) {
      console.error('Failed to update RSVP:', error);
    }
  };

  const getRSVPStatus = (meetingId: string): RSVPStatus | null => {
    const rsvp = myRSVPs.find((r) => r.meetingId === meetingId);
    return rsvp?.status || null;
  };

  const getStatusBadgeClass = (status: RSVPStatus) => {
    switch (status) {
      case 'ATTENDING':
        return 'badge-success';
      case 'NOT_ATTENDING':
        return 'badge-danger';
      case 'MAYBE':
        return 'badge-warning';
      default:
        return 'badge-info';
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  const upcomingMeetings = meetings.filter(m => new Date(m.date) > new Date());
  const pastMeetings = meetings.filter(m => new Date(m.date) <= new Date());

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-900">Meetings</h1>

        {/* Upcoming Meetings */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-4 text-gray-900">Upcoming Meetings</h2>
          {upcomingMeetings.length > 0 ? (
            <div className="space-y-6">
              {upcomingMeetings.map((meeting) => {
                const currentStatus = getRSVPStatus(meeting.id);
                return (
                  <div key={meeting.id} className="card">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">
                          {meeting.location}
                        </h3>
                        <p className="text-gray-600">
                          {new Date(meeting.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      {currentStatus && (
                        <span className={getStatusBadgeClass(currentStatus)}>
                          {currentStatus}
                        </span>
                      )}
                    </div>

                    {meeting.book && (
                      <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Reading:</p>
                        <p className="font-semibold text-gray-900">{meeting.book.title}</p>
                        <p className="text-sm text-gray-600">by {meeting.book.author}</p>
                      </div>
                    )}

                    {meeting.description && (
                      <p className="text-gray-700 mb-4">{meeting.description}</p>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRSVP(meeting.id, 'ATTENDING')}
                        className={`btn ${currentStatus === 'ATTENDING' ? 'btn-primary' : 'btn-secondary'}`}
                      >
                        Attending
                      </button>
                      <button
                        onClick={() => handleRSVP(meeting.id, 'MAYBE')}
                        className={`btn ${currentStatus === 'MAYBE' ? 'btn-primary' : 'btn-secondary'}`}
                      >
                        Maybe
                      </button>
                      <button
                        onClick={() => handleRSVP(meeting.id, 'NOT_ATTENDING')}
                        className={`btn ${currentStatus === 'NOT_ATTENDING' ? 'btn-danger' : 'btn-secondary'}`}
                      >
                        Can't Attend
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500">No upcoming meetings scheduled</p>
          )}
        </div>

        {/* Past Meetings */}
        {pastMeetings.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Past Meetings</h2>
            <div className="space-y-4">
              {pastMeetings.map((meeting) => (
                <div key={meeting.id} className="card bg-gray-50">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {meeting.location}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {new Date(meeting.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  {meeting.book && (
                    <p className="text-sm text-gray-700 mt-2">
                      Discussed: <span className="font-medium">{meeting.book.title}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
