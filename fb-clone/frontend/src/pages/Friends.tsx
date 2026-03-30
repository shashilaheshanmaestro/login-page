import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Friends = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('requests');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [suggestRes, reqRes, profileRes] = await Promise.all([
        api.get('/users/suggestions'),
        api.get('/users/friend-requests'),
        api.get(`/users/${user?._id}`),
      ]);
      setSuggestions(suggestRes.data);
      setFriendRequests(reqRes.data?.friendRequestsReceived || []);
      setFriends(profileRes.data?.friends || []);
    } catch {}
    setLoading(false);
  };

  const acceptRequest = async (id: string) => {
    try {
      await api.post(`/users/${id}/accept-friend`);
      setFriendRequests(friendRequests.filter((r: any) => r._id !== id));
      const meRes = await api.get('/auth/me');
      updateUser(meRes.data);
      fetchData();
    } catch {}
  };

  const declineRequest = async (id: string) => {
    try {
      await api.post(`/users/${id}/decline-friend`);
      setFriendRequests(friendRequests.filter((r: any) => r._id !== id));
    } catch {}
  };

  const sendRequest = async (id: string) => {
    try {
      await api.post(`/users/${id}/friend-request`);
      setSuggestions(suggestions.filter(s => s._id !== id));
      const meRes = await api.get('/auth/me');
      updateUser(meRes.data);
    } catch {}
  };

  const unfriend = async (id: string) => {
    try {
      await api.delete(`/users/${id}/unfriend`);
      setFriends(friends.filter((f: any) => (f._id || f) !== id));
      const meRes = await api.get('/auth/me');
      updateUser(meRes.data);
    } catch {}
  };

  const sidebar = (
    <div>
      <h2 style={{ fontSize: '24px', fontWeight: 700, padding: '8px', marginBottom: '8px' }}>Friends</h2>
      {[
        { icon: '🏠', label: 'Home', tab: 'requests' },
        { icon: '👥', label: 'Friend requests', tab: 'requests' },
        { icon: '👤', label: 'People you may know', tab: 'suggestions' },
        { icon: '🎂', label: 'Birthdays', tab: 'birthdays' },
        { icon: '🏙️', label: 'All friends', tab: 'friends' },
      ].map(item => (
        <button
          key={item.tab + item.label}
          onClick={() => setActiveTab(item.tab)}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
            padding: '8px', borderRadius: '8px', fontSize: '15px', fontWeight: 500,
            background: activeTab === item.tab ? '#e7f3ff' : 'transparent',
            color: activeTab === item.tab ? 'var(--fb-blue)' : 'var(--fb-text)',
          }}
          onMouseEnter={e => { if (activeTab !== item.tab) e.currentTarget.style.background = 'var(--fb-hover)'; }}
          onMouseLeave={e => { if (activeTab !== item.tab) e.currentTarget.style.background = 'transparent'; }}
        >
          <span style={{ fontSize: '22px' }}>{item.icon}</span> {item.label}
        </button>
      ))}
    </div>
  );

  return (
    <Layout leftSidebar={sidebar}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : (
          <>
            {/* Friend Requests */}
            {activeTab === 'requests' && (
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>
                  Friend Requests {friendRequests.length > 0 && `(${friendRequests.length})`}
                </h2>
                {friendRequests.length === 0 ? (
                  <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--fb-text-secondary)' }}>
                    No pending friend requests
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '12px' }}>
                    {friendRequests.map((req: any) => (
                      <div key={req._id} className="card" style={{ overflow: 'hidden' }}>
                        <Link to={`/profile/${req._id}`}>
                          <img
                            src={req.avatar || `https://i.pravatar.cc/150?img=${Math.random() * 70}`}
                            alt=""
                            style={{ width: '100%', height: '200px', objectFit: 'cover' }}
                          />
                        </Link>
                        <div style={{ padding: '12px' }}>
                          <Link to={`/profile/${req._id}`} style={{ fontWeight: 700, fontSize: '16px', textDecoration: 'none', color: 'inherit' }}>
                            {req.firstName} {req.lastName}
                          </Link>
                          <p style={{ fontSize: '13px', color: 'var(--fb-text-secondary)', marginBottom: '8px' }}>
                            {req.friends?.length || 0} mutual friends
                          </p>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="btn-primary" onClick={() => acceptRequest(req._id)} style={{ flex: 1, padding: '6px', fontSize: '14px' }}>
                              Confirm
                            </button>
                            <button className="btn-secondary" onClick={() => declineRequest(req._id)} style={{ flex: 1, padding: '6px', fontSize: '14px' }}>
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Suggestions below requests */}
                {suggestions.length > 0 && (
                  <div style={{ marginTop: '24px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>People you may know</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '12px' }}>
                      {suggestions.slice(0, 8).map((s: any) => (
                        <div key={s._id} className="card" style={{ overflow: 'hidden' }}>
                          <Link to={`/profile/${s._id}`}>
                            <img
                              src={s.avatar || 'https://i.pravatar.cc/150'}
                              alt=""
                              style={{ width: '100%', height: '200px', objectFit: 'cover' }}
                            />
                          </Link>
                          <div style={{ padding: '12px' }}>
                            <Link to={`/profile/${s._id}`} style={{ fontWeight: 700, fontSize: '16px', textDecoration: 'none', color: 'inherit' }}>
                              {s.firstName} {s.lastName}
                            </Link>
                            <p style={{ fontSize: '13px', color: 'var(--fb-text-secondary)', marginBottom: '8px' }}>
                              {s.friends?.length || 0} mutual friends
                            </p>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button className="btn-primary" onClick={() => sendRequest(s._id)} style={{ flex: 1, padding: '6px', fontSize: '14px' }}>
                                + Add friend
                              </button>
                              <button className="btn-secondary" onClick={() => setSuggestions(suggestions.filter(sg => sg._id !== s._id))} style={{ padding: '6px 12px', fontSize: '14px' }}>
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* All Friends */}
            {activeTab === 'friends' && (
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>
                  All Friends ({friends.length})
                </h2>
                {friends.length === 0 ? (
                  <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--fb-text-secondary)' }}>
                    No friends yet. Start adding people!
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '12px' }}>
                    {friends.map((friend: any, idx: number) => (
                      <div key={friend._id || idx} className="card" style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={friend.avatar || 'https://i.pravatar.cc/150'} alt="" className="avatar avatar-lg" />
                        <div style={{ flex: 1 }}>
                          <Link to={`/profile/${friend._id}`} style={{ fontWeight: 600, textDecoration: 'none', color: 'inherit' }}>
                            {friend.firstName} {friend.lastName}
                          </Link>
                          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                            <Link to={`/messages?user=${friend._id}`}>
                              <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '13px' }}>Message</button>
                            </Link>
                            <button onClick={() => unfriend(friend._id)} style={{ padding: '6px 12px', fontSize: '13px', background: 'var(--fb-gray)', borderRadius: '6px', fontWeight: 600 }}>
                              Unfriend
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default Friends;
