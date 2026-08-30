"use client";

import React, { useState, useEffect } from 'react';
import { getMemories, deleteMemory, exportMemories, Memory } from '@/lib/memory';
import { BrainCircuit, Trash2, Download, Search } from 'lucide-react';

export default function MemoryPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchMemories = async () => {
    const data = await getMemories();
    setMemories(data);
  };

  useEffect(() => {
    fetchMemories();
  }, []);

  const handleDelete = async (id: string) => {
    await deleteMemory(id);
    fetchMemories();
  };

  const filteredMemories = memories.filter(m => 
    m.content.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: '32px', maxWidth: '1000px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <BrainCircuit size={32} color="var(--accent-color)" /> Soul's Memory
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage the facts, preferences, and goals AI Persona remembers about you.</p>
        </div>
        <button className="btn-primary" onClick={exportMemories}>
          <Download size={18} /> Export Data
        </button>
      </header>

      <div style={{ marginBottom: '24px', position: 'relative' }}>
        <input 
          type="text" 
          className="input-glass" 
          placeholder="Search memories..." 
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ paddingLeft: '48px' }}
        />
        <Search size={20} color="var(--text-secondary)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {filteredMemories.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            No memories found. Start chatting to build your profile.
          </div>
        ) : (
          filteredMemories.map(m => (
            <div key={m.id} className="glass-panel" style={{ position: 'relative', padding: '24px' }}>
              <span style={{ 
                position: 'absolute', top: '16px', right: '16px', 
                fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px',
                background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-color)', padding: '4px 8px', borderRadius: '4px'
              }}>
                {m.type}
              </span>
              <p style={{ fontSize: '1rem', marginTop: '12px', marginBottom: '16px', color: 'var(--text-primary)', lineHeight: 1.5, paddingRight: '40px' }}>
                {m.content}
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-glass)', paddingTop: '16px' }}>
                <button 
                  onClick={() => handleDelete(m.id)}
                  style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
                >
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
