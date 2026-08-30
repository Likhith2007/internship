"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, MessageSquare, Mic, BookOpen, BrainCircuit, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Chat', href: '/chat', icon: MessageSquare },
    { name: 'Voice Mode', href: '/chat/voice', icon: Mic },
    { name: 'Journal & Habits', href: '/journal', icon: BookOpen },
    { name: "Soul's Memory", href: '/memory', icon: BrainCircuit },
  ];

  return (
    <motion.aside 
      initial={false}
      animate={{ width: isCollapsed ? 80 : 260 }}
      className="sidebar glass-panel" 
      style={{ height: '100vh', display: 'flex', flexDirection: 'column', borderRadius: '0', borderLeft: 'none', borderTop: 'none', borderBottom: 'none', position: 'relative', overflow: 'visible', zIndex: 50 }}
    >
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        style={{ position: 'absolute', right: '-12px', top: '32px', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg-card)', border: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)', zIndex: 60 }}
        className="hover-text-primary"
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden', whiteSpace: 'nowrap' }}>
        <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 10px #10b981', flexShrink: 0 }} />
        <AnimatePresence>
          {!isCollapsed && (
            <motion.h1 
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              style={{ fontSize: '1.2rem', fontWeight: 700, letterSpacing: '-0.5px', margin: 0 }} 
              className="heading-gradient"
            >
              AI Persona
            </motion.h1>
          )}
        </AnimatePresence>
      </div>

      <nav style={{ flex: 1, padding: '0 12px', display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '24px' }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href} style={{ textDecoration: 'none' }}>
              <div 
                className={`sidebar-item ${isActive ? 'active' : ''}`}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: isCollapsed ? '12px' : '12px 16px', borderRadius: '12px',
                  color: isActive ? '#fff' : 'var(--text-secondary)',
                  background: isActive ? 'var(--accent-glow)' : 'transparent',
                  border: isActive ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid transparent',
                  transition: 'all 0.2s ease',
                  fontWeight: isActive ? 600 : 500,
                  justifyContent: isCollapsed ? 'center' : 'flex-start',
                  overflow: 'hidden', whiteSpace: 'nowrap'
                }}
                title={isCollapsed ? item.name : undefined}
              >
                <item.icon size={20} color={isActive ? 'var(--accent-color)' : 'currentColor'} style={{ flexShrink: 0 }} />
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span 
                      initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }}
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: '24px 12px', borderTop: '1px solid var(--border-glass)', display: 'flex', flexDirection: 'column', alignItems: isCollapsed ? 'center' : 'stretch', overflow: 'hidden', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', padding: '0 12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', flexShrink: 0 }}>
            {user?.name?.charAt(0) || 'U'}
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user?.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Premium Plan</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button 
          onClick={logout}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '0.9rem', padding: isCollapsed ? '8px' : '8px 12px', width: '100%', justifyContent: isCollapsed ? 'center' : 'flex-start' }}
          className="hover-text-primary"
          title={isCollapsed ? 'Sign Out' : undefined}
        >
          <LogOut size={18} style={{ flexShrink: 0 }} /> 
          <AnimatePresence>
            {!isCollapsed && <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }}>Sign Out</motion.span>}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
