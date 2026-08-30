"use client";

import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Target, CheckCircle2, TrendingUp, Calendar, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const { user } = useAuth();
  const [goals] = useState([
    { id: 1, title: 'Learn French', progress: 45, total: 100 },
    { id: 2, title: 'Meditate Daily', progress: 12, total: 30 },
    { id: 3, title: 'Read 12 Books', progress: 4, total: 12 },
  ]);

  const [habits, setHabits] = useState([
    { id: 1, title: 'Morning Run', completed: true },
    { id: 2, title: 'Journaling', completed: false },
    { id: 3, title: 'Drink Water (2L)', completed: false },
  ]);

  const toggleHabit = (id: number) => {
    setHabits(habits.map(h => h.id === id ? { ...h, completed: !h.completed } : h));
  };

  return (
    <div style={{ padding: '32px', maxWidth: '1000px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '8px' }}>Welcome back, {user?.name}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Here's a summary of your journey so far.</p>
        </div>
        <Link href="/chat" style={{ textDecoration: 'none' }}>
          <button className="btn-primary">
            Chat with AI Persona <ArrowRight size={18} />
          </button>
        </Link>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '10px', borderRadius: '12px' }}>
              <TrendingUp size={24} color="#6366f1" />
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Weekly Progress</h2>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, margin: '8px 0' }}>85%</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>You're on a 5-day streak. Keep it up!</p>
        </div>

        <div className="glass-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '10px', borderRadius: '12px' }}>
              <Target size={24} color="#10b981" />
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Active Goals</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {goals.map(goal => (
              <div key={goal.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '8px' }}>
                  <span>{goal.title}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{goal.progress} / {goal.total}</span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(goal.progress / goal.total) * 100}%`, background: 'var(--accent-gradient)', borderRadius: '3px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-panel" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: 'rgba(168, 85, 247, 0.1)', padding: '10px', borderRadius: '12px' }}>
              <Calendar size={24} color="#a855f7" />
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Today's Habits</h2>
          </div>
          <Link href="/journal" style={{ color: 'var(--accent-color)', fontSize: '0.9rem', textDecoration: 'none' }}>View Journal</Link>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {habits.map(habit => (
            <div 
              key={habit.id} 
              onClick={() => toggleHabit(habit.id)}
              style={{ 
                display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '12px', 
                background: habit.completed ? 'rgba(16, 185, 129, 0.05)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${habit.completed ? 'rgba(16, 185, 129, 0.2)' : 'var(--border-glass)'}`,
                cursor: 'pointer', transition: 'all 0.2s ease'
              }}
            >
              <div style={{ color: habit.completed ? '#10b981' : 'var(--border-glass)' }}>
                <CheckCircle2 size={24} fill={habit.completed ? '#10b981' : 'transparent'} color={habit.completed ? '#fff' : 'currentColor'} />
              </div>
              <span style={{ fontSize: '1rem', textDecoration: habit.completed ? 'line-through' : 'none', color: habit.completed ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                {habit.title}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
