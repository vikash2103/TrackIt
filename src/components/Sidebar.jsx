import { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import styles from './Sidebar.module.css';

const NAV_LINKS = [
  { to: '/dashboard',    label: 'Dashboard',    icon: '🏠' },
  { to: '/transactions', label: 'Transactions', icon: '↕' },
  { to: '/add-expense',  label: 'Add Expense',  icon: '💳' },
  { to: '/reports',      label: 'Reports',      icon: '📊' },
  { to: '/budget',       label: 'Budget',       icon: '🎯' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'U';

  const [notifications, setNotifications] = useState([]);
  const [bellOpen, setBellOpen]           = useState(false);
  const [dropdownPos, setDropdownPos]     = useState({ top: 0, left: 0 });
  const bellRef = useRef(null);

  // ── Fetch notifications once user is available ──────────────
  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(Array.isArray(data) ? data : (data.notifications ?? []));
    } catch (err) {
      console.warn('[Sidebar] Notifications fetch failed:', err.message);
    }
  };

  useEffect(() => {
    if (user) fetchNotifications();
  }, [user]);

  // ── Close dropdown when clicking outside ────────────────────
  useEffect(() => {
    if (!bellOpen) return;
    function onOutside(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    }
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [bellOpen]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Calculate fixed position so dropdown escapes sidebar's overflow-y
  const toggleBell = () => {
    if (!bellOpen && bellRef.current) {
      const rect = bellRef.current.getBoundingClientRect();
      setDropdownPos({ top: rect.bottom + 8, left: rect.left });
    }
    setBellOpen(prev => !prev);
  };

  const markAllRead = async () => {
    try {
      await api.post('/notifications/mark-all-read');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.warn('[Sidebar] Mark all read failed:', err.message);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoRow}>
        <span className={styles.logoStar}>🌟</span>
        <span className={styles.logoText}>TrackIt</span>

        {/* ── Notification Bell ── */}
        <div className={styles.bellWrap} ref={bellRef}>
          <button
            type="button"
            className={styles.bellBtn}
            onClick={toggleBell}
            aria-label="Notifications"
          >
            🔔
            {unreadCount > 0 && (
              <span className={styles.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>

          {bellOpen && (
            <div
              className={styles.dropdown}
              style={{ top: dropdownPos.top, left: dropdownPos.left }}
            >
              <div className={styles.dropdownHeader}>
                <span className={styles.dropdownTitle}>Notifications</span>
                {notifications.length > 0 && (
                  <button type="button" className={styles.markAllBtn} onClick={markAllRead}>
                    Mark all read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className={styles.empty}>No notifications yet</p>
              ) : (
                <ul className={styles.notifList}>
                  {notifications.map((n, i) => (
                    <li
                      key={n._id || i}
                      className={`${styles.notifItem} ${!n.isRead ? styles.unread : ''}`}
                    >
                      <p className={styles.notifMsg}>{n.message}</p>
                      <span className={styles.notifDate}>{formatDate(n.sentAt || n.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        {/* ── /Notification Bell ── */}
      </div>

      <div className={styles.userSection}>
        <div className={styles.avatar}>{initials}</div>
        <p className={styles.userName}>{user?.name || 'User'}</p>
        <p style={{ fontSize: 11, color: '#a0a0c0', margin: '2px 0 0', textAlign: 'center' }}>{user?.email}</p>
      </div>

      <nav className={styles.nav}>
        {NAV_LINKS.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
          >
            <span className={styles.navIcon}>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <button className={styles.signOut} onClick={logout}>
        <span>🚪</span>
        Sign Out
      </button>
    </aside>
  );
}
