import React, { useState } from 'react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function AIAssistantPage() {
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am the PerfumeHub Pre-Trained AI Intent Assistant. Ask me things like "floral perfume for women under $130", "gift for my mother", or "do you accept cash on delivery?"',
      products: [],
    },
  ]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userText = message;
    setMessage('');
    setHistory((prev) => [...prev, { role: 'user', text: userText }]);

    const res = await api.post('/ai/intent', { message: userText });
    const data = res.data.data;

    setHistory((prev) => [
      ...prev,
      {
        role: 'assistant',
        text: data.reply,
        intent: data.intent,
        confidence: data.confidence,
        products: data.recommendations || [],
      },
    ]);
  };

  return (
    <div className="container" style={{ maxWidth: 920, padding: '28px 20px 48px' }}>
      <h1 style={{ marginBottom: 12 }}>AI Fragrance & Intent Assistant</h1>
      <p style={{ color: '#666', marginBottom: 20 }}>
        Powered by our pre-trained NLP intent classifier to understand your scent preferences, budget, and questions.
      </p>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 20, minHeight: 340 }}>
        {history.map((item, idx) => (
          <div
            key={idx}
            style={{
              alignSelf: item.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%',
              background: item.role === 'user' ? '#1d4ed8' : '#f4f7fc',
              color: item.role === 'user' ? '#fff' : '#111827',
              padding: '12px 16px',
              borderRadius: 12,
              border: '1px solid #dbe4f3',
            }}
          >
            {item.intent && (
              <div style={{ fontSize: '0.75rem', color: '#1e3a8a', marginBottom: 4, fontWeight: 700 }}>
                Detected Intent: {item.intent} ({Math.round(item.confidence * 100)}% confidence)
              </div>
            )}
            <p>{item.text}</p>
            {item.products && item.products.length > 0 && (
              <div className="grid-4" style={{ marginTop: 12 }}>
                {item.products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} style={{ display: 'flex', gap: 10 }}>
        <input
          className="input"
          placeholder="Ask about floral scents, gifts, budget under $100, or COD..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Send</button>
      </form>
    </div>
  );
}
