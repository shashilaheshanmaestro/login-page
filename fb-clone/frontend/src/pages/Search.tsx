import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import PostCard from '../components/feed/PostCard';
import api from '../utils/api';

const Search = () => {
  const location = useLocation();
  const [results, setResults] = useState<any>({ people: [], posts: [], groups: [] });
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(false);

  const query = new URLSearchParams(location.search).get('q') || '';

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/search?q=${encodeURIComponent(query)}`);
      setResults(res.data);
    } catch {}
    setLoading(false);
  };

  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'people', label: 'People' },
    { id: 'posts', label: 'Posts' },
    { id: 'groups', label: 'Groups' },
  ];

  return (
    <Layout>
      <div style={{ maxWidth: '680px', margin: '0 auto' }}>
        <div style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '4px' }}>
            Search results for "{query}"
          </h2>
          <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid var(--fb-border)' }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '8px 16px', fontWeight: 600, fontSize: '15px',
                  borderBottom: activeTab === tab.id ? '3px solid var(--fb-blue)' : '3px solid transparent',
                  color: activeTab === tab.id ? 'var(--fb-blue)' : 'var(--fb-text-secondary)',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : (
          <div>
            {/* People */}
            {(activeTab === 'all' || activeTab === 'people') && results.people?.length > 0 && (
              <div className="card" style={{ padding: '16px', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '12px' }}>People</h3>
                {results.people.map((person: any) => (
                  <Link
                    key={person._id}
                    to={`/profile/${person._id}`}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '8px', borderRadius: '8px', marginBottom: '4px',
                      textDecoration: 'none', color: 'inherit',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <img src={person.avatar} alt="" className="avatar avatar-lg" />
                    <div>
                      <p style={{ fontWeight: 600 }}>{person.firstName} {person.lastName}</p>
                      <p style={{ fontSize: '13px', color: 'var(--fb-text-secondary)' }}>
                        {person.friends?.length || 0} friends
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Groups */}
            {(activeTab === 'all' || activeTab === 'groups') && results.groups?.length > 0 && (
              <div className="card" style={{ padding: '16px', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '12px' }}>Groups</h3>
                {results.groups.map((group: any) => (
                  <Link
                    key={group._id}
                    to={`/groups/${group._id}`}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '8px', borderRadius: '8px', marginBottom: '4px',
                      textDecoration: 'none', color: 'inherit',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <img
                      src={group.coverPhoto || `https://picsum.photos/seed/${group._id}/80/80`}
                      alt=""
                      style={{ width: '56px', height: '56px', borderRadius: '8px', objectFit: 'cover' }}
                    />
                    <div>
                      <p style={{ fontWeight: 600 }}>{group.name}</p>
                      <p style={{ fontSize: '13px', color: 'var(--fb-text-secondary)' }}>
                        {group.privacy} · {group.members?.length || 0} members
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Posts */}
            {(activeTab === 'all' || activeTab === 'posts') && results.posts?.length > 0 && (
              <div>
                {activeTab === 'all' && <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '8px', padding: '0 4px' }}>Posts</h3>}
                {results.posts.map((post: any) => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>
            )}

            {!results.people?.length && !results.posts?.length && !results.groups?.length && (
              <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--fb-text-secondary)' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
                <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>No results found</h3>
                <p>Try different keywords or check spelling</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Search;
