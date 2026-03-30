import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

interface CreatePostProps {
  onPostCreated: (post: any) => void;
}

const CreatePost = ({ onPostCreated }: CreatePostProps) => {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [content, setContent] = useState('');
  const [privacy, setPrivacy] = useState('public');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [feeling, setFeeling] = useState('');

  const feelings = ['😊 happy', '😢 sad', '😡 angry', '😍 loved', '🎉 celebrating', '😴 tired', '😎 cool', '🥳 excited'];

  const handleSubmit = async () => {
    if (!content.trim() && images.length === 0) return;
    setLoading(true);
    try {
      const res = await api.post('/posts', {
        content,
        images,
        privacy,
        feeling,
      });
      onPostCreated(res.data);
      setContent('');
      setImages([]);
      setFeeling('');
      setShowModal(false);
    } catch {}
    setLoading(false);
  };

  const addImage = () => {
    if (imageUrl.trim()) {
      setImages([...images, imageUrl]);
      setImageUrl('');
    }
  };

  return (
    <>
      {/* Create Post Box */}
      <div className="card" style={{ padding: '12px 16px', marginBottom: '12px' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <img src={user?.avatar || 'https://i.pravatar.cc/150'} alt="" className="avatar avatar-md" />
          <button
            onClick={() => setShowModal(true)}
            style={{
              flex: 1, background: 'var(--fb-gray)', borderRadius: '20px',
              padding: '8px 16px', textAlign: 'left', fontSize: '17px',
              color: 'var(--fb-text-secondary)',
            }}
          >
            What's on your mind, {user?.firstName}?
          </button>
        </div>
        <hr style={{ borderColor: 'var(--fb-border)', margin: '0 -4px 8px' }} />
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            onClick={() => setShowModal(true)}
            style={{
              flex: 1, padding: '6px', borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              fontSize: '14px', fontWeight: 600, color: 'var(--fb-text-secondary)',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            📹 Live video
          </button>
          <button
            onClick={() => setShowModal(true)}
            style={{
              flex: 1, padding: '6px', borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              fontSize: '14px', fontWeight: 600, color: 'var(--fb-text-secondary)',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            🖼️ Photo/video
          </button>
          <button
            onClick={() => setShowModal(true)}
            style={{
              flex: 1, padding: '6px', borderRadius: '8px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              fontSize: '14px', fontWeight: 600, color: 'var(--fb-text-secondary)',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--fb-hover)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            😊 Feeling/activity
          </button>
        </div>
      </div>

      {/* Create Post Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000,
        }}
          onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div className="card" style={{ width: '500px', maxHeight: '90vh', overflow: 'auto' }}>
            <div style={{ padding: '16px', borderBottom: '1px solid var(--fb-border)', display: 'flex', alignItems: 'center' }}>
              <div style={{ flex: 1, textAlign: 'center', fontWeight: 700, fontSize: '20px' }}>Create post</div>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: 'var(--fb-gray)', fontSize: '18px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >✕</button>
            </div>

            <div style={{ padding: '16px' }}>
              {/* Author + Privacy */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <img src={user?.avatar} alt="" className="avatar avatar-md" />
                <div>
                  <div style={{ fontWeight: 600 }}>{user?.firstName} {user?.lastName}</div>
                  <select
                    value={privacy}
                    onChange={e => setPrivacy(e.target.value)}
                    style={{
                      background: 'var(--fb-gray)', border: 'none', borderRadius: '6px',
                      padding: '4px 8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    <option value="public">🌐 Public</option>
                    <option value="friends">👥 Friends</option>
                    <option value="private">🔒 Only me</option>
                  </select>
                </div>
              </div>

              {/* Text area */}
              <textarea
                placeholder={`What's on your mind, ${user?.firstName}?`}
                value={content}
                onChange={e => setContent(e.target.value)}
                autoFocus
                style={{
                  width: '100%', border: 'none', outline: 'none',
                  fontSize: content.length < 100 ? '24px' : '15px',
                  minHeight: '120px', resize: 'none', padding: '0',
                }}
              />

              {/* Feelings */}
              {feeling && (
                <div style={{ marginBottom: '8px', fontSize: '14px' }}>
                  is feeling {feeling} <button onClick={() => setFeeling('')} style={{ color: 'var(--fb-text-secondary)' }}>✕</button>
                </div>
              )}

              {/* Image Preview */}
              {images.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: images.length === 1 ? '1fr' : '1fr 1fr', gap: '4px', marginBottom: '12px', borderRadius: '8px', overflow: 'hidden' }}>
                  {images.map((img, i) => (
                    <div key={i} style={{ position: 'relative' }}>
                      <img src={img} alt="" style={{ width: '100%', height: images.length === 1 ? '300px' : '180px', objectFit: 'cover' }} />
                      <button
                        onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                        style={{
                          position: 'absolute', top: '8px', right: '8px',
                          background: 'rgba(0,0,0,0.6)', color: 'white',
                          borderRadius: '50%', width: '28px', height: '28px', fontSize: '16px',
                        }}
                      >✕</button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add image URL */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <input
                  type="url"
                  placeholder="Paste image URL..."
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addImage()}
                  style={{
                    flex: 1, padding: '8px 12px', background: 'var(--fb-gray)',
                    border: '1px solid var(--fb-border)', borderRadius: '8px', outline: 'none',
                    fontSize: '13px',
                  }}
                />
                <button className="btn-secondary" onClick={addImage} style={{ padding: '8px 12px', fontSize: '13px' }}>
                  Add
                </button>
              </div>

              {/* Add to post actions */}
              <div className="card" style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontWeight: 600 }}>Add to your post</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button title="Photo/Video" style={{ fontSize: '22px' }}>🖼️</button>
                  <button title="Tag people" style={{ fontSize: '22px' }}>👥</button>
                  <button title="Feeling/Activity" onClick={() => setFeeling(feelings[Math.floor(Math.random() * feelings.length)])} style={{ fontSize: '22px' }}>😊</button>
                  <button title="Check in" style={{ fontSize: '22px' }}>📍</button>
                  <button title="Live video" style={{ fontSize: '22px' }}>📹</button>
                </div>
              </div>

              <button
                className="btn-primary"
                onClick={handleSubmit}
                disabled={loading || (!content.trim() && images.length === 0)}
                style={{ width: '100%', padding: '10px', fontSize: '15px', opacity: (!content.trim() && images.length === 0) ? 0.5 : 1 }}
              >
                {loading ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CreatePost;
