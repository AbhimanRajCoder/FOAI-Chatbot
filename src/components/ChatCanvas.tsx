'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { useChatStore, Message } from '@/store/chat-store';
import MessageCard from './MessageCard';
import ChatInput from './ChatInput';
import { 
  Menu, 
  Command, 
  Zap, 
  Code2, 
  Image as ImageIcon, 
  MessageSquare, 
  Sparkles,
  ShieldCheck,
  Cpu
} from 'lucide-react';

export default function ChatCanvas() {
  const {
    activeConversationId,
    activeMode,
    getActiveConversation,
    addMessage,
    updateMessage,
    createConversation,
    setIsGeneratingImage,
    toggleSidebar,
    toggleCommandPalette,
  } = useChatStore();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const conversation = getActiveConversation();
  const messages = conversation?.messages || [];

  // Auto-scroll to latest message
  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isStreaming]);

  // Header scroll effect
  useEffect(() => {
    const canvas = canvasRef.current;
    const header = headerRef.current;
    if (!canvas || !header) return;

    const handleScroll = () => {
      const scrolled = canvas.scrollTop > 20;
      gsap.to(header, {
        backgroundColor: scrolled ? 'rgba(10, 10, 12, 0.85)' : 'rgba(10, 10, 12, 0)',
        backdropFilter: scrolled ? 'blur(20px)' : 'blur(0px)',
        borderBottomColor: scrolled ? 'rgba(255,255,255,0.06)' : 'transparent',
        paddingTop: scrolled ? '12px' : '16px',
        paddingBottom: scrolled ? '12px' : '16px',
        duration: 0.4,
        ease: 'power2.out',
      });
    };

    canvas.addEventListener('scroll', handleScroll, { passive: true });
    return () => canvas.removeEventListener('scroll', handleScroll);
  }, []);

  const generateId = () => Math.random().toString(36).substring(2) + Date.now().toString(36);

  const handleSendMessage = useCallback(async (content: string) => {
    let convId = activeConversationId;
    if (!convId) {
      convId = createConversation();
    }

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
      mode: activeMode,
    };
    addMessage(convId, userMsg);

    const assistantMsgId = generateId();
    const loadingMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      mode: activeMode,
      isLoading: true,
    };
    addMessage(convId, loadingMsg);
    setIsStreaming(true);

    try {
      const systemPrompt = activeMode === 'code'
        ? 'You are a senior software engineer. Provide technical solutions with precision. Use markdown for code blocks.'
        : 'You are ARTMIS, a state-of-the-art AI interface. Be brief, authoritative, and helpful.';

      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...messages.filter(m => !m.isLoading).map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content },
      ];

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          model: 'google/gemini-2.0-flash-001',
        }),
      });

      if (!response.ok) throw new Error(`Status ${response.status}`);

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Reader unavailable');

      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const lines = decoder.decode(value).split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;
            try {
              const { content } = JSON.parse(data);
              if (content) {
                fullContent += content;
                updateMessage(convId!, assistantMsgId, {
                  content: fullContent,
                  isLoading: false,
                });
              }
            } catch (e) {}
          }
        }
      }
    } catch (error: any) {
      updateMessage(convId!, assistantMsgId, {
        content: `Connection Interrupted: ${error.message}. Please verify your network and retry.`,
        isLoading: false,
      });
    } finally {
      setIsStreaming(false);
    }
  }, [activeConversationId, activeMode, messages, addMessage, updateMessage, createConversation]);

  const handleGenerateImage = useCallback(async (prompt: string) => {
    let convId = activeConversationId;
    if (!convId) convId = createConversation();

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: `[Image Request]: ${prompt}`,
      timestamp: Date.now(),
      mode: 'image',
    };
    addMessage(convId, userMsg);

    const assistantMsgId = generateId();
    addMessage(convId, {
      id: assistantMsgId,
      role: 'assistant',
      content: 'Generating image...',
      timestamp: Date.now(),
      mode: 'image',
      isLoading: true,
    });

    setIsGeneratingImage(true);

    try {
      const response = await fetch('/api/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Generation error');
      }

      updateMessage(convId!, assistantMsgId, {
        content: `Image generated: "${prompt}"`,
        imageUrl: data.imageUrl,
        isLoading: false,
      });
    } catch (error: any) {
      updateMessage(convId!, assistantMsgId, {
        content: `Failed to generate image: ${error.message}`,
        isLoading: false,
      });
    } finally {
      setIsGeneratingImage(false);
    }
  }, [activeConversationId, addMessage, updateMessage, createConversation, setIsGeneratingImage]);

  const isSidebarOpen = useChatStore(s => s.isSidebarOpen);

  return (
    <div className="flex-1 flex flex-col h-full relative overflow-hidden bg-bg-primary">
      {/* Immersive Header */}
      <header
        ref={headerRef}
        className="fixed top-0 right-0 z-20 transition-all duration-300 px-6 flex items-center justify-between"
        style={{ width: isSidebarOpen ? 'calc(100% - 280px)' : '100%' }}
      >
        <div className="flex items-center gap-4">
          {!isSidebarOpen && (
            <button
              onClick={toggleSidebar}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 hover:bg-bg-hover text-text-tertiary hover:text-text-primary"
            >
              <Menu size={20} />
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-accent animate-pulse' : 'bg-success'}`} />
            <div className="flex flex-col">
              <h2 className="text-[13px] font-bold uppercase tracking-wider text-text-primary">
                {conversation?.title || 'Conversation'}
              </h2>
              <p className="text-[10px] font-medium text-text-muted uppercase tracking-tight">
                Mode: {activeMode.charAt(0).toUpperCase() + activeMode.slice(1)}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={toggleCommandPalette}
          className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest border border-border bg-bg-elevated transition-all duration-300 hover:border-border-hover group"
        >
          <Command size={12} className="text-text-muted group-hover:text-accent transition-colors" />
          <span>Toolkit</span>
          <kbd className="opacity-40 bg-black/20 px-1.5 py-0.5 rounded leading-none font-sans">⌘K</kbd>
        </button>
      </header>

      {/* Main Scroll Area */}
      <div
        ref={canvasRef}
        className="flex-1 overflow-y-auto px-4 md:px-8 pt-20 pb-10 custom-scrollbar scroll-smooth"
      >
        <div className="max-w-[840px] mx-auto space-y-10">
          {messages.length === 0 ? (
            <EmptyState />
          ) : (
            <AnimatePresence mode="popLayout" initial={false}>
              {messages.map((msg, idx) => (
                <div key={msg.id} className="reveal-line" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <MessageCard 
                    message={msg} 
                    onRegenerate={msg.role === 'assistant' && !msg.isLoading && idx === messages.length - 1 ? () => handleSendMessage(messages[idx-1].content) : undefined} 
                  />
                </div>
              ))}
            </AnimatePresence>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      {/* Persistence Interface */}
      <div className="relative z-10 w-full bg-gradient-to-t from-bg-primary via-bg-primary to-transparent pt-10">
        <ChatInput
          onSend={handleSendMessage}
          onGenerateImage={handleGenerateImage}
          disabled={isStreaming}
        />
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="relative mb-12"
      >
        <div className="absolute inset-0 bg-accent/20 blur-[100px] rounded-full transform -translate-y-1/2" />
        <div className="w-24 h-24 rounded-[32px] glass flex items-center justify-center float relative z-10 border-accent/20">
          <Cpu size={40} className="text-accent" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        <h1 className="text-3xl md:text-4xl font-black mb-4 tracking-tighter gradient-text uppercase">
          ARTMIS AI
        </h1>
        <p className="text-[14px] md:text-base max-w-lg mx-auto text-text-tertiary font-medium leading-relaxed mb-12">
          Your professional AI partner for productivity, 
          coding, and high-quality image generation.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-2xl">
          {[
            { icon: MessageSquare, label: 'Chat', desc: 'Natural conversations' },
            { icon: Code2, label: 'Code', desc: 'Technical solutions' },
            { icon: ImageIcon, label: 'Image', desc: 'Creative generation' },
          ].map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + idx * 0.1 }}
              className="p-5 rounded-2xl glass hover-lift cursor-default text-left group"
            >
              <item.icon size={20} className="text-accent mb-3 group-hover:scale-110 transition-transform" />
              <p className="text-[11px] font-bold uppercase tracking-widest text-text-primary mb-1">
                {item.label}
              </p>
              <p className="text-[10px] text-text-muted font-medium uppercase tracking-tight">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
        className="mt-16 flex items-center gap-6"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-success" />
          <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-text-muted">Secure Access</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-accent" />
          <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-text-muted">Zero Latency</span>
        </div>
      </motion.div>
    </div>
  );
}
