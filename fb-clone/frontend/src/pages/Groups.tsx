import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import api from '../utils/api';

const Groups = () => {
  const [myGroups, setMyGroups] = useState<any[]>([]);
  const [discoverGroups, setDiscoverGroups] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('your-groups');
  const [showCreate, setShowCreate] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', description: '', privacy: 'public', category: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const [myRes, discRes] = await Promise.all([
        api.get('/groups'),
        api.get('/groups/discover'),
      ]);
      setMyGroups(myRes.data);
      setDiscoverGroups(discRes.data);
    } catch {}
    setLoading(false);
  };

  const createGroup = async () => {
    if (!newGroup.name.trim()) return;
    try {
      const res = await api.post('/groups', newGroup);
      setMyGroups([res.data, ...myGroups]);
      setShowCreate(false);
      setNewGroup({ name: '', description: '', privacy: 'public', category: '' });
    } catch {}
  };

  const joinGroup = async (groupId: string) => {
    try {
      await api.post(`/groups/${groupId}/join`);
      fetchGroups();
    } catch {}
  };

  const sidebar = (
    <div>
      <div style={{ padding: '8px 0' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700, padding: '0 8px', marginBottom: '8px' }}>Groups</h2>
        {[
          { icon: '🏠', label: 'Your feed', tab: 'feed' },
          { icon: '👥', label: 'Your groups', tab: 'your-groups' },
          { icon: '🔍', label: 'Discover', tab: 'discover' },
        ].map(item => (
          <button
            key={item.tab}
            onClick={() => setActiveTab(item.tab)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
              padding: '8px', borderRadius: '8px', fontSize: '15px', fontWeight: 600,
              background: activeTab === item.tab ? '#e7f3ff' : 'transparent',
              color: activeTab === item.tab ? 'var(--fb-blue)' : 'var(--fb-text)',
            }}
            onMouseEnter={e => { if (activeTab !== item.tab) e.currentTarget.style.background = 'var(--fb-hover)'; }}
            onMouseLeave={e => { if (activeTab !== item.tab) e.currentTarget.style.background = 'transparent'; }}
          >
            <span style={{ fontSize: '24px' }}>{item.icon}</span> {item.label}
          </button>
        ))}
        <hr style={{ margin: '8px 0', borderColor: 'var(--fb-border)' }} />
        <button
          className="btn-primary"
          onClick={() => setShowCreate(true)}
          style={{ width: '100%', padding: '10px' }}
        >
          + Create new group
        </button>
      </div>
    </div>
  );

  return (
    <Layout leftSidebar={sidebar}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>
        {activeTab === 'your-groups' && (
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>Groups you've joined</h2>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
            ) : myGroups.length === 0 ? (
              <div className="card" style={{ padding: '40px', textAlign: 'center', color: 'var(--fb-text-secondary)' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>👥</div>
                <p>You haven't joined any groups yet. Discover groups to join!</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
                {myGroups.map((group: any) => (
                  <Link key={group._id} to={`/groups/${group._id}`} style={{ textDecoration: 'none' }}>
                    <div className="card" style={{ overflow: 'hidden' }}
                      onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)')}
                      onMouseLeave={e => (e.currentTarget.style.boxShadow = 'var(--fb-shadow)')}
                    >
                      <img
                        src={group.coverPhoto || `https://picsum.photos/seed/${group._id}/400/200`}
                        alt=""
                        style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                      />
                      <div style={{ padding: '12px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>{group.name}</h3>
                        <p style={{ fontSize: '13px', color: 'var(--fb-text-secondary)' }}>
                          {group.privacy === 'public' ? '🌐 Public' : '🔒 Private'} · {group.members?.length || 0} members
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'discover' && (
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>Discover Groups</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
              {discoverGroups.map((group: any) => (
                <div key={group._id} className="card" style={{ overflow: 'hidden' }}>
                  <img
                    src={group.coverPhoto || `https://picsum.photos/seed/${group._id}/400/200`}
                    alt=""
                    style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                  />
                  <div style={{ padding: '12px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '4px' }}>{group.name}</h3>
                    <p style={{ fontSize: '13px', color: 'var(--fb-text-secondary)', marginBottom: '8px' }}>
                      {group.privacy === 'public' ? '🌐 Public' : '🔒 Private'} · {group.members?.length || 0} members
                    </p>
                    <button
                      className="btn-primary"
                      onClick={() => joinGroup(group._id)}
                      style={{ width: '100%', padding: '8px', fontSize: '14px' }}
                    >
                      + Join Group
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create Group Modal */}
      {showCreate && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000,
        }}
          onClick={e => { if (e.target === e.currentTarget) setShowCreate(false); }}
        >
          <div className="card" style={{ width: '500px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Create Group</h2>
              <button onClick={() => setShowCreate(false)}>✕</button>
            </div>
            {[
              { key: 'name', label: 'Group Name', placeholder: 'Enter group name', required: true },
              { key: 'description', label: 'Description', placeholder: 'What is this group about?' },
              { key: 'category', label: 'Category', placeholder: 'e.g. Technology, Sports, Art...' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px', fontSize: '14px' }}>{f.label}</label>
                <input
                  type="text"
                  placeholder={f.placeholder}
                  value={(newGroup as any)[f.key]}
                  onChange={e => setNewGroup({ ...newGroup, [f.key]: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid var(--fb-border)',
                    borderRadius: '6px', outline: 'none', fontSize: '15px',
                  }}
                />
              </div>
            ))}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px', fontSize: '14px' }}>Privacy</label>
              <select
                value={newGroup.privacy}
                onChange={e => setNewGroup({ ...newGroup, privacy: e.target.value })}
                style={{
                  width: '100%', padding: '10px 12px', border: '1px solid var(--fb-border)',
                  borderRadius: '6px', outline: 'none', fontSize: '15px', background: 'white',
                }}
              >
                <option value="public">🌐 Public - Anyone can see and join</option>
                <option value="private">🔒 Private - Members must be approved</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn-primary" onClick={createGroup} disabled={!newGroup.name.trim()}>Create</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Groups;
