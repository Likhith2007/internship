"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Orb from '@/components/Orb';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, RefreshCw, AlertCircle, Send, Settings2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getMemories, Memory } from '@/lib/memory';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default function VoiceChat() {
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const [userSpeech, setUserSpeech] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const [autoListen, setAutoListen] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceIndex, setSelectedVoiceIndex] = useState<number>(0);
  const [textInput, setTextInput] = useState("");

  const recognitionRef = useRef<any>(null);
  const memoriesRef = useRef<Memory[]>([]);
  const conversationHistoryRef = useRef<{ role: string; content: string }[]>([]);
  const startListeningRef = useRef<() => void>(() => {});

  // Fetch memories for context on mount
  useEffect(() => {
    getMemories().then((data) => {
      memoriesRef.current = data;
    });
  }, []);

  // Initialize Speech Synthesis Voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const updateVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      
      // Auto-select a high-quality natural voice if available
      const preferredIndex = availableVoices.findIndex(v => 
        (v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Neural')))
      );
      if (preferredIndex !== -1) {
        setSelectedVoiceIndex(preferredIndex);
      }
    };

    updateVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  // Stop TTS Audio
  const stopAudio = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  // Speak AI text response
  const speakText = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    // Clean markdown/symbols from text before speaking
    const cleanText = text
      .replace(/[\#\*\_\~\`\>\-\+]/g, '')
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
      .trim();

    if (!cleanText) return;

    console.log("🔊 [Voice Mode] Triggering TTS Audio for:", cleanText);

    // Cancel active audio safely & unpause speech synthesis engine
    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch (e) {}

    // Small delay to allow Chrome/browser speech engine to flush previous cancellation
    setTimeout(() => {
      try {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        
        // Dynamically get current fresh voices from browser
        const currentVoices = window.speechSynthesis.getVoices();
        if (currentVoices.length > 0) {
          const matchedVoice = currentVoices[selectedVoiceIndex] || currentVoices.find(v => v.lang.startsWith('en'));
          if (matchedVoice) {
            utterance.voice = matchedVoice;
          }
        }

        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
          console.log("🔊 [Voice Mode] Audio Playback Started!");
          setIsSpeaking(true);
        };

        utterance.onend = () => {
          console.log("🔊 [Voice Mode] Audio Playback Finished!");
          setIsSpeaking(false);
          // If auto-listen is enabled, restart microphone listening after AI finishes speaking
          if (autoListen) {
            setTimeout(() => {
              if (startListeningRef.current) {
                startListeningRef.current();
              }
            }, 600);
          }
        };

        utterance.onerror = (event: any) => {
          // 'canceled' and 'interrupted' occur when user stops speech or speaks new prompt — ignore harmless error log
          if (event.error === 'canceled' || event.error === 'interrupted') {
            setIsSpeaking(false);
            return;
          }
          console.warn('Speech synthesis event:', event.error || event);
          setIsSpeaking(false);
        };

        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        window.speechSynthesis.speak(utterance);
      } catch (e) {
        console.warn('Speech synthesis fallback:', e);
        setIsSpeaking(false);
      }
    }, 80);
  }, [selectedVoiceIndex, autoListen]);

  // Send message to AI model
  const sendToModel = useCallback(async (promptText: string) => {
    if (!promptText.trim()) return;

    setIsThinking(true);
    setErrorMessage(null);
    stopAudio();

    try {
      const newHistory = [
        ...conversationHistoryRef.current,
        { role: 'user', content: promptText }
      ];
      conversationHistoryRef.current = newHistory;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory,
          memories: memoriesRef.current
        })
      });

      if (!res.ok) {
        throw new Error(`API response error (${res.status})`);
      }

      // Read response stream
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullResponse = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          fullResponse += chunk;
          if (fullResponse.trim()) {
            setAiResponse(fullResponse.trim());
          }
        }
      }

      const finalContent = fullResponse.trim();
      console.log("🌐 [Voice Page Response Received]:", finalContent);

      if (finalContent) {
        setAiResponse(finalContent);
        conversationHistoryRef.current.push({ role: 'assistant', content: finalContent });
        setIsThinking(false);
        speakText(finalContent);
      } else {
        setIsThinking(false);
        setErrorMessage("Model returned an empty response. Please try again.");
      }
    } catch (err: any) {
      console.error("Voice chat AI error:", err);
      setIsThinking(false);
      setErrorMessage("Could not reach AI model. Please try again.");
      setAiResponse("I had trouble generating a response. Please check your connection.");
    }
  }, [speakText, stopAudio]);

  // Start Speech Recognition
  const startListening = useCallback(() => {
    stopAudio();
    setErrorMessage(null);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMessage("Speech recognition is not supported in this browser. Try Google Chrome or Edge.");
      return;
    }

    try {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      let finalCapturedText = "";

      recognition.onstart = () => {
        setIsListening(true);
        setUserSpeech("");
      };

      recognition.onresult = (event: any) => {
        let interimText = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalCapturedText += event.results[i][0].transcript;
          } else {
            interimText += event.results[i][0].transcript;
          }
        }
        setUserSpeech(finalCapturedText || interimText);
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition event error:", event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setErrorMessage("Microphone access denied. Please allow mic permissions in your browser.");
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setErrorMessage(`Speech recognition error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        if (finalCapturedText.trim()) {
          sendToModel(finalCapturedText);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error("Failed to start speech recognition:", err);
      setIsListening(false);
      setErrorMessage("Failed to start microphone listening.");
    }
  }, [sendToModel, stopAudio]);

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  // Stop Listening manually
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setIsListening(false);
  }, []);

  // Toggle Mic button action
  const toggleListening = () => {
    if (isSpeaking) {
      stopAudio();
    }
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Handle typed text submission
  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || isThinking) return;
    setUserSpeech(textInput);
    sendToModel(textInput);
    setTextInput("");
  };

  return (
    <div style={{ 
      minHeight: '100%',
      width: '100%', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'flex-start', 
      position: 'relative', 
      overflowY: 'auto',
      padding: '16px 20px 30px 20px',
      maxWidth: '900px',
      margin: '0 auto',
      gap: '12px'
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', zIndex: 10 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '4px 12px', borderRadius: '20px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-glass)', marginBottom: '8px' }}>
          <Sparkles size={14} color="#a855f7" />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
            Real-Time AI Voice Mode
          </span>
        </div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, background: 'linear-gradient(135deg, #fff, var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '4px' }}>
          Interactive Voice Assistant
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', opacity: 0.7 }}>
          Speak naturally. I listen, analyze, and talk back in real-time.
        </p>
      </div>

      {/* Error Alert if any */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 14px',
              borderRadius: '12px',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              fontSize: '0.85rem',
              zIndex: 10
            }}
          >
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Central Interactive Orb Visualizer */}
      <div style={{ position: 'relative', margin: '10px 0 20px 0', zIndex: 10 }}>
        <Orb isSpeaking={isSpeaking} isListening={isListening} isThinking={isThinking} />

        {/* Status Badge below Orb */}
        <div style={{ position: 'absolute', bottom: '-15px', left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
          <span style={{
            fontSize: '0.8rem',
            fontWeight: 600,
            padding: '4px 14px',
            borderRadius: '12px',
            background: isListening 
              ? 'rgba(239, 68, 68, 0.2)' 
              : isThinking 
                ? 'rgba(59, 130, 246, 0.2)' 
                : isSpeaking 
                  ? 'rgba(168, 85, 247, 0.2)' 
                  : 'rgba(255, 255, 255, 0.05)',
            border: `1px solid ${
              isListening ? 'rgba(239, 68, 68, 0.4)' : isThinking ? 'rgba(59, 130, 246, 0.4)' : isSpeaking ? 'rgba(168, 85, 247, 0.4)' : 'var(--border-glass)'
            }`,
            color: isListening ? '#f87171' : isThinking ? '#60a5fa' : isSpeaking ? '#c084fc' : 'var(--text-secondary)'
          }}>
            {isListening ? "🔴 Listening..." : isThinking ? "⚡ Thinking..." : isSpeaking ? "🔊 Speaking..." : "🎙️ Tap Mic to Speak"}
          </span>
        </div>
      </div>

      {/* Primary Microphone & Toolbar Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', zIndex: 10, width: '100%', maxWidth: '600px', marginTop: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {/* Audio Stop / Mute Button */}
          <button
            onClick={stopAudio}
            disabled={!isSpeaking}
            title="Stop Audio Response"
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: isSpeaking ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${isSpeaking ? 'rgba(239, 68, 68, 0.5)' : 'var(--border-glass)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: isSpeaking ? 'pointer' : 'not-allowed',
              opacity: isSpeaking ? 1 : 0.4,
              transition: 'all 0.2s ease'
            }}
          >
            <VolumeX size={20} color={isSpeaking ? '#ef4444' : '#fff'} />
          </button>

          {/* Primary Microphone Button */}
          <button 
            onClick={toggleListening}
            style={{ 
              width: '80px', 
              height: '80px', 
              borderRadius: '50%', 
              background: isListening 
                ? 'linear-gradient(135deg, #ef4444, #f43f5e)' 
                : isSpeaking 
                  ? 'linear-gradient(135deg, #a855f7, #6366f1)'
                  : 'linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05))',
              border: `2px solid ${isListening ? '#ef4444' : isSpeaking ? '#a855f7' : 'rgba(255,255,255,0.25)'}`,
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              cursor: 'pointer', 
              transition: 'all 0.3s ease',
              boxShadow: isListening 
                ? '0 0 35px rgba(239, 68, 68, 0.5)' 
                : isSpeaking 
                  ? '0 0 35px rgba(168, 85, 247, 0.5)'
                  : '0 4px 20px rgba(0,0,0,0.4)'
            }}
          >
            {isListening ? (
              <MicOff size={34} color="#fff" />
            ) : isSpeaking ? (
              <Volume2 size={34} color="#fff" />
            ) : (
              <Mic size={34} color="#fff" />
            )}
          </button>

          {/* Auto-listen toggle */}
          <button
            onClick={() => setAutoListen(!autoListen)}
            title={autoListen ? "Hands-Free Auto Listen: ON" : "Hands-Free Auto Listen: OFF"}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: autoListen ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${autoListen ? 'rgba(99, 102, 241, 0.5)' : 'var(--border-glass)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <RefreshCw size={18} color={autoListen ? '#818cf8' : '#888'} />
          </button>
        </div>

        {/* Text Input Fallback Bar */}
        <form onSubmit={handleTextSubmit} style={{ display: 'flex', gap: '8px', width: '100%' }}>
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Type a message or speak..."
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-glass)',
              color: '#fff',
              outline: 'none',
              fontSize: '0.9rem'
            }}
          />
          <button
            type="submit"
            disabled={!textInput.trim() || isThinking}
            style={{
              padding: '10px 16px',
              borderRadius: '20px',
              background: textInput.trim() ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
              border: 'none',
              color: '#fff',
              cursor: textInput.trim() ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Send size={16} />
          </button>
        </form>

        {/* Voice Selector Settings */}
        {voices.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)', opacity: 0.7 }}>
            <Settings2 size={14} />
            <span>Voice:</span>
            <select
              value={selectedVoiceIndex}
              onChange={(e) => setSelectedVoiceIndex(Number(e.target.value))}
              style={{
                background: 'rgba(0,0,0,0.4)',
                color: '#fff',
                border: '1px solid var(--border-glass)',
                borderRadius: '8px',
                padding: '2px 8px',
                fontSize: '0.78rem',
                outline: 'none',
                maxWidth: '220px'
              }}
            >
              {voices.map((v, i) => (
                <option key={i} value={i}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Live Captions / Subtitles display (Scrollable area) */}
      <div style={{ width: '100%', maxWidth: '650px', zIndex: 10, margin: '10px 0', minHeight: '60px', maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {userSpeech && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ 
              alignSelf: 'flex-end',
              padding: '10px 16px',
              borderRadius: '16px 16px 2px 16px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid var(--border-glass)',
              fontSize: '0.92rem',
              color: 'var(--text-primary)',
              maxWidth: '85%'
            }}
          >
            <span style={{ fontSize: '0.72rem', display: 'block', color: 'var(--text-secondary)', marginBottom: '2px', fontWeight: 600 }}>You</span>
            "{userSpeech}"
          </motion.div>
        )}

        {(aiResponse || isThinking) && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ 
              alignSelf: 'flex-start',
              padding: '12px 18px',
              borderRadius: '16px 16px 16px 2px',
              background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.12), rgba(99, 102, 241, 0.08))',
              border: '1px solid rgba(168, 85, 247, 0.25)',
              fontSize: '0.95rem',
              fontWeight: 400,
              color: '#f3f4f6',
              lineHeight: 1.5,
              maxWidth: '90%',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
            }}
          >
            <span style={{ fontSize: '0.72rem', display: 'block', color: '#c084fc', marginBottom: '4px', fontWeight: 600 }}>AI Persona</span>
            {isThinking && !aiResponse ? (
              <span style={{ fontStyle: 'italic', opacity: 0.8 }}>Formulating vocal response...</span>
            ) : (
              aiResponse
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
