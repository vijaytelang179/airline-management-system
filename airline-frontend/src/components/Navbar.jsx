import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plane, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <Link to="/" className="navbar-brand">
        <Plane size={22} />
        Airline Management
      </Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>
        {user && <Link to="/my-bookings">My Bookings</Link>}
        {user?.role === 'ADMIN' && <Link to="/admin">Admin Dashboard</Link>}

        {user ? (
          <>
            <span className="navbar-user">Hi, {user.fullName}</span>
            <button onClick={handleLogout} className="navbar-logout">
              <LogOut size={14} /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}