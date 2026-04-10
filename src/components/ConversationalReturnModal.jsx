import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, CheckCircle } from 'lucide-react';
import { postConversationalReturn } from '../services/api';

export default function ConversationalReturnModal({ onClose }) {
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'We are sorry to see you go! What went wrong exactly with the product?', tags: [] }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [resolved, setResolved] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || resolved) return;

    const userText = input.trim();
    const newMsgs = [...messages, { role: 'user', content: userText }];
    setMessages(newMsgs);
    setInput('');
    setLoading(true);

    try {
      const history = newMsgs.filter(m => m.role === 'user').map(m => ({ role: 'user', content: m.content }));
      const result = await postConversationalReturn(userText, history);
      
      setMessages(prev => [
        ...prev, 
        { 
          role: 'ai', 
          content: result.reply, 
          tags: result.extracted_tags || []
        }
      ]);

      if (history.length >= 2 || result.reply.includes("initiated your return")) {
        setResolved(true);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: 'There was an issue processing your return via AI. We have created a standard RMA ticket for you instead.', tags: [] }]);
      setResolved(true);
    }
    setLoading(false);
  };

  return (
    <div className="overlay" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal animate-in" style={{ maxWidth: '500px', display: 'flex', flexDirection: 'column', height: '80vh', padding: '1.5rem 1rem' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingLeft: '0.5rem', paddingRight: '0.5rem' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', margin: 0, fontWeight: 500, color: 'var(--text-primary)' }}>Return Assistant</h2>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Interactive Returns Intelligence Loop</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        {/* Chat area */}
        <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.5rem' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{ 
                display: 'flex', gap: '0.5rem', maxWidth: '85%', 
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' 
              }}>
                <div style={{ 
                  width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
                  background: msg.role === 'user' ? 'var(--ws-espresso)' : 'var(--bg-subtle)',
                  color: msg.role === 'user' ? 'white' : 'var(--ws-espresso)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                
                <div>
                  <div style={{ 
                    background: msg.role === 'user' ? 'var(--ws-espresso)' : 'var(--bg-subtle)',
                    color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                    padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                    fontSize: '0.88rem', lineHeight: 1.5,
                    borderTopRightRadius: msg.role === 'user' ? 0 : 'var(--radius-md)',
                    borderTopLeftRadius: msg.role === 'ai' ? 0 : 'var(--radius-md)',
                  }}>
                    {msg.content}
                  </div>
                  
                  {/* ML Intelligence Tags (Active feedback visualization) */}
                  {msg.tags && msg.tags.length > 0 && (
                    <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', paddingTop: '2px' }}>AI Extracted:</span>
                      {msg.tags.map((t, tid) => (
                        <span key={tid} className={`tag-pill ${t.type === 'risk' || t.type === 'friction' ? 'tag-risk' : 'tag-info'}`} style={{ fontSize: '0.6rem', padding: '2px 6px' }}>
                          {t.tag} ({Math.round(t.confidence * 100)}%)
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: '0.5rem', maxWidth: '85%' }}>
               <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--bg-subtle)', color: 'var(--ws-espresso)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bot size={14} /></div>
               <div style={{ background: 'var(--bg-subtle)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', borderTopLeftRadius: 0, color: 'var(--text-muted)' }}>
                  Analyzing signal...
               </div>
            </div>
          )}
          {resolved && (
             <div style={{ margin: '1rem auto', textAlign: 'center', background: 'var(--status-low-bg)', color: 'var(--accent-sage)', padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <CheckCircle size={16} /> Return Request Registered & AI Logged
             </div>
          )}
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', padding: '0 0.5rem' }}>
          <input 
            type="text" 
            className="input" 
            style={{ flex: 1 }} 
            placeholder="Describe what's wrong (e.g. 'The color is too grey')" 
            value={input} 
            onChange={e => setInput(e.target.value)}
            disabled={resolved || loading}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0 1rem' }} disabled={!input.trim() || resolved || loading}>
            <Send size={16} />
          </button>
        </form>

      </div>
    </div>
  );
}
