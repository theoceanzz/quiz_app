import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { HiOutlineAcademicCap, HiOutlineMoon, HiOutlineSun, HiOutlineLogout, HiOutlineMenu, HiOutlineX } from 'react-icons/hi';
import { useState } from 'react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={isAdmin ? '/admin' : '/dashboard'} className="navbar-brand">
          <HiOutlineAcademicCap className="brand-icon" />
          <span>QuizMaster</span>
        </Link>

        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <HiOutlineX /> : <HiOutlineMenu />}
        </button>

        <div className={`navbar-links ${menuOpen ? 'active' : ''}`}>
          {user && (
            <>
              {isAdmin ? (
                <>
                  <NavLink to="/admin" end onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
                  <NavLink to="/admin/quizzes" onClick={() => setMenuOpen(false)}>Manage Quizzes</NavLink>
                  <NavLink to="/admin/create-quiz" onClick={() => setMenuOpen(false)}>Create Quiz</NavLink>
                  <NavLink to="/leaderboard" onClick={() => setMenuOpen(false)}>Leaderboard</NavLink>
                </>
              ) : (
                <>
                  <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
                  <NavLink to="/quizzes" onClick={() => setMenuOpen(false)}>Quizzes</NavLink>
                  <NavLink to="/history" onClick={() => setMenuOpen(false)}>History</NavLink>
                  <NavLink to="/leaderboard" onClick={() => setMenuOpen(false)}>Leaderboard</NavLink>
                </>
              )}
            </>
          )}
        </div>

        <div className="navbar-actions">
          <button className="theme-toggle" onClick={toggleDarkMode} title="Toggle dark mode">
            {darkMode ? <HiOutlineSun /> : <HiOutlineMoon />}
          </button>
          {user && (
            <div className="user-menu">
              <span className="user-name">{user.name}</span>
              <span className={`user-role ${user.role}`}>{user.role}</span>
              <button className="logout-btn" onClick={handleLogout} title="Logout">
                <HiOutlineLogout />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
