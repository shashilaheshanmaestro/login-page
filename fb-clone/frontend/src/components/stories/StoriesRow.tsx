import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const StoriesRow = () => {
  const { user } = useAuth();
  const [stories, setStories] = useState<any[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newStoryText, setNewStoryText] = useState('');
  const [newStoryBg, setNewStoryBg] = useState('#1877F2');
  const [selectedStory, setSelectedStory] = useState<any>(null);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const res = await api.get('/stories');
      setStories(res.data);
    } catch {}
  };

  const createStory = async () => {
    if (!newStoryText.trim()) return;
    try {
      await api.post('/stories', {
        textContent: newStoryText,
        backgroundColor: newStoryBg,
        mediaType: 'text',
      });
      setShowCreate(false);
      setNewStoryText('');
      fetchStories();
    } catch {}
  };

  const bgColors = ['#1877F2', '#E41E3F', '#1DB954', '#F7971E', '#8B5CF6', '#EC4899', '#06B6D4', '#F59E0B'];

  return (
    <div>
      {/* Stories Row */}
      <div style={{
        display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px',
        scrollbarWidth: 'none',
      }}>
        {/* Create Story Card */}
        <div
          onClick={() => setShowCreate(true)}
          style={{
            minWidth: '112px', height: '200px', borderRadius: '12px',
            overflow: 'hidden', cursor: 'pointer', position: 'relative',
            background: 'white', boxShadow: 'var(--fb-shadow)',
            display: 'flex', flexDirection: 'column', flexShrink: 0,
          }}
        >
          <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
            <img
              src={user?.avatar || 'https://i.pravatar.cc/150'}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div style={{ padding: '8px', textAlign: 'center', paddingBottom: '12px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '50%',
              background: 'var(--fb-blue)', display: 'flex', alignItems: 'center',
              justifyContent: 'center', margin: '-20px auto 8px',
              border: '3px solid white', fontSize: '20px', color: 'white', fontWeight: 700,
            }}>
              +
            </div>
            <div style={{ fontSize: '13px', fontWeight: 600 }}>Create story</div>
          </div>
        </div>

        {/* Friend Stories */}
        {stories.map((group: any, idx: number) => (
          <div
            key={idx}
            onClick={() => { setSelectedStory(group); setSelectedStoryIndex(0); }}
            style={{
              minWidth: '112px', height: '200px', borderRadius: '12px',
              overflow: 'hidden', cursor: 'pointer', position: 'relative',
              flexShrink: 0, boxShadow: 'var(--fb-shadow)',
            }}
          >
            {group.stories[0].mediaUrl ? (
              <img
                src={group.stories[0].mediaUrl}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{
                width: '100%', height: '100%',
                background: group.stories[0].backgroundColor || '#1877F2',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '8px',
              }}>
                <p style={{ color: 'white', fontWeight: 600, fontSize: '14px', textAlign: 'center' }}>
                  {group.stories[0].textContent}
                </p>
              </div>
            )}
            <div style={{ position: 'absolute', top: '8px', left: '8px' }}>
              <img
                src={group.author?.avatar}
                alt=""
                style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  border: '3px solid var(--fb-blue)', objectFit: 'cover',
                }}
              />
            </div>
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
              padding: '24px 8px 8px',
            }}>
              <p style={{ color: 'white', fontSize: '13px', fontWeight: 600 }}>
                {group.author?.firstName}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Create Story Modal */}
      {showCreate && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000,
        }}
          onClick={e => { if (e.target === e.currentTarget) setShowCreate(false); }}
        >
          <div className="card" style={{ width: '500px', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h2>Create Story</h2>
              <button onClick={() => setShowCreate(false)} style={{ fontSize: '20px' }}>✕</button>
            </div>
            <div style={{
              height: '200px', borderRadius: '12px',
              background: newStoryBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: '16px',
            }}>
              <p style={{ color: 'white', fontWeight: 600, fontSize: '18px', textAlign: 'center', padding: '16px' }}>
                {newStoryText || 'Your story text here...'}
              </p>
            </div>
            <textarea
              placeholder="Write something..."
              value={newStoryText}
              onChange={e => setNewStoryText(e.target.value)}
              style={{
                width: '100%', padding: '10px', border: '1px solid var(--fb-border)',
                borderRadius: '8px', minHeight: '80px', resize: 'vertical',
                marginBottom: '12px', outline: 'none',
              }}
            />
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              {bgColors.map(color => (
                <div
                  key={color}
                  onClick={() => setNewStoryBg(color)}
                  style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    background: color, cursor: 'pointer',
                    border: newStoryBg === color ? '3px solid black' : '3px solid transparent',
                  }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn-primary" onClick={createStory}>Share to Story</button>
            </div>
          </div>
        </div>
      )}

      {/* View Story Modal */}
      {selectedStory && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000,
        }}
          onClick={e => { if (e.target === e.currentTarget) setSelectedStory(null); }}
        >
          <div style={{ width: '400px', position: 'relative' }}>
            <div style={{
              height: '600px', borderRadius: '12px',
              background: selectedStory.stories[selectedStoryIndex]?.backgroundColor || '#1877F2',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden', position: 'relative',
            }}>
              {selectedStory.stories[selectedStoryIndex]?.mediaUrl ? (
                <img
                  src={selectedStory.stories[selectedStoryIndex].mediaUrl}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <p style={{ color: 'white', fontWeight: 700, fontSize: '24px', textAlign: 'center', padding: '24px' }}>
                  {selectedStory.stories[selectedStoryIndex]?.textContent}
                </p>
              )}
              <div style={{ position: 'absolute', top: '16px', left: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img src={selectedStory.author?.avatar} alt="" className="avatar avatar-md" />
                <span style={{ color: 'white', fontWeight: 600 }}>
                  {selectedStory.author?.firstName} {selectedStory.author?.lastName}
                </span>
              </div>
            </div>
            <button
              onClick={() => setSelectedStory(null)}
              style={{
                position: 'absolute', top: '-40px', right: '0',
                color: 'white', fontSize: '24px', fontWeight: 600,
              }}
            >✕</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoriesRow;
