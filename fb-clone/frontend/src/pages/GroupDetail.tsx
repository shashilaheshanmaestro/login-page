import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import PostCard from '../components/feed/PostCard';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const GroupDetail = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const { user } = useAuth();
  const [group, setGroup] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [postContent, setPostContent] = useState('');

  useEffect(() => {
    if (groupId) {
      fetchGroup();
      fetchPosts();
    }
  }, [groupId]);

  const fetchGroup = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/groups/${groupId}`);
      setGroup(res.data);
    } catch {}
    setLoading(false);
  };

  const fetchPosts = async () => {
    try {
      const res = await api.get(`/groups/${groupId}/posts`);
      setPosts(res.data || []);
    } catch {}
  };

  const handleJoin = async () => {
    try {
      await api.post(`/groups/${groupId}/join`);
      fetchGroup();
    } catch {}
  };

  const handleLeave = async () => {
    try {
      await api.delete(`/groups/${groupId}/leave`);
      fetchGroup();
    } catch {}
  };

  const submitPost = async () => {
    if (!postContent.trim()) return;
    try {
      const res = await api.post(`/groups/${groupId}/posts`, { content: postContent, images: [] });
      setPosts([res.data, ...posts]);
      setPostContent('');
    } catch {}
  };

  if (loading) return <Layout><div style={{ textAlign: 'center', paddingTop: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div></Layout>;
  if (!group) return <Layout><p>Group not found</p></Layout>;

  const isMember = group.members?.some((m: any) => (m._id || m) === user?._id);

  return (
    <Layout>
      <div style={{ maxWidth: '940px', margin: '0 auto' }}>
        {/* Cover */}
        <div className="card" style={{ overflow: 'hidden', marginBottom: '16px' }}>
          <img
            src={group.coverPhoto || `https://picsum.photos/seed/${group._id}/1200/300`}
            alt=""
            style={{ width: '100%', height: '300px', objectFit: 'cover' }}
          />
          <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '4px' }}>{group.name}</h1>
              <p style={{ color: 'var(--fb-text-secondary)', fontSize: '15px' }}>
                {group.privacy === 'public' ? '🌐 Public group' : '🔒 Private group'} · {group.members?.length || 0} members
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {isMember ? (
                <>
                  <button className="btn-primary" style={{ padding: '8px 16px' }}>✓ Joined</button>
                  <button className="btn-secondary" onClick={handleLeave} style={{ padding: '8px 16px' }}>Leave</button>
                </>
              ) : (
                <button className="btn-primary" onClick={handleJoin} style={{ padding: '8px 16px' }}>+ Join Group</button>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          {/* Left - About */}
          <div style={{ width: '312px', flexShrink: 0 }}>
            <div className="card" style={{ padding: '16px', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '12px' }}>About</h3>
              {group.description && <p style={{ fontSize: '15px', marginBottom: '12px' }}>{group.description}</p>}
              <p style={{ fontSize: '14px', color: 'var(--fb-text-secondary)' }}>
                👤 Admin: {group.admin?.firstName} {group.admin?.lastName}
              </p>
            </div>
            <div className="card" style={{ padding: '16px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '12px' }}>Members</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {(group.members || []).slice(0, 9).map((m: any, idx: number) => (
                  <Link key={idx} to={`/profile/${m._id}`}>
                    <img src={m.avatar || `https://i.pravatar.cc/150?img=${idx + 1}`} alt="" style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: '8px' }} />
                    <p style={{ fontSize: '12px', fontWeight: 600, marginTop: '4px', textAlign: 'center' }}>
                      {m.firstName}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right - Posts */}
          <div style={{ flex: 1 }}>
            {isMember && (
              <div className="card" style={{ padding: '12px 16px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <img src={user?.avatar} alt="" className="avatar avatar-md" />
                  <textarea
                    placeholder={`Write something to the group...`}
                    value={postContent}
                    onChange={e => setPostContent(e.target.value)}
                    style={{
                      flex: 1, background: 'var(--fb-gray)', border: 'none', borderRadius: '20px',
                      padding: '8px 16px', outline: 'none', resize: 'none', fontSize: '15px', minHeight: '40px',
                    }}
                  />
                </div>
                {postContent.trim() && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                    <button className="btn-primary" onClick={submitPost} style={{ padding: '8px 16px', fontSize: '14px' }}>Post</button>
                  </div>
                )}
              </div>
            )}
            {posts.map(post => (
              <PostCard key={post._id} post={post} />
            ))}
            {posts.length === 0 && (
              <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--fb-text-secondary)' }}>
                No posts in this group yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default GroupDetail;
