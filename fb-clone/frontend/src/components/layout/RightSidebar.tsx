import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const RightSidebar = () => {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);

  useEffect(() => {
    fetchSuggestions();
    fetchFriendRequests();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const res = await api.get('/users/suggestions');
      setSuggestions(res.data.slice(0, 5));
    } catch {}
  };

  const fetchFriendRequests = async () => {
    try {
      const res = await api.get('/users/friend-requests');
      setFriendRequests(res.data?.friendRequestsReceived?.slice(0, 3) || []);
    } catch {}
  };

  const sendRequest = async (id: string) => {
    try {
      await api.post(`/users/${id}/friend-request`);
      setSuggestions(suggestions.filter(s => s._id !== id));
    } catch {}
  };

  const acceptRequest = async (id: string) => {
    try {
      await api.post(`/users/${id}/accept-friend`);
      setFriendRequests(friendRequests.filter(r => r._id !== id));
    } catch {}
  };

  const declineRequest = async (id: string) => {
    try {
      await api.post(`/users/${id}/decline-friend`);
      setFriendRequests(friendRequests.filter(r => r._id !== id));
    } catch {}
  };

  // Mock online friends - just show some of friends list
  const onlineFriends = (user?.friends || []).slice(0, 8);

  return (
    <div style={{ paddingTop: '8px' }}>
      {/* Friend Requests */}
      {friendRequests.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 700 }}>Friend requests</h3>
            <Link to="/friends" style={{ color: 'var(--fb-blue)', fontSize: '14px', fontWeight: 600 }}>See all</Link>
          </div>
          {friendRequests.map((req: any) => (
            <div key={req._id} style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                <img src={req.avatar} alt="" className="avatar avatar-lg" />
                <div>
                  <Link to={`/profile/${req._id}`} style={{ fontWeight: 600, fontSize: '14px' }}>
                    {req.firstName} {req.lastName}
                  </Link>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn-primary" onClick={() => acceptRequest(req._id)} style={{ flex: 1, padding: '6px', fontSize: '14px' }}>
                  Confirm
                </button>
                <button className="btn-secondary" onClick={() => declineRequest(req._id)} style={{ flex: 1, padding: '6px', fontSize: '14px' }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* People you may know */}
      {suggestions.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 700 }}>People you may know</h3>
            <Link to="/friends" style={{ color: 'var(--fb-blue)', fontSize: '14px', fontWeight: 600 }}>See all</Link>
          </div>
          {suggestions.map((s: any) => (
            <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Link to={`/profile/${s._id}`}>
                <img src={s.avatar} alt="" className="avatar avatar-md" />
              </Link>
              <div style={{ flex: 1 }}>
                <Link to={`/profile/${s._id}`} style={{ fontWeight: 600, fontSize: '13px' }}>
                  {s.firstName} {s.lastName}
                </Link>
              </div>
              <button
                onClick={() => sendRequest(s._id)}
                style={{
                  background: '#e7f3ff', color: 'var(--fb-blue)', border: 'none',
                  borderRadius: '6px', padding: '6px 10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                }}
              >
                + Add
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Contacts / Online Friends */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: 700 }}>Contacts</h3>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button style={{ padding: '4px', borderRadius: '50%', fontSize: '16px' }}>🔍</button>
            <button style={{ padding: '4px', borderRadius: '50%', fontSize: '16px' }}>⋯</button>
          </div>
        </div>
        {onlineFriends.length === 0 ? (
          <p style={{ color: 'var(--fb-text-secondary)', fontSize: '14px' }}>Add friends to chat</p>
        ) : (
          onlineFriends.map((friend: any) => (
            <Link
              key={friend._id || Math.random()}
              to={`/messages?user=${friend._id}`}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '6px 8px', borderRadius: '8px', textDecoration: 'none', color: 'inherit',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <div style={{ position: 'relative' }}>
                <img src={friend.avatar || `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`} alt="" className="avatar avatar-md" />
                <div style={{
                  position: 'absolute', bottom: '0', right: '0',
                  width: '12px', height: '12px', background: 'var(--fb-green)',
                  borderRadius: '50%', border: '2px solid white',
                }} />
              </div>
              <span style={{ fontSize: '15px', fontWeight: 500 }}>
                {friend.firstName} {friend.lastName}
              </span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default RightSidebar;
