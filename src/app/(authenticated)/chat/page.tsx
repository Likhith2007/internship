"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, Send, StopCircle, User, Bot, Settings, X, Download, Trash2, Plus, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react";
import { useChat } from "@ai-sdk/react";
import { motion, AnimatePresence } from "framer-motion";
import { getMemories, addMemory, deleteMemory, exportMemories, Memory } from "@/lib/memory";
import { useAuth } from "@/lib/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const fetchMemories = async () => {
    const data = await getMemories();
    setMemories(data);
  };

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations');
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchMemories();
    fetchConversations();
  }, []);

  const { messages, sendMessage, setMessages, status } = useChat({
    api: '/api/chat',
    body: { conversationId: activeConversationId }
  } as any);

  const isLoading = (status as any) === 'in_progress' || (status as any) === 'streaming' || (status as any) === 'submitted';

  const loadConversation = async (id: string) => {
    try {
      const res = await fetch(`/api/conversations/${id}`);
      if (res.ok) {
        const data = await res.json();
        setActiveConversationId(data._id);
        
        // Map messages to Vercel AI SDK format
        const formattedMessages = data.messages.map((m: any) => ({
          id: m._id,
          role: m.role,
          content: m.content
        }));
        setMessages(formattedMessages);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const createNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
  };

  const deleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
      if (res.ok) {
        if (activeConversationId === id) createNewChat();
        fetchConversations();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Watch messages for tool invocations
  useEffect(() => {
    const handleToolInvocations = async () => {
      if (messages.length === 0) return;
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant' && (lastMessage as any).toolInvocations) {
        let memoryAdded = false;
        for (const tool of (lastMessage as any).toolInvocations) {
          if (tool.toolName === 'saveMemory') {
            const { type, content } = tool.args as any;
            const currentMemories = await getMemories();
            if (!currentMemories.some((m: Memory) => m.content === content)) {
              await addMemory(content, type); 
              memoryAdded = true;
            }
          }
        }
        if (memoryAdded) fetchMemories();
      }
    };
    handleToolInvocations();
  }, [messages]);

  const [input, setInput] = useState("");
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value);
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim()) {
      let currentId = activeConversationId;
      
      // If no active chat, create one in the backend first
      if (!currentId) {
        try {
          const res = await fetch('/api/conversations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: input.slice(0, 30) + '...' })
          });
          if (res.ok) {
            const data = await res.json();
            currentId = data._id;
            setActiveConversationId(currentId);
            fetchConversations(); // refresh sidebar
          }
        } catch (err) {
          console.error(err);
        }
      }

      const memoryString = memories.length > 0 ? `\n\n[System Info: User Memories: ${memories.map(m => m.content).join(', ')}]` : '';
      
      // Use sendMessage to send the message, passing conversationId inside it to ensure backend gets it even before React state updates useChat's body
      sendMessage({ role: 'user', content: input + memoryString, conversationId: currentId } as any);
      setInput("");
    }
  };
  
  const [isListening, setIsListening] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result) => result.transcript)
          .join('');
        handleInputChange({ target: { value: transcript } } as any);
      };
      recognitionRef.current = recognition;
    }
  }, [handleInputChange]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
  };

  const handleDeleteMemory = async (id: string) => {
    await deleteMemory(id);
    fetchMemories();
  };

  const renderMessageContent = (m: any) => {
    let contentText = m.content || m.text || '';
    if (!contentText && Array.isArray(m.parts)) {
      const textPart = m.parts.find((p: any) => p.type === 'text');
      if (textPart) {
        contentText = textPart.text;
      }
    }
    return contentText.split('\n\n[System Info:')[0];
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', position: 'relative' }}>
      {/* History Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="glass-panel"
            style={{ borderRadius: 0, borderTop: 'none', borderBottom: 'none', borderLeft: 'none', display: 'flex', flexDirection: 'column', padding: '16px 0', zIndex: 40, position: 'relative' }}
          >
            <div style={{ padding: '0 16px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Chat History</h2>
            </div>
            
            <div style={{ padding: '0 16px', marginBottom: '16px' }}>
              <button 
                onClick={createNewChat}
                className="btn-primary" 
                style={{ width: '100%', padding: '10px', fontSize: '0.9rem', justifyContent: 'center' }}
              >
                <Plus size={16} /> New Chat
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px', padding: '0 12px' }}>
              {conversations.map(conv => (
                <div 
                  key={conv._id}
                  onClick={() => loadConversation(conv._id)}
                  style={{
                    padding: '10px 12px', borderRadius: '8px', cursor: 'pointer',
                    background: activeConversationId === conv._id ? 'rgba(255,255,255,0.1)' : 'transparent',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    border: activeConversationId === conv._id ? '1px solid rgba(255,255,255,0.05)' : '1px solid transparent'
                  }}
                  className="hover-text-primary"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                    <MessageSquare size={14} color="var(--text-secondary)" />
                    <span style={{ fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {conv.title}
                    </span>
                  </div>
                  <Trash2 size={14} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={(e) => deleteConversation(conv._id, e)} />
                </div>
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <main style={{ flex: 1, height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-dark)', position: 'relative' }}>
        
        {/* Toggle Button for Chat History */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          style={{ position: 'absolute', left: isSidebarOpen ? '-12px' : '16px', top: '32px', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--bg-card)', border: '1px solid var(--border-glass)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)', zIndex: 60, transition: 'left 0.3s' }}
          className="hover-text-primary"
        >
          {isSidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>

        {/* Header */}
        <header className="glass-panel" style={{ margin: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', borderRadius: '999px', flexShrink: 0, zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: isSidebarOpen ? '0' : '24px', transition: 'margin-left 0.3s' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 8px #10b981' }} />
            <h1 style={{ fontSize: '1.2rem', fontWeight: 600, letterSpacing: '-0.5px' }} className="heading-gradient">AI Persona</h1>
          </div>
          <div style={{ display: 'flex', gap: '16px', color: 'var(--text-secondary)' }}>
            <Settings size={20} style={{ cursor: 'pointer', transition: 'color 0.2s' }} onClick={() => setShowSettings(true)} className="hover-text-primary" />
          </div>
        </header>

        {/* Main chat area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px 16px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ maxWidth: '800px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '20px' }}>
            {messages.length === 0 ? (
              <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-secondary)', marginTop: '20vh' }}>
                <Bot size={48} color="var(--accent-color)" style={{ margin: '0 auto 16px auto', opacity: 0.8 }} />
                <p style={{ fontSize: '1.2rem', marginBottom: '8px', color: 'var(--text-primary)', fontWeight: 500 }}>How can I help you today?</p>
                <p style={{ fontSize: '0.95rem', opacity: 0.7 }}>I'm here to listen, remember, and guide you.</p>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {messages.map((m) => (
                  <motion.div 
                    key={m.id} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ 
                      display: 'flex', gap: '16px', alignItems: 'flex-start',
                      flexDirection: m.role === 'user' ? 'row-reverse' : 'row',
                      width: '100%'
                    }}
                  >
                    <div style={{ 
                      width: '36px', height: '36px', borderRadius: '50%', 
                      background: m.role === 'user' ? 'rgba(255,255,255,0.1)' : 'var(--accent-glow)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: '1px solid var(--border-glass)', flexShrink: 0
                    }}>
                      {m.role === 'user' ? <User size={18} color="#fff" /> : <Bot size={18} color="#fff" />}
                    </div>
                    <div className="glass-panel" style={{ 
                      padding: '16px 20px', maxWidth: '85%', 
                      borderRadius: m.role === 'user' ? '20px 4px 20px 20px' : '4px 20px 20px 20px',
                      background: m.role === 'user' ? 'rgba(255,255,255,0.08)' : 'var(--bg-card)',
                      border: m.role === 'user' ? '1px solid rgba(255,255,255,0.1)' : '1px solid var(--border-glass)'
                    }}>
                      <p style={{ fontSize: '0.95rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                        {renderMessageContent(m)}
                      </p>
                      {((m as any).toolInvocations) && ((m as any).toolInvocations).map((tool: any) => (
                        tool.toolName === 'saveMemory' && (
                          <div key={tool.toolCallId} style={{ marginTop: '12px', padding: '8px 12px', background: 'rgba(16, 185, 129, 0.1)', borderLeft: '2px solid #10b981', borderRadius: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            <span style={{ color: '#10b981', fontWeight: 600 }}>Memory Saved: </span>
                            {(tool.args as any).content}
                          </div>
                        )
                      ))}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
            <div ref={messagesEndRef} style={{ height: '20px' }} />
          </div>
        </div>

        {/* Input Area */}
        <div style={{ padding: '0 16px 32px 16px', background: 'linear-gradient(to top, var(--bg-dark) 80%, transparent)' }}>
          <form onSubmit={handleSubmit} style={{ maxWidth: '800px', margin: '0 auto', position: 'relative' }}>
            <input
              className="input-glass"
              value={input}
              onChange={handleInputChange}
              placeholder="Share your thoughts..."
              style={{ paddingRight: '100px', paddingLeft: '24px', height: '56px', fontSize: '1rem', background: 'var(--bg-card)' }}
            />
            <div style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: '4px' }}>
              <button 
                type="button" onClick={toggleListening}
                style={{ 
                  background: isListening ? 'rgba(239, 68, 68, 0.2)' : 'transparent',
                  color: isListening ? '#ef4444' : 'var(--text-secondary)',
                  border: 'none', width: '40px', height: '40px', borderRadius: '50%', cursor: 'pointer',
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >
                {isListening ? <StopCircle size={20} /> : <Mic size={20} />}
              </button>
              <button 
                type="submit" disabled={isLoading || (!input.trim() && !isListening)} className="btn-primary"
                style={{ padding: '0', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Send size={18} style={{ transform: 'translateX(-1px)' }}/>
              </button>
            </div>
          </form>
          <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '12px' }}>
            AI Persona can make mistakes. Check important info.
          </div>
        </div>

        {/* Memory Settings Modal */}
        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '24px' }}
            >
              <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', background: '#0a0a0c', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Your Soul's Memory</h2>
                  <X size={24} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }} onClick={() => setShowSettings(false)} />
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                  You have complete ownership over what AI Persona remembers. Export or delete your memories at any time.
                </p>
                
                <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                  <button className="btn-primary" onClick={exportMemories} style={{ flex: 1, fontSize: '0.9rem', padding: '10px 20px' }}>
                    <Download size={16} /> Export Data
                  </button>
                </div>

                <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '300px', overflowY: 'auto' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-primary)' }}>Stored Memories ({memories.length})</h3>
                  {memories.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No memories stored yet.</p>
                  ) : (
                    memories.map(m => (
                      <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '12px' }}>
                        <div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--accent-color)', textTransform: 'uppercase', letterSpacing: '1px' }}>{m.type}</span>
                          <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{m.content}</p>
                        </div>
                        <Trash2 size={18} style={{ cursor: 'pointer', color: '#ef4444' }} onClick={() => handleDeleteMemory(m.id)} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
