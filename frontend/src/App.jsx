import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import HallsPage from './pages/HallsPage';
import HallDetailsPage from './pages/HallDetailsPage';
import ContactFormPage from './pages/ContactFormPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import EditHallPage from './pages/EditHallPage';
import AdminDashboard from './pages/AdminDashboard';
import RequestsPage from './pages/RequestsPage';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/halls', label: 'Explore Venues' },
  { to: '/list-your-hall', label: 'List Your Venue' },
  { to: '/contact', label: 'Contact Us' }
];

export default function App() {
  const { user, logout } = useAuth();
  const userRole = String(user?.role || '').toLowerCase();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef(null);
  const drawerRef = useRef(null);

  const closeMenu = () => setMenuOpen(false);
  const navClass = ({ isActive }) =>
    isActive ? 'nav-link active' : 'nav-link';

  useEffect(() => {
    if (!menuOpen) {
      document.body.style.overflow = '';
      return undefined;
    }

    const onPointerDown = (event) => {
      const target = event.target;
      if (drawerRef.current?.contains(target)) return;
      if (toggleRef.current?.contains(target)) return;
      setMenuOpen(false);
    };

    const onEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onEscape);

    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onEscape);
    };
  }, [menuOpen]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link className="brand" to="/" onClick={closeMenu}>
            Function Hall Finder
          </Link>

          <nav className="desktop-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                className={navClass}
                to={item.to}
                end={item.end}
                onClick={closeMenu}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="topbar-actions">
            {!user && (
              <Link className="signin-btn" to="/login" onClick={closeMenu}>
                Sign In
              </Link>
            )}
            {userRole === 'owner' && (
              <Link
                className="signin-btn subtle-btn"
                to="/dashboard"
                onClick={closeMenu}
              >
                Dashboard
              </Link>
            )}
            {userRole === 'admin' && (
              <Link className="signin-btn subtle-btn" to="/admin" onClick={closeMenu}>
                Admin
              </Link>
            )}
            {user && (
              <button
                className="signin-btn subtle-btn"
                onClick={() => {
                  closeMenu();
                  logout();
                }}
                type="button"
              >
                Logout
              </button>
            )}

            <button
              ref={toggleRef}
              type="button"
              className={`menu-toggle ${menuOpen ? 'open' : ''}`}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`menu-overlay ${menuOpen ? 'open' : ''}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeMenu();
          }
        }}
      >
        <aside ref={drawerRef} className="mobile-drawer" aria-hidden={!menuOpen}>
          <div className="drawer-top">
            <button className="drawer-close" type="button" onClick={closeMenu}>
              X
            </button>
          </div>

          <nav className="mobile-drawer-nav">
            {navItems.map((item) => (
              <NavLink
                key={`mobile-${item.to}`}
                className={({ isActive }) =>
                  isActive ? 'drawer-link active' : 'drawer-link'
                }
                to={item.to}
                end={item.end}
                onClick={closeMenu}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="drawer-bottom">
            {!user && (
              <Link className="drawer-signin" to="/login" onClick={closeMenu}>
                Sign In
              </Link>
            )}
            {userRole === 'owner' && (
              <Link className="drawer-signin" to="/dashboard" onClick={closeMenu}>
                Dashboard
              </Link>
            )}
            {userRole === 'admin' && (
              <Link className="drawer-signin" to="/admin" onClick={closeMenu}>
                Admin
              </Link>
            )}
            {user && (
              <button
                className="drawer-signin drawer-logout"
                onClick={() => {
                  closeMenu();
                  logout();
                }}
                type="button"
              >
                Logout
              </button>
            )}
          </div>
        </aside>
      </div>

      <main className="page-wrap">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/halls" element={<HallsPage />} />
          <Route path="/halls/:id" element={<HallDetailsPage />} />
          <Route path="/list-your-hall" element={<ContactFormPage />} />
          <Route path="/contact" element={<ContactFormPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={['owner']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/edit-hall"
            element={
              <ProtectedRoute roles={['owner']}>
                <EditHallPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/requests"
            element={
              <ProtectedRoute roles={['admin']}>
                <RequestsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
    </div>
  );
}
