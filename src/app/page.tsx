import React from 'react';
import Link from 'next/link';
import { ArrowRight, BrainCircuit, Mic, Lock, Sparkles } from 'lucide-react';

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-dark)', display: 'flex', flexDirection: 'column' }}>
      
      {/* Navigation */}
      <nav style={{ padding: '24px 5%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 12px #10b981' }} />
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '-0.5px' }} className="heading-gradient">AI Persona</h1>
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Link href="/auth/login" style={{ textDecoration: 'none' }}>
            <button style={{ background: 'transparent', border: '1px solid var(--border-glass)', color: '#fff', padding: '10px 20px', borderRadius: '999px', cursor: 'pointer' }} className="glass-panel hover-text-primary">
              Login
            </button>
          </Link>
          <Link href="/auth/register" style={{ textDecoration: 'none' }}>
            <button className="btn-primary" style={{ padding: '10px 24px' }}>
              Get Started
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 5%', textAlign: 'center', position: 'relative' }}>
        
        {/* Background glow */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)', filter: 'blur(40px)', zIndex: 0, pointerEvents: 'none' }} />
        
        <div style={{ zIndex: 1, maxWidth: '800px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: '999px', color: '#818cf8', fontSize: '0.85rem', fontWeight: 600, marginBottom: '24px' }}>
            <Sparkles size={14} /> AI that truly remembers you
          </div>
          <h1 style={{ fontSize: '4.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '24px', letterSpacing: '-2px' }}>
            Not for your mind.<br />
            <span className="heading-gradient">For your soul.</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '40px', maxWidth: '600px', margin: '0 auto 40px auto', lineHeight: 1.6 }}>
            An intelligent companion that listens, remembers, understands, and guides you throughout life. Build habits, track goals, and reflect on your journey.
          </p>
          <Link href="/auth/register" style={{ textDecoration: 'none' }}>
            <button className="btn-primary" style={{ fontSize: '1.1rem', padding: '16px 32px' }}>
              Begin Your Journey <ArrowRight size={20} />
            </button>
          </Link>
        </div>

        {/* Feature grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', width: '100%', maxWidth: '1000px', marginTop: '80px', zIndex: 1, textAlign: 'left' }}>
          <div className="glass-panel">
            <BrainCircuit size={28} color="#6366f1" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>Soul's Memory</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>AI Persona remembers facts, goals, and preferences indefinitely, creating a truly personalized bond.</p>
          </div>
          <div className="glass-panel">
            <Mic size={28} color="#a855f7" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>Immersive Voice</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Engage in deep, hands-free conversations with our premium voice visualization mode.</p>
          </div>
          <div className="glass-panel">
            <Lock size={28} color="#10b981" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>Total Privacy</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>You own your memories. Export or delete your entire conversation history at any time.</p>
          </div>
        </div>
      </main>

    </div>
  );
}
