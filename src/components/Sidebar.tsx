'use client';

import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore, AIMode } from '@/store/chat-store';
import gsap from 'gsap';
import { 
  MessageSquare, 
  Code2, 
  Image as ImageIcon, 
  Plus, 
  ChevronLeft, 
  Trash2, 
  Layout, 
  UserCircle 
} from 'lucide-react';

const modeConfig: Record<AIMode, { icon: any; label: string }> = {
  chat: { icon: MessageSquare, label: 'Chat' },
  code: { icon: Code2, label: 'Code' },
  image: { icon: ImageIcon, label: 'Image' },
};

export default function Sidebar() {
  const {
    conversations,
    activeConversationId,
    activeMode,
    isSidebarOpen,
    createConversation,
    setActiveConversation,
    deleteConversation,
    setActiveMode,
    toggleSidebar,
  } = useChatStore();

  const sidebarRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logoRef.current) {
      gsap.fromTo(
        logoRef.current,
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }
      );
    }
  }, []);

  return (
    <AnimatePresence mode="wait">
      {isSidebarOpen && (
        <motion.aside
          ref={sidebarRef}
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 280, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="h-full border-r flex flex-col overflow-hidden flex-shrink-0"
          style={{
            background: 'var(--color-bg-secondary)',
            borderColor: 'var(--color-border)',
          }}
        >
          {/* Header */}
          <div className="p-5 flex items-center justify-between flex-shrink-0">
            <div ref={logoRef} className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center pulse-glow"
                style={{ background: 'var(--color-accent-muted)' }}
              >
                <Layout size={16} style={{ color: 'var(--color-accent)' }} />
              </div>
              <span
                className="font-bold text-sm tracking-widest uppercase gradient-text"
              >
                ARTMIS
              </span>
            </div>
            <button
              onClick={toggleSidebar}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
              style={{ color: 'var(--color-text-tertiary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--color-bg-hover)';
                e.currentTarget.style.color = 'var(--color-text-secondary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'var(--color-text-tertiary)';
              }}
            >
              <ChevronLeft size={18} />
            </button>
          </div>

          {/* New Chat Button */}
          <div className="px-4 mb-6 flex-shrink-0">
            <button
              onClick={() => createConversation()}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-300"
              style={{
                background: 'var(--color-accent)',
                color: 'var(--color-bg-primary)',
                boxShadow: '0 4px 20px rgba(200, 169, 110, 0.2)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 25px rgba(200, 169, 110, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(200, 169, 110, 0.2)';
              }}
            >
              <Plus size={16} />
              New session
            </button>
          </div>

          {/* AI Modes */}
          <div className="px-4 mb-6 flex-shrink-0">
            <p
              className="text-[10px] font-bold uppercase tracking-[0.2em] mb-3 px-1"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Select Mode
            </p>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/20">
              {(['chat', 'code', 'image'] as AIMode[]).map((mode) => {
                const Icon = modeConfig[mode].icon;
                const isActive = activeMode === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => setActiveMode(mode)}
                    className="flex flex-col items-center justify-center py-2.5 rounded-lg gap-1 transition-all duration-300"
                    style={{
                      background: isActive ? 'var(--color-bg-elevated)' : 'transparent',
                      color: isActive ? 'var(--color-accent)' : 'var(--color-text-tertiary)',
                      border: isActive ? '1px solid var(--color-border-hover)' : '1px solid transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.color = 'var(--color-text-secondary)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.color = 'var(--color-text-tertiary)';
                      }
                    }}
                  >
                    <Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
                    <span className="text-[10px] font-medium uppercase tracking-tighter">
                      {modeConfig[mode].label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto px-2 custom-scrollbar">
            <p
              className="text-[10px] font-bold uppercase tracking-[0.2em] mb-2 px-3"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Chat History
            </p>
            <div className="space-y-1">
              <AnimatePresence>
                {conversations.map((conv) => (
                  <motion.div
                    key={conv.id}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group"
                  >
                    <button
                      onClick={() => setActiveConversation(conv.id)}
                      className="w-full text-left py-2.5 px-3 rounded-xl text-[13px] flex items-center justify-between transition-all duration-200"
                      style={{
                        background:
                          activeConversationId === conv.id
                            ? 'rgba(255, 255, 255, 0.03)'
                            : 'transparent',
                        color:
                          activeConversationId === conv.id
                            ? 'var(--color-text-primary)'
                            : 'var(--color-text-secondary)',
                        borderLeft: activeConversationId === conv.id ? '2px solid var(--color-accent)' : '2px solid transparent',
                        borderRadius: activeConversationId === conv.id ? '4px 12px 12px 4px' : '12px',
                      }}
                    >
                      <span className="truncate flex-1 font-medium">{conv.title}</span>
                      <span
                        className="opacity-0 group-hover:opacity-100 transition-all ml-2 p-1.5 rounded-lg hover:bg-red-500/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteConversation(conv.id);
                        }}
                        style={{ color: 'var(--color-error)' }}
                      >
                        <Trash2 size={13} />
                      </span>
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              {conversations.length === 0 && (
                <div className="px-4 py-8 text-center">
                  <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
                    No recent chats
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div
            className="p-5 border-t flex-shrink-0"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform hover:scale-105"
                style={{
                  background: 'var(--color-bg-elevated)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <UserCircle size={20} style={{ color: 'var(--color-text-secondary)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="text-xs font-semibold truncate leading-tight"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  Active User
                </p>
                <p
                  className="text-[10px] font-medium tracking-wide uppercase mt-0.5"
                  style={{ color: 'var(--color-accent)' }}
                >
                  Pro Access
                </p>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
