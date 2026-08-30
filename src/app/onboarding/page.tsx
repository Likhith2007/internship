"use client";

import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Onboarding() {
  const { user, completeOnboarding } = useAuth();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(user?.name || '');
  const [goals, setGoals] = useState<string[]>([]);
  
  const goalOptions = [
    "Improve Mental Health",
    "Boost Productivity",
    "Learn New Skills",
    "Better Habit Tracking",
    "Personal Growth",
    "Just want to chat"
  ];

  const toggleGoal = (goal: string) => {
    setGoals(prev => prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]);
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else finishOnboarding();
  };

  const finishOnboarding = () => {
    // In a real app we'd save goals to the user profile
    completeOnboarding(name);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-dark)' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
        
        {/* Progress bar */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '40px' }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ height: '4px', flex: 1, borderRadius: '2px', background: i <= step ? 'var(--accent-color)' : 'var(--border-glass)', transition: 'background 0.3s ease' }} />
          ))}
        </div>

        <div style={{ flex: 1, position: 'relative' }}>
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 600, marginBottom: '8px' }}>What should I call you?</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>Let's start by getting to know each other.</p>
                <input 
                  type="text" 
                  className="input-glass" 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  placeholder="Your preferred name" 
                  autoFocus
                />
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 600, marginBottom: '8px' }}>What brings you here?</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>Select the areas you'd like to focus on. We can adapt later.</p>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {goalOptions.map(goal => (
                    <div 
                      key={goal}
                      onClick={() => toggleGoal(goal)}
                      style={{
                        padding: '12px', borderRadius: '12px', border: `1px solid ${goals.includes(goal) ? 'var(--accent-color)' : 'var(--border-glass)'}`,
                        background: goals.includes(goal) ? 'var(--accent-glow)' : 'transparent',
                        cursor: 'pointer', fontSize: '0.9rem', textAlign: 'center', transition: 'all 0.2s ease'
                      }}
                    >
                      {goal}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} style={{ textAlign: 'center', paddingTop: '20px' }}>
                <CheckCircle size={64} color="var(--accent-color)" style={{ margin: '0 auto 24px auto' }} />
                <h2 style={{ fontSize: '1.8rem', fontWeight: 600, marginBottom: '8px' }}>You're all set, {name}!</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>I'm calibrating your persona. Ready to begin your journey?</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '40px' }}>
          <button 
            className="btn-primary" 
            onClick={handleNext}
            disabled={step === 1 && !name.trim()}
          >
            {step === 3 ? 'Go to Dashboard' : 'Next Step'} <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
