import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold text-primary-600">
            Book Club
          </Link>

          <div className="flex items-center space-x-6">
            <Link to="/meetings" className="text-gray-700 hover:text-primary-600">
              Meetings
            </Link>
            <Link to="/voting" className="text-gray-700 hover:text-primary-600">
              Voting
            </Link>
            <Link to="/books" className="text-gray-700 hover:text-primary-600">
              Books
            </Link>
            <Link to="/ratings" className="text-gray-700 hover:text-primary-600">
              Ratings
            </Link>
            {isAdmin && (
              <Link to="/admin" className="text-gray-700 hover:text-primary-600">
                Admin
              </Link>
            )}
            <div className="flex items-center space-x-4 border-l pl-6">
              <span className="text-sm text-gray-600">
                {user?.name}
                {isAdmin && <span className="ml-2 badge-info">Admin</span>}
              </span>
              <button onClick={handleLogout} className="btn-secondary text-sm">
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};
