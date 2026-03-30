import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LeftSidebar = () => {
  const { user } = useAuth();

  const navItems = [
    { icon: '👥', label: 'Friends', path: '/friends' },
    { icon: '🗂️', label: 'Memories', path: '/memories' },
    { icon: '🔖', label: 'Saved', path: '/saved' },
    { icon: '👥', label: 'Groups', path: '/groups' },
    { icon: '📹', label: 'Video', path: '/watch' },
    { icon: '🛒', label: 'Marketplace', path: '/marketplace' },
    { icon: '🎮', label: 'Gaming', path: '/gaming' },
    { icon: '📺', label: 'Watch', path: '/watch' },
  ];

  return (
    <div style={{ paddingTop: '8px' }}>
      <Link to={`/profile/${user?._id}`}
        style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: '8px', borderRadius: '8px', fontWeight: 600, fontSize: '15px',
          textDecoration: 'none', color: 'inherit',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >
        <img src={user?.avatar} alt="" className="avatar avatar-md" />
        {user?.firstName} {user?.lastName}
      </Link>

      {navItems.map(item => (
        <Link
          key={item.path + item.label}
          to={item.path}
          style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '8px', borderRadius: '8px', fontSize: '15px',
            textDecoration: 'none', color: 'inherit',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <span style={{ fontSize: '24px' }}>{item.icon}</span>
          {item.label}
        </Link>
      ))}
    </div>
  );
};

export default LeftSidebar;
