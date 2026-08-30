"use client";

import { motion } from "framer-motion";

interface OrbProps {
  isSpeaking?: boolean;
  isListening?: boolean;
  isThinking?: boolean;
}

export default function Orb({ isSpeaking = false, isListening = false, isThinking = false }: OrbProps) {
  let scaleAnimation = [1, 1.02, 1];
  let boxShadowAnimation = "0 0 20px rgba(255, 255, 255, 0.1)";
  let duration = 3;

  if (isSpeaking) {
    scaleAnimation = [1, 1.25, 1.08, 1.2, 1];
    boxShadowAnimation = "0 0 70px rgba(168, 85, 247, 0.8), 0 0 120px rgba(99, 102, 241, 0.4)";
    duration = 1.2;
  } else if (isThinking) {
    scaleAnimation = [1, 1.1, 1];
    boxShadowAnimation = "0 0 50px rgba(59, 130, 246, 0.7), 0 0 90px rgba(147, 51, 234, 0.4)";
    duration = 0.8;
  } else if (isListening) {
    scaleAnimation = [1, 1.12, 1];
    boxShadowAnimation = "0 0 50px rgba(239, 68, 68, 0.6), 0 0 80px rgba(244, 63, 94, 0.4)";
    duration = 1.5;
  }

  return (
    <div className="flex-center" style={{ height: '220px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div
        animate={{
          scale: isSpeaking ? [1, 1.4, 1] : isListening ? [1, 1.2, 1] : [1, 1.05, 1],
          opacity: isSpeaking || isListening || isThinking ? 0.6 : 0.2
        }}
        transition={{
          repeat: Infinity,
          duration: isThinking ? 1 : duration,
          ease: "easeInOut"
        }}
        style={{
          position: 'absolute',
          width: '160px',
          height: '160px',
          borderRadius: '50%',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          background: isListening 
            ? 'radial-gradient(circle, rgba(239,68,68,0.2) 0%, transparent 70%)'
            : isSpeaking 
              ? 'radial-gradient(circle, rgba(168,85,247,0.25) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />

      <motion.div
        animate={{
          scale: scaleAnimation,
          boxShadow: boxShadowAnimation
        }}
        transition={{
          repeat: Infinity,
          duration: duration,
          ease: "easeInOut"
        }}
        style={{
          width: '130px',
          height: '130px',
          borderRadius: '50%',
          background: isListening 
            ? "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 60%), linear-gradient(135deg, #ef4444, #f43f5e)"
            : isSpeaking
              ? "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 60%), linear-gradient(135deg, #8b5cf6, #ec4899)"
              : isThinking
                ? "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 60%), linear-gradient(135deg, #3b82f6, #8b5cf6)"
                : "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 60%), linear-gradient(135deg, var(--accent-color), #a855f7)",
          position: 'relative'
        }}
      >
        <div style={{
          position: 'absolute',
          inset: '3px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(0,0,0,0.35), rgba(0,0,0,0.1))',
          backdropFilter: 'blur(4px)'
        }} />
      </motion.div>
    </div>
  );
}
