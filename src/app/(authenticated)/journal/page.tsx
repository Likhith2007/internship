"use client";

import React, { useState } from 'react';
import { PenTool, Calendar, BookOpen, Plus } from 'lucide-react';

export default function Journal() {
  const [entries, setEntries] = useState([
    { id: 1, date: '2026-07-25', content: 'Started using AI Persona today. It feels like a real step towards better tracking my daily goals and understanding myself.' },
    { id: 2, date: '2026-07-24', content: 'Felt a bit overwhelmed with the project, but breaking it down into smaller steps really helped.' },
  ]);

  const [newEntry, setNewEntry] = useState('');

  const handleAddEntry = () => {
    if (newEntry.trim()) {
      setEntries([
        { id: Date.now(), date: new Date().toISOString().split('T')[0], content: newEntry },
        ...entries
      ]);
      setNewEntry('');
    }
  };

  return (
    <div style={{ padding: '32px', maxWidth: '800px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <BookOpen size={32} color="var(--accent-color)" /> Journal
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Reflect on your thoughts and track your habits.</p>
        </div>
      </header>

      <div className="glass-panel" style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <PenTool size={20} color="var(--text-secondary)" /> New Entry
        </h2>
        <textarea 
          className="input-glass"
          style={{ minHeight: '120px', resize: 'vertical', marginBottom: '16px', padding: '16px' }}
          placeholder="What's on your mind today?"
          value={newEntry}
          onChange={e => setNewEntry(e.target.value)}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn-primary" onClick={handleAddEntry} disabled={!newEntry.trim()}>
            <Plus size={18} /> Save Entry
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 600, borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>Previous Entries</h2>
        
        {entries.map(entry => (
          <div key={entry.id} className="glass-panel" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '12px' }}>
              <Calendar size={16} /> {entry.date}
            </div>
            <p style={{ lineHeight: 1.7, fontSize: '1rem', color: 'var(--text-primary)' }}>
              {entry.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
