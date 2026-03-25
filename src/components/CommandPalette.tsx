'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore } from '@/store/chat-store';

const commands = [
  { id: 'new', label: 'New Conversation', shortcut: '⌘N', icon: '＋' },
  { id: 'chat', label: 'Switch to Chat Mode', shortcut: '', icon: '💬' },
  { id: 'code', label: 'Switch to Code Mode', shortcut: '', icon: '⌨️' },
  { id: 'image', label: 'Switch to Image Mode', shortcut: '', icon: '🎨' },
  { id: 'clear', label: 'Clear Conversation', shortcut: '⌘⌫', icon: '🗑️' },
  { id: 'sidebar', label: 'Toggle Sidebar', shortcut: '⌘B', icon: '◧' },
];

export default function CommandPalette() {
  const {
    isCommandPaletteOpen,
    toggleCommandPalette,
    createConversation,
    setActiveMode,
    deleteConversation,
    activeConversationId,
    toggleSidebar,
  } = useChatStore();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredCommands = commands.filter((cmd) =>
    cmd.label.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  // Keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggleCommandPalette();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleCommandPalette]);

  const executeCommand = useCallback((id: string) => {
    switch (id) {
      case 'new':
        createConversation();
        break;
      case 'chat':
        setActiveMode('chat');
        break;
      case 'code':
        setActiveMode('code');
        break;
      case 'image':
        setActiveMode('image');
        break;
      case 'clear':
        if (activeConversationId) deleteConversation(activeConversationId);
        break;
      case 'sidebar':
        toggleSidebar();
        break;
    }
    toggleCommandPalette();
  }, [createConversation, setActiveMode, deleteConversation, activeConversationId, toggleSidebar, toggleCommandPalette]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, filteredCommands.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        executeCommand(filteredCommands[selectedIndex].id);
      }
    } else if (e.key === 'Escape') {
      toggleCommandPalette();
    }
  };

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={toggleCommandPalette}
            className="fixed inset-0 z-50"
            style={{ background: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(4px)' }}
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-[20%] left-1/2 -translate-x-1/2 z-50 w-full max-w-lg"
          >
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: 'var(--color-bg-secondary)',
                border: '1px solid var(--color-border-hover)',
                boxShadow: '0 24px 80px rgba(0, 0, 0, 0.4)',
              }}
            >
              {/* Search input */}
              <div
                className="flex items-center gap-3 px-4 py-3.5"
                style={{ borderBottom: '1px solid var(--color-border)' }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  style={{ color: 'var(--color-text-muted)', flexShrink: 0 }}
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a command..."
                  className="flex-1 bg-transparent text-sm focus:outline-none"
                  style={{ color: 'var(--color-text-primary)' }}
                />
                <kbd
                  className="text-[10px] px-1.5 py-0.5 rounded"
                  style={{
                    background: 'var(--color-bg-hover)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  ESC
                </kbd>
              </div>

              {/* Commands list */}
              <div className="p-2 max-h-[300px] overflow-y-auto">
                {filteredCommands.map((cmd, i) => (
                  <button
                    key={cmd.id}
                    onClick={() => executeCommand(cmd.id)}
                    className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm transition-colors"
                    style={{
                      background: selectedIndex === i ? 'var(--color-bg-hover)' : 'transparent',
                      color: selectedIndex === i ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                    }}
                    onMouseEnter={() => setSelectedIndex(i)}
                  >
                    <span className="text-sm w-6 text-center">{cmd.icon}</span>
                    <span className="flex-1 text-left">{cmd.label}</span>
                    {cmd.shortcut && (
                      <span
                        className="text-[10px]"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        {cmd.shortcut}
                      </span>
                    )}
                  </button>
                ))}
                {filteredCommands.length === 0 && (
                  <p
                    className="text-center py-8 text-sm"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    No commands found
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
