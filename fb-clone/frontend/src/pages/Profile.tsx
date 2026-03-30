import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/layout/Layout';
import PostCard from '../components/feed/PostCard';
import CreatePost from '../components/feed/CreatePost';
import api from '../utils/api';

const Profile = () => {
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser, updateUser } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState({ bio: '', location: '', work: '', education: '', website: '' });

  const isOwnProfile = userId === currentUser?._id;
  const isFriend = profile?.friends?.some((f: any) => (f._id || f) === currentUser?._id);
  const hasRequestSent = currentUser?.friendRequestsSent?.some((id: any) => (id._id || id) === userId);
  const hasRequestReceived = currentUser?.friendRequestsReceived?.some((id: any) => (id._id || id) === userId);
  const isFollowing = currentUser?.following?.some((id: any) => (id._id || id) === userId);

  useEffect(() => {
    if (userId) {
      fetchProfile();
      fetchPosts();
    }
  }, [userId]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/users/${userId}`);
      setProfile(res.data);
      if (isOwnProfile) {
        setEditData({
          bio: res.data.bio || '',
          location: res.data.location || '',
          work: res.data.work || '',
          education: res.data.education || '',
          website: res.data.website || '',
        });
      }
    } catch {}
    setLoading(false);
  };

  const fetchPosts = async () => {
    try {
      const res = await api.get(`/posts/user/${userId}`);
      setPosts(res.data);
    } catch {}
  };

  const handleFriendAction = async () => {
    if (isFriend) {
      await api.delete(`/users/${userId}/unfriend`);
    } else if (hasRequestSent) {
      // withdraw request - not implemented, just show message
      return;
    } else if (hasRequestReceived) {
      await api.post(`/users/${userId}/accept-friend`);
    } else {
      await api.post(`/users/${userId}/friend-request`);
    }
    fetchProfile();
    const meRes = await api.get('/auth/me');
    updateUser(meRes.data);
  };

  const handleFollow = async () => {
    if (isFollowing) {
      await api.delete(`/users/${userId}/unfollow`);
    } else {
      await api.post(`/users/${userId}/follow`);
    }
    const meRes = await api.get('/auth/me');
    updateUser(meRes.data);
  };

  const saveProfile = async () => {
    try {
      await api.put('/users/profile', editData);
      setProfile({ ...profile, ...editData });
      updateUser(editData);
      setShowEditModal(false);
    } catch {}
  };

  if (loading) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', paddingTop: '40px' }}>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      </Layout>
    );
  }

  if (!profile) return <Layout><p>User not found</p></Layout>;

  const getFriendButtonLabel = () => {
    if (isFriend) return '✓ Friends';
    if (hasRequestSent) return '⏳ Request Sent';
    if (hasRequestReceived) return '✓ Accept Request';
    return '+ Add Friend';
  };

  return (
    <Layout>
      <div style={{ maxWidth: '940px', margin: '0 auto' }}>
        {/* Cover Photo */}
        <div className="card" style={{ overflow: 'hidden', marginBottom: '0', borderRadius: '8px 8px 0 0' }}>
          <div style={{ height: '350px', position: 'relative', background: '#b9c3cf' }}>
            <img
              src={profile.coverPhoto || 'https://picsum.photos/seed/cover/1200/350'}
              alt="cover"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div style={{ padding: '0 24px 16px', position: 'relative' }}>
            {/* Avatar */}
            <div style={{ position: 'absolute', top: '-60px', left: '24px' }}>
              <img
                src={profile.avatar || 'https://i.pravatar.cc/150'}
                alt=""
                style={{
                  width: '168px', height: '168px', borderRadius: '50%',
                  border: '4px solid white', objectFit: 'cover',
                }}
              />
            </div>
            <div style={{ paddingTop: '96px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h1 style={{ fontSize: '32px', fontWeight: 700 }}>{profile.firstName} {profile.lastName}</h1>
                <p style={{ color: 'var(--fb-text-secondary)', fontSize: '15px' }}>
                  {profile.friends?.length || 0} friends
                </p>
                {/* Friend avatars */}
                <div style={{ display: 'flex', marginTop: '8px' }}>
                  {(profile.friends || []).slice(0, 8).map((friend: any, idx: number) => (
                    <img
                      key={idx}
                      src={friend.avatar || `https://i.pravatar.cc/150?img=${idx + 1}`}
                      alt=""
                      style={{
                        width: '32px', height: '32px', borderRadius: '50%',
                        border: '2px solid white', marginLeft: idx > 0 ? '-8px' : '0',
                        objectFit: 'cover',
                      }}
                    />
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {isOwnProfile ? (
                  <>
                    <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      ➕ Add to story
                    </button>
                    <button className="btn-secondary" onClick={() => setShowEditModal(true)} style={{ padding: '8px 16px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      ✏️ Edit profile
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn-primary" onClick={handleFriendAction} style={{ padding: '8px 16px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {getFriendButtonLabel()}
                    </button>
                    <button className="btn-secondary" onClick={handleFollow} style={{ padding: '8px 16px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {isFollowing ? '✓ Following' : '+ Follow'}
                    </button>
                    <Link to={`/messages?user=${userId}`}>
                      <button className="btn-secondary" style={{ padding: '8px 16px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        💬 Message
                      </button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
          {/* Tabs */}
          <div style={{ borderTop: '1px solid var(--fb-border)', display: 'flex', padding: '0 16px' }}>
            {['posts', 'about', 'friends', 'photos'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '12px 16px', fontSize: '15px', fontWeight: 600, textTransform: 'capitalize',
                  borderBottom: activeTab === tab ? '3px solid var(--fb-blue)' : '3px solid transparent',
                  color: activeTab === tab ? 'var(--fb-blue)' : 'var(--fb-text-secondary)',
                }}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ display: 'flex', gap: '16px', marginTop: '16px', flexWrap: 'wrap' }}>
          {/* Left Column - Info */}
          <div style={{ width: '312px', flexShrink: 0 }}>
            <div className="card" style={{ padding: '16px', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '12px' }}>Intro</h3>
              {profile.bio && <p style={{ textAlign: 'center', marginBottom: '12px', color: 'var(--fb-text)' }}>{profile.bio}</p>}
              {profile.work && (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px', fontSize: '15px' }}>
                  💼 Works at <strong>{profile.work}</strong>
                </div>
              )}
              {profile.education && (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px', fontSize: '15px' }}>
                  🎓 Studied at <strong>{profile.education}</strong>
                </div>
              )}
              {profile.location && (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px', fontSize: '15px' }}>
                  📍 Lives in <strong>{profile.location}</strong>
                </div>
              )}
              {profile.website && (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px', fontSize: '15px' }}>
                  🔗 <a href={profile.website} style={{ color: 'var(--fb-blue)' }}>{profile.website}</a>
                </div>
              )}
              {isOwnProfile && (
                <button
                  className="btn-secondary"
                  onClick={() => setShowEditModal(true)}
                  style={{ width: '100%', padding: '8px', marginTop: '8px' }}
                >
                  Edit details
                </button>
              )}
            </div>

            {/* Photos */}
            <div className="card" style={{ padding: '16px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '17px', fontWeight: 700 }}>Photos</h3>
                <button style={{ color: 'var(--fb-blue)', fontSize: '14px', fontWeight: 600 }}>See all photos</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
                {Array.from({ length: 9 }, (_, i) => (
                  <img
                    key={i}
                    src={`https://picsum.photos/seed/${profile._id}${i}/200/200`}
                    alt=""
                    style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: '4px', cursor: 'pointer' }}
                  />
                ))}
              </div>
            </div>

            {/* Friends */}
            <div className="card" style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '17px', fontWeight: 700 }}>Friends</h3>
                <button style={{ color: 'var(--fb-blue)', fontSize: '14px', fontWeight: 600 }}>See all friends</button>
              </div>
              <p style={{ fontSize: '14px', color: 'var(--fb-text-secondary)', marginBottom: '12px' }}>{profile.friends?.length || 0} friends</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {(profile.friends || []).slice(0, 9).map((friend: any, idx: number) => (
                  <Link key={idx} to={`/profile/${friend._id}`}>
                    <img
                      src={friend.avatar || `https://i.pravatar.cc/150?img=${idx + 1}`}
                      alt=""
                      style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: '8px' }}
                    />
                    <p style={{ fontSize: '12px', fontWeight: 600, marginTop: '4px' }}>
                      {friend.firstName} {friend.lastName}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Posts */}
          <div style={{ flex: 1, minWidth: '300px' }}>
            {isOwnProfile && <CreatePost onPostCreated={post => setPosts([post, ...posts])} />}
            {posts.map(post => (
              <PostCard
                key={post._id}
                post={post}
                onDelete={() => setPosts(posts.filter(p => p._id !== post._id))}
              />
            ))}
            {posts.length === 0 && (
              <div className="card" style={{ padding: '32px', textAlign: 'center', color: 'var(--fb-text-secondary)' }}>
                No posts yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000,
        }}
          onClick={e => { if (e.target === e.currentTarget) setShowEditModal(false); }}
        >
          <div className="card" style={{ width: '520px', maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid var(--fb-border)', display: 'flex', alignItems: 'center' }}>
              <div style={{ flex: 1, textAlign: 'center', fontWeight: 700, fontSize: '20px' }}>Edit Profile</div>
              <button onClick={() => setShowEditModal(false)} style={{ fontSize: '20px' }}>✕</button>
            </div>
            <div style={{ padding: '16px' }}>
              {[
                { key: 'bio', label: 'Bio', placeholder: 'Describe yourself...' },
                { key: 'work', label: 'Work', placeholder: 'Where do you work?' },
                { key: 'education', label: 'Education', placeholder: 'Where did you study?' },
                { key: 'location', label: 'Location', placeholder: 'Where do you live?' },
                { key: 'website', label: 'Website', placeholder: 'Your website URL' },
              ].map(field => (
                <div key={field.key} style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px', fontSize: '14px' }}>{field.label}</label>
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={(editData as any)[field.key]}
                    onChange={e => setEditData({ ...editData, [field.key]: e.target.value })}
                    style={{
                      width: '100%', padding: '10px 12px', border: '1px solid var(--fb-border)',
                      borderRadius: '6px', outline: 'none', fontSize: '15px',
                    }}
                  />
                </div>
              ))}
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button className="btn-secondary" onClick={() => setShowEditModal(false)}>Cancel</button>
                <button className="btn-primary" onClick={saveProfile}>Save changes</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Profile;
