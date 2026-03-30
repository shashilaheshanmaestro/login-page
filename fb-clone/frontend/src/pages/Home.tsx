import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/layout/Layout';
import LeftSidebar from '../components/layout/LeftSidebar';
import RightSidebar from '../components/layout/RightSidebar';
import StoriesRow from '../components/stories/StoriesRow';
import CreatePost from '../components/feed/CreatePost';
import PostCard from '../components/feed/PostCard';
import api from '../utils/api';

const Home = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchFeed = useCallback(async (pageNum = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/posts/feed?page=${pageNum}`);
      if (pageNum === 1) {
        setPosts(res.data);
      } else {
        setPosts(prev => [...prev, ...res.data]);
      }
      setHasMore(res.data.length === 20);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchFeed(1);
  }, [fetchFeed]);

  const handlePostCreated = (newPost: any) => {
    setPosts(prev => [newPost, ...prev]);
  };

  const handlePostDeleted = (postId: string) => {
    setPosts(prev => prev.filter(p => p._id !== postId));
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchFeed(nextPage);
  };

  return (
    <Layout leftSidebar={<LeftSidebar />} rightSidebar={<RightSidebar />}>
      <div style={{ maxWidth: '680px', margin: '0 auto' }}>
        <StoriesRow />
        <div style={{ marginTop: '12px' }}>
          <CreatePost onPostCreated={handlePostCreated} />
        </div>
        <div>
          {posts.map(post => (
            <PostCard
              key={post._id}
              post={post}
              onDelete={() => handlePostDeleted(post._id)}
            />
          ))}
        </div>
        {loading && (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div className="spinner" style={{ margin: '0 auto' }} />
          </div>
        )}
        {!loading && hasMore && (
          <div style={{ textAlign: 'center', padding: '16px' }}>
            <button className="btn-secondary" onClick={loadMore}>Load more</button>
          </div>
        )}
        {!loading && posts.length === 0 && (
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--fb-text-secondary)' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>👥</div>
            <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>No posts yet</h3>
            <p>Follow people or add friends to see their posts here.</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Home;
