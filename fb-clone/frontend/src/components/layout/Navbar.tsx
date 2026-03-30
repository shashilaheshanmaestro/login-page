import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const [notifsRes, countRes] = await Promise.all([
        api.get('/notifications?page=1'),
        api.get('/notifications/unread-count'),
      ]);
      setNotifications(notifsRes.data.slice(0, 10));
      setUnreadCount(countRes.data.count);
    } catch {}
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/watch', label: 'Watch', icon: '🎬' },
    { path: '/groups', label: 'Groups', icon: '👥' },
    { path: '/marketplace', label: 'Marketplace', icon: '🛒' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: '56px',
      background: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', zIndex: 1000,
      display: 'flex', alignItems: 'center', padding: '0 16px', gap: '8px',
    }}>
      {/* Logo + Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '0 0 auto', minWidth: '250px' }}>
        <Link to="/" style={{ color: 'var(--fb-blue)', fontSize: '36px', fontWeight: 700, letterSpacing: '-1px', lineHeight: 1 }}>
          f
        </Link>
        <form onSubmit={handleSearch} style={{ position: 'relative' }}>
          <div style={{
            display: 'flex', alignItems: 'center', background: 'var(--fb-gray)',
            borderRadius: '20px', padding: '0 12px', height: '40px', width: '240px',
          }}>
            <span style={{ marginRight: '8px', opacity: 0.6 }}>🔍</span>
            <input
              type="text"
              placeholder="Search Facebook"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', flex: 1, fontSize: '15px' }}
            />
          </div>
        </form>
      </div>

      {/* Center Nav Links */}
      <div style={{ display: 'flex', flex: 1, justifyContent: 'center', gap: '4px' }}>
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '100px', height: '48px', borderRadius: '8px',
              color: isActive(item.path) ? 'var(--fb-blue)' : 'var(--fb-text-secondary)',
              borderBottom: isActive(item.path) ? '3px solid var(--fb-blue)' : '3px solid transparent',
              fontSize: '20px', transition: 'background 0.2s',
              textDecoration: 'none',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            title={item.label}
          >
            {item.icon}
          </Link>
        ))}
      </div>

      {/* Right - Icons */}
      <div ref={menuRef} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '0 0 auto', position: 'relative' }}>
        <Link to={`/profile/${user?._id}`} style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: 'var(--fb-gray)', borderRadius: '20px',
          padding: '4px 12px 4px 4px', fontWeight: 600, fontSize: '14px',
        }}>
          <img src={user?.avatar} alt="" className="avatar avatar-sm" />
          <span>{user?.firstName}</span>
        </Link>

        <Link to="/messages" style={{
          width: '40px', height: '40px', borderRadius: '50%',
          background: 'var(--fb-gray)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '18px',
        }}>
          💬
        </Link>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => { setShowNotifications(!showNotifications); setShowUserMenu(false); }}
            style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: 'var(--fb-gray)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '18px', position: 'relative',
            }}
          >
            🔔
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: '-2px', right: '-2px',
                background: 'red', color: 'white', borderRadius: '50%',
                width: '18px', height: '18px', fontSize: '11px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700,
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="card" style={{
              position: 'absolute', right: 0, top: '48px', width: '360px',
              maxHeight: '500px', overflow: 'auto', zIndex: 100,
            }}>
              <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '20px' }}>Notifications</h3>
                <button onClick={() => { api.post('/notifications/mark-all-read'); setUnreadCount(0); }} style={{ color: 'var(--fb-blue)', fontSize: '14px', fontWeight: 600 }}>
                  Mark all as read
                </button>
              </div>
              {notifications.length === 0 ? (
                <p style={{ padding: '16px', color: 'var(--fb-text-secondary)', textAlign: 'center' }}>No notifications</p>
              ) : (
                notifications.map(n => (
                  <div key={n._id} style={{
                    display: 'flex', gap: '12px', padding: '8px 16px',
                    background: n.isRead ? 'white' : '#e7f3ff',
                    cursor: 'pointer', alignItems: 'center',
                  }}
                    onClick={() => { api.post(`/notifications/${n._id}/read`); }}
                  >
                    <img src={n.sender?.avatar} alt="" className="avatar avatar-md" />
                    <div>
                      <p style={{ fontSize: '14px' }}>
                        <strong>{n.sender?.firstName} {n.sender?.lastName}</strong> {n.message}
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--fb-text-secondary)' }}>
                        {new Date(n.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* User Menu */}
        <button
          onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }}
          style={{
            width: '40px', height: '40px', borderRadius: '50%',
            background: 'var(--fb-gray)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '18px',
          }}
        >
          ☰
        </button>

        {showUserMenu && (
          <div className="card" style={{
            position: 'absolute', right: 0, top: '48px', width: '320px', zIndex: 100,
          }}>
            <div style={{ padding: '8px' }}>
              <Link to={`/profile/${user?._id}`} onClick={() => setShowUserMenu(false)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '8px', borderRadius: '8px',
                  textDecoration: 'none', color: 'inherit',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <img src={user?.avatar} alt="" className="avatar avatar-lg" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '16px' }}>{user?.firstName} {user?.lastName}</div>
                  <div style={{ fontSize: '14px', color: 'var(--fb-text-secondary)' }}>See your profile</div>
                </div>
              </Link>
              <hr style={{ borderColor: 'var(--fb-border)', margin: '8px 0' }} />
              <button
                onClick={() => { logout(); navigate('/login'); }}
                style={{
                  width: '100%', textAlign: 'left', padding: '12px',
                  borderRadius: '8px', fontSize: '15px', fontWeight: 600,
                  display: 'flex', alignItems: 'center', gap: '12px',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <span style={{ fontSize: '20px' }}>🚪</span> Log Out
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
