import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import api from '../utils/api';

const Watch = () => {
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<any>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadData, setUploadData] = useState({ videoUrl: '', content: '', privacy: 'public' });

  // Mock videos with YouTube embeds
  const mockVideos = [
    { _id: 'm1', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', content: 'Never Gonna Give You Up 🎵', author: { firstName: 'Rick', lastName: 'Astley', avatar: 'https://i.pravatar.cc/150?img=1' }, reactions: [], comments: [] },
    { _id: 'm2', videoUrl: 'https://www.youtube.com/embed/kJQP7kiw5Fk', content: 'Despacito 🎶', author: { firstName: 'Luis', lastName: 'Fonsi', avatar: 'https://i.pravatar.cc/150?img=2' }, reactions: [], comments: [] },
    { _id: 'm3', videoUrl: 'https://www.youtube.com/embed/JGwWNGJdvx8', content: 'Shape of You 🎸', author: { firstName: 'Ed', lastName: 'Sheeran', avatar: 'https://i.pravatar.cc/150?img=3' }, reactions: [], comments: [] },
    { _id: 'm4', videoUrl: 'https://www.youtube.com/embed/RgKAFK5djSk', content: 'See You Again 🎵', author: { firstName: 'Wiz', lastName: 'Khalifa', avatar: 'https://i.pravatar.cc/150?img=4' }, reactions: [], comments: [] },
    { _id: 'm5', videoUrl: 'https://www.youtube.com/embed/YqeW9_5kURI', content: 'Mark Zuckerberg - Facebook', author: { firstName: 'Mark', lastName: 'Zuckerberg', avatar: 'https://i.pravatar.cc/150?img=5' }, reactions: [], comments: [] },
    { _id: 'm6', videoUrl: 'https://www.youtube.com/embed/9bZkp7q19f0', content: 'Gangnam Style 🐎', author: { firstName: 'PSY', lastName: '', avatar: 'https://i.pravatar.cc/150?img=6' }, reactions: [], comments: [] },
  ];

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const res = await api.get('/watch');
      const allVideos = [...mockVideos, ...res.data.filter((v: any) => v.videoUrl)];
      setVideos(allVideos);
    } catch {
      setVideos(mockVideos);
    }
    setLoading(false);
  };

  const uploadVideo = async () => {
    if (!uploadData.videoUrl) return;
    try {
      await api.post('/watch', uploadData);
      setShowUpload(false);
      setUploadData({ videoUrl: '', content: '', privacy: 'public' });
      fetchVideos();
    } catch {}
  };

  const sidebar = (
    <div>
      <h2 style={{ fontSize: '24px', fontWeight: 700, padding: '8px', marginBottom: '8px' }}>Watch</h2>
      {[
        { icon: '🏠', label: 'Home' },
        { icon: '📺', label: 'Live' },
        { icon: '🔖', label: 'Saved videos' },
        { icon: '👥', label: 'Following' },
        { icon: '🎬', label: 'Shows' },
        { icon: '🎮', label: 'Gaming' },
      ].map(item => (
        <button
          key={item.label}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
            padding: '8px', borderRadius: '8px', fontSize: '15px', fontWeight: 500,
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <span style={{ fontSize: '22px' }}>{item.icon}</span> {item.label}
        </button>
      ))}
      <hr style={{ margin: '8px 0', borderColor: 'var(--fb-border)' }} />
      <button className="btn-primary" onClick={() => setShowUpload(true)} style={{ width: '100%', padding: '10px' }}>
        + Share video URL
      </button>
    </div>
  );

  return (
    <Layout leftSidebar={sidebar}>
      {activeVideo ? (
        <div>
          <button
            onClick={() => setActiveVideo(null)}
            style={{ marginBottom: '12px', color: 'var(--fb-blue)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            ← Back to Watch
          </button>
          <div className="card" style={{ overflow: 'hidden', marginBottom: '16px' }}>
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
              {activeVideo.videoUrl.includes('youtube.com/embed') ? (
                <iframe
                  src={activeVideo.videoUrl}
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                  allowFullScreen
                  title={activeVideo.content}
                />
              ) : (
                <video
                  src={activeVideo.videoUrl}
                  controls
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                />
              )}
            </div>
            <div style={{ padding: '16px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>{activeVideo.content}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img src={activeVideo.author?.avatar} alt="" className="avatar avatar-md" />
                <div>
                  <p style={{ fontWeight: 600 }}>{activeVideo.author?.firstName} {activeVideo.author?.lastName}</p>
                  <p style={{ fontSize: '13px', color: 'var(--fb-text-secondary)' }}>
                    {activeVideo.reactions?.length || 0} reactions
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>Watch</h2>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
              {videos.map((video: any) => (
                <div
                  key={video._id}
                  className="card"
                  style={{ overflow: 'hidden', cursor: 'pointer' }}
                  onClick={() => setActiveVideo(video)}
                  onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                  onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
                >
                  <div style={{ position: 'relative', paddingBottom: '56.25%', background: '#000', height: 0 }}>
                    {video.videoUrl.includes('youtube.com/embed') ? (
                      <img
                        src={`https://img.youtube.com/vi/${video.videoUrl.split('/embed/')[1]?.split('?')[0]}/mqdefault.jpg`}
                        alt=""
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a1a1a' }}>
                        <span style={{ fontSize: '48px' }}>▶️</span>
                      </div>
                    )}
                    <div style={{
                      position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      opacity: 0, transition: 'opacity 0.2s', background: 'rgba(0,0,0,0.3)',
                    }}
                      onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                      onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
                    >
                      <span style={{ fontSize: '48px', color: 'white' }}>▶️</span>
                    </div>
                  </div>
                  <div style={{ padding: '12px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <img src={video.author?.avatar || 'https://i.pravatar.cc/150'} alt="" className="avatar avatar-sm" />
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '14px', marginBottom: '2px' }}>{video.content || 'Untitled video'}</p>
                      <p style={{ fontSize: '13px', color: 'var(--fb-text-secondary)' }}>
                        {video.author?.firstName} {video.author?.lastName}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000,
        }}
          onClick={e => { if (e.target === e.currentTarget) setShowUpload(false); }}
        >
          <div className="card" style={{ width: '480px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Share a Video</h2>
              <button onClick={() => setShowUpload(false)}>✕</button>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Video URL (YouTube embed or direct link)</label>
              <input
                type="url"
                placeholder="https://www.youtube.com/embed/..."
                value={uploadData.videoUrl}
                onChange={e => setUploadData({ ...uploadData, videoUrl: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--fb-border)', borderRadius: '6px', outline: 'none', fontSize: '15px' }}
              />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px' }}>Caption</label>
              <input
                type="text"
                placeholder="Write a caption..."
                value={uploadData.content}
                onChange={e => setUploadData({ ...uploadData, content: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--fb-border)', borderRadius: '6px', outline: 'none', fontSize: '15px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setShowUpload(false)}>Cancel</button>
              <button className="btn-primary" onClick={uploadVideo} disabled={!uploadData.videoUrl}>Share</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Watch;
