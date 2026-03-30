import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io, Socket } from 'socket.io-client';
import api from '../utils/api';

const SOCKET_URL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:3001';

const Messages = () => {
  const { user, token } = useAuth();
  const location = useLocation();
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConv, setActiveConv] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageText, setMessageText] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [typing, setTyping] = useState(false);
  const [typingUserId, setTypingUserId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<any>(null);

  useEffect(() => {
    // Connect socket
    const s = io(`${SOCKET_URL}/chat`, {
      auth: { token },
      transports: ['websocket'],
    });

    s.on('new_message', (msg: any) => {
      setMessages(prev => [...prev, msg]);
      setConversations(prev => prev.map(c =>
        c._id === msg.conversation ? { ...c, lastMessage: msg } : c
      ));
    });

    s.on('user_typing', (data: any) => {
      if (data.userId !== user?._id) setTypingUserId(data.userId);
    });

    s.on('user_stop_typing', () => setTypingUserId(null));

    setSocket(s);
    return () => { s.disconnect(); };
  }, [token]);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    // Handle ?user= query param to open DM
    const params = new URLSearchParams(location.search);
    const userId = params.get('user');
    if (userId) {
      openDM(userId);
    }
  }, [location.search]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data);
    } catch {}
  };

  const openDM = async (userId: string) => {
    try {
      const res = await api.post(`/messages/conversations/direct/${userId}`);
      const conv = res.data;
      setActiveConv(conv);
      socket?.emit('join_conversation', { conversationId: conv._id });
      fetchMessages(conv._id);
      if (!conversations.find(c => c._id === conv._id)) {
        setConversations(prev => [conv, ...prev]);
      }
    } catch {}
  };

  const selectConversation = (conv: any) => {
    if (activeConv) {
      socket?.emit('leave_conversation', { conversationId: activeConv._id });
    }
    setActiveConv(conv);
    socket?.emit('join_conversation', { conversationId: conv._id });
    fetchMessages(conv._id);
    api.post(`/messages/conversations/${conv._id}/read`);
  };

  const fetchMessages = async (convId: string) => {
    try {
      const res = await api.get(`/messages/conversations/${convId}/messages`);
      setMessages(res.data);
    } catch {}
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConv) return;
    const content = messageText;
    setMessageText('');

    if (socket) {
      socket.emit('send_message', {
        conversationId: activeConv._id,
        content,
        type: 'text',
      });
    } else {
      try {
        const res = await api.post(`/messages/conversations/${activeConv._id}/messages`, { content });
        setMessages(prev => [...prev, res.data]);
      } catch {}
    }
  };

  const handleTyping = () => {
    if (!typing && socket && activeConv) {
      setTyping(true);
      socket.emit('typing', { conversationId: activeConv._id });
    }
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setTyping(false);
      socket?.emit('stop_typing', { conversationId: activeConv._id });
    }, 2000);
  };

  const getConvName = (conv: any) => {
    if (conv.isGroup) return conv.groupName;
    const other = conv.participants?.find((p: any) => p._id !== user?._id);
    return other ? `${other.firstName} ${other.lastName}` : 'Unknown';
  };

  const getConvAvatar = (conv: any) => {
    if (conv.isGroup) return conv.groupAvatar || 'https://i.pravatar.cc/150?img=10';
    const other = conv.participants?.find((p: any) => p._id !== user?._id);
    return other?.avatar || 'https://i.pravatar.cc/150';
  };

  const timeAgo = (date: string) => {
    if (!date) return '';
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'now';
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  };

  return (
    <div style={{
      paddingTop: '56px', height: '100vh', display: 'flex',
      background: 'white', maxWidth: '1440px', margin: '0 auto',
    }}>
      {/* Conversation List */}
      <div style={{
        width: '360px', borderRight: '1px solid var(--fb-border)',
        display: 'flex', flexDirection: 'column', flexShrink: 0,
      }}>
        <div style={{ padding: '16px 16px 8px', borderBottom: '1px solid var(--fb-border)' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Chats</h2>
          <input
            type="text"
            placeholder="Search Messenger"
            style={{
              width: '100%', padding: '8px 12px', background: 'var(--fb-gray)',
              border: 'none', borderRadius: '20px', outline: 'none', fontSize: '15px',
            }}
          />
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {conversations.map(conv => (
            <div
              key={conv._id}
              onClick={() => selectConversation(conv)}
              style={{
                display: 'flex', gap: '12px', padding: '8px 16px', cursor: 'pointer',
                background: activeConv?._id === conv._id ? '#e7f3ff' : 'transparent',
                alignItems: 'center',
              }}
              onMouseEnter={e => { if (activeConv?._id !== conv._id) e.currentTarget.style.background = 'var(--fb-hover)'; }}
              onMouseLeave={e => { if (activeConv?._id !== conv._id) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <img src={getConvAvatar(conv)} alt="" className="avatar avatar-lg" />
                <div style={{
                  position: 'absolute', bottom: '2px', right: '2px',
                  width: '12px', height: '12px', background: 'var(--fb-green)',
                  borderRadius: '50%', border: '2px solid white',
                }} />
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600, fontSize: '15px' }}>{getConvName(conv)}</span>
                  <span style={{ fontSize: '12px', color: 'var(--fb-text-secondary)', flexShrink: 0 }}>
                    {timeAgo(conv.lastMessage?.createdAt || conv.updatedAt)}
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--fb-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {conv.lastMessage?.content || 'Start a conversation'}
                </p>
              </div>
            </div>
          ))}
          {conversations.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--fb-text-secondary)', padding: '24px' }}>
              No conversations yet. Visit someone's profile to start chatting!
            </p>
          )}
        </div>
      </div>

      {/* Chat Area */}
      {activeConv ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Chat header */}
          <div style={{
            padding: '12px 16px', borderBottom: '1px solid var(--fb-border)',
            display: 'flex', alignItems: 'center', gap: '12px',
          }}>
            <div style={{ position: 'relative' }}>
              <img src={getConvAvatar(activeConv)} alt="" className="avatar avatar-md" />
              <div style={{
                position: 'absolute', bottom: '0', right: '0',
                width: '10px', height: '10px', background: 'var(--fb-green)',
                borderRadius: '50%', border: '2px solid white',
              }} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '15px' }}>{getConvName(activeConv)}</div>
              <div style={{ fontSize: '12px', color: 'var(--fb-green)' }}>Active now</div>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
            {messages.map((msg: any) => {
              const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
              return (
                <div key={msg._id} style={{
                  display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start',
                  marginBottom: '8px', gap: '8px', alignItems: 'flex-end',
                }}>
                  {!isMe && (
                    <img src={msg.sender?.avatar || 'https://i.pravatar.cc/150'} alt="" className="avatar avatar-sm" />
                  )}
                  <div style={{
                    maxWidth: '60%', padding: '10px 14px', borderRadius: isMe ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                    background: isMe ? 'var(--fb-blue)' : 'var(--fb-gray)',
                    color: isMe ? 'white' : 'var(--fb-text)',
                    fontSize: '15px',
                  }}>
                    {msg.content}
                  </div>
                  {isMe && (
                    <img src={user?.avatar} alt="" className="avatar avatar-sm" />
                  )}
                </div>
              );
            })}
            {typingUserId && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div style={{ background: 'var(--fb-gray)', borderRadius: '20px', padding: '12px 16px' }}>
                  <span style={{ display: 'flex', gap: '4px' }}>
                    <span style={{ animation: 'bounce 1s infinite', display: 'inline-block' }}>•</span>
                    <span style={{ animation: 'bounce 1s 0.2s infinite', display: 'inline-block' }}>•</span>
                    <span style={{ animation: 'bounce 1s 0.4s infinite', display: 'inline-block' }}>•</span>
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form onSubmit={sendMessage} style={{
            padding: '12px 16px', borderTop: '1px solid var(--fb-border)',
            display: 'flex', gap: '8px', alignItems: 'center',
          }}>
            <button type="button" style={{ fontSize: '22px', color: 'var(--fb-blue)' }}>➕</button>
            <button type="button" style={{ fontSize: '22px', color: 'var(--fb-blue)' }}>🖼️</button>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: 'var(--fb-gray)', borderRadius: '20px', padding: '0 12px' }}>
              <input
                type="text"
                placeholder="Aa"
                value={messageText}
                onChange={e => { setMessageText(e.target.value); handleTyping(); }}
                style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', padding: '8px 0', fontSize: '15px' }}
              />
              <button type="button" style={{ fontSize: '20px' }}>😊</button>
            </div>
            {messageText.trim() ? (
              <button type="submit" style={{ fontSize: '22px', color: 'var(--fb-blue)' }}>➤</button>
            ) : (
              <button type="button" style={{ fontSize: '22px', color: 'var(--fb-blue)' }}>👍</button>
            )}
          </form>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--fb-text-secondary)' }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>💬</div>
          <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--fb-text)', marginBottom: '8px' }}>Your messages</h3>
          <p>Send private messages to friends</p>
        </div>
      )}
    </div>
  );
};

export default Messages;
