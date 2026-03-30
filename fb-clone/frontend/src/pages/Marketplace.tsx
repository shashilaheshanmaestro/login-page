import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import api from '../utils/api';

const CATEGORIES = ['All', 'Vehicles', 'Electronics', 'Home & Garden', 'Clothing', 'Sports', 'Books', 'Other'];

const Marketplace = () => {
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [activeListing, setActiveListing] = useState<any>(null);
  const [newListing, setNewListing] = useState({
    title: '', description: '', price: '', category: '', condition: 'Used', location: '',
    images: [] as string[], imageUrl: '',
  });

  useEffect(() => {
    fetchListings();
  }, [activeCategory]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set('q', searchQuery);
      if (activeCategory !== 'All') params.set('category', activeCategory);
      const res = await api.get(`/marketplace?${params}`);
      setListings(res.data);
    } catch {}
    setLoading(false);
  };

  const createListing = async () => {
    if (!newListing.title || !newListing.price) return;
    try {
      const res = await api.post('/marketplace', {
        title: newListing.title,
        description: newListing.description,
        price: parseFloat(newListing.price),
        category: newListing.category || activeCategory,
        condition: newListing.condition,
        location: newListing.location,
        images: newListing.images,
      });
      setListings([res.data, ...listings]);
      setShowCreate(false);
      setNewListing({ title: '', description: '', price: '', category: '', condition: 'Used', location: '', images: [], imageUrl: '' });
    } catch {}
  };

  const sidebar = (
    <div>
      <h2 style={{ fontSize: '24px', fontWeight: 700, padding: '8px', marginBottom: '8px' }}>Marketplace</h2>
      <input
        type="text"
        placeholder="Search Marketplace"
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && fetchListings()}
        style={{
          width: '100%', padding: '10px 12px', background: 'var(--fb-gray)',
          border: 'none', borderRadius: '20px', outline: 'none', fontSize: '15px', marginBottom: '16px',
        }}
      />
      <button
        className="btn-primary"
        onClick={() => setShowCreate(true)}
        style={{ width: '100%', padding: '10px', marginBottom: '16px' }}
      >
        + Create new listing
      </button>
      <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '8px', padding: '0 8px' }}>Categories</h3>
      {CATEGORIES.map(cat => (
        <button
          key={cat}
          onClick={() => setActiveCategory(cat)}
          style={{
            width: '100%', textAlign: 'left', padding: '8px 12px',
            borderRadius: '8px', fontSize: '15px', fontWeight: 500,
            background: activeCategory === cat ? '#e7f3ff' : 'transparent',
            color: activeCategory === cat ? 'var(--fb-blue)' : 'var(--fb-text)',
          }}
          onMouseEnter={e => { if (activeCategory !== cat) e.currentTarget.style.background = 'var(--fb-hover)'; }}
          onMouseLeave={e => { if (activeCategory !== cat) e.currentTarget.style.background = 'transparent'; }}
        >
          {cat}
        </button>
      ))}
    </div>
  );

  return (
    <Layout leftSidebar={sidebar}>
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>
          {activeCategory === 'All' ? 'Today\'s picks' : activeCategory}
        </h2>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
            {listings.map((listing: any) => (
              <div
                key={listing._id}
                className="card"
                style={{ overflow: 'hidden', cursor: 'pointer' }}
                onClick={() => setActiveListing(listing)}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
              >
                <img
                  src={listing.images?.[0] || `https://picsum.photos/seed/${listing._id}/300/300`}
                  alt=""
                  style={{ width: '100%', height: '200px', objectFit: 'cover' }}
                />
                <div style={{ padding: '8px 12px' }}>
                  <p style={{ fontWeight: 700, fontSize: '16px', marginBottom: '2px' }}>
                    ${listing.price}
                  </p>
                  <p style={{ fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {listing.title}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--fb-text-secondary)' }}>{listing.location || 'Unknown location'}</p>
                </div>
              </div>
            ))}
            {listings.length === 0 && (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--fb-text-secondary)', padding: '40px' }}>
                No listings found
              </p>
            )}
          </div>
        )}
      </div>

      {/* Listing Detail Modal */}
      {activeListing && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000,
        }}
          onClick={e => { if (e.target === e.currentTarget) setActiveListing(null); }}
        >
          <div className="card" style={{ width: '600px', maxHeight: '90vh', overflow: 'auto' }}>
            <img
              src={activeListing.images?.[0] || `https://picsum.photos/seed/${activeListing._id}/600/400`}
              alt=""
              style={{ width: '100%', height: '300px', objectFit: 'cover' }}
            />
            <div style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <h2 style={{ fontSize: '24px', fontWeight: 700 }}>{activeListing.title}</h2>
                  <p style={{ fontSize: '22px', fontWeight: 600, color: '#1c1e21' }}>${activeListing.price}</p>
                </div>
                <button onClick={() => setActiveListing(null)} style={{ fontSize: '20px' }}>✕</button>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                {activeListing.condition && <span style={{ background: 'var(--fb-gray)', padding: '4px 12px', borderRadius: '12px', fontSize: '14px' }}>{activeListing.condition}</span>}
                {activeListing.category && <span style={{ background: 'var(--fb-gray)', padding: '4px 12px', borderRadius: '12px', fontSize: '14px' }}>{activeListing.category}</span>}
                {activeListing.location && <span style={{ background: 'var(--fb-gray)', padding: '4px 12px', borderRadius: '12px', fontSize: '14px' }}>📍 {activeListing.location}</span>}
              </div>
              {activeListing.description && <p style={{ fontSize: '15px', marginBottom: '16px' }}>{activeListing.description}</p>}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '16px' }}>
                <img src={activeListing.seller?.avatar} alt="" className="avatar avatar-md" />
                <div>
                  <p style={{ fontWeight: 600 }}>{activeListing.seller?.firstName} {activeListing.seller?.lastName}</p>
                  <p style={{ fontSize: '13px', color: 'var(--fb-text-secondary)' }}>Seller</p>
                </div>
              </div>
              <button className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: '16px' }}>
                💬 Message seller
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Listing Modal */}
      {showCreate && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000,
        }}
          onClick={e => { if (e.target === e.currentTarget) setShowCreate(false); }}
        >
          <div className="card" style={{ width: '520px', maxHeight: '90vh', overflow: 'auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Create Listing</h2>
              <button onClick={() => setShowCreate(false)}>✕</button>
            </div>
            {[
              { key: 'title', label: 'Title', placeholder: 'What are you selling?' },
              { key: 'price', label: 'Price ($)', type: 'number', placeholder: '0.00' },
              { key: 'location', label: 'Location', placeholder: 'City, State' },
              { key: 'description', label: 'Description', placeholder: 'Describe your item...' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px', fontSize: '14px' }}>{f.label}</label>
                <input
                  type={(f as any).type || 'text'}
                  placeholder={f.placeholder}
                  value={(newListing as any)[f.key]}
                  onChange={e => setNewListing({ ...newListing, [f.key]: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid var(--fb-border)',
                    borderRadius: '6px', outline: 'none', fontSize: '15px',
                  }}
                />
              </div>
            ))}
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px', fontSize: '14px' }}>Condition</label>
              <select value={newListing.condition} onChange={e => setNewListing({ ...newListing, condition: e.target.value })}
                style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--fb-border)', borderRadius: '6px', background: 'white', fontSize: '15px' }}
              >
                <option>New</option>
                <option>Used - Like New</option>
                <option>Used - Good</option>
                <option>Used - Fair</option>
              </select>
            </div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: '4px', fontSize: '14px' }}>Add Image URL</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="url" placeholder="https://..."
                  value={newListing.imageUrl}
                  onChange={e => setNewListing({ ...newListing, imageUrl: e.target.value })}
                  style={{ flex: 1, padding: '10px 12px', border: '1px solid var(--fb-border)', borderRadius: '6px', outline: 'none' }}
                />
                <button className="btn-secondary" onClick={() => {
                  if (newListing.imageUrl) setNewListing({ ...newListing, images: [...newListing.images, newListing.imageUrl], imageUrl: '' });
                }}>Add</button>
              </div>
              {newListing.images.length > 0 && (
                <div style={{ display: 'flex', gap: '4px', marginTop: '8px', flexWrap: 'wrap' }}>
                  {newListing.images.map((img, i) => (
                    <div key={i} style={{ position: 'relative' }}>
                      <img src={img} alt="" style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} />
                      <button onClick={() => setNewListing({ ...newListing, images: newListing.images.filter((_, idx) => idx !== i) })}
                        style={{ position: 'absolute', top: '-4px', right: '-4px', background: 'red', color: 'white', borderRadius: '50%', width: '16px', height: '16px', fontSize: '10px' }}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn-primary" onClick={createListing} disabled={!newListing.title || !newListing.price}>Publish</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Marketplace;
