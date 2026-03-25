'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { useChatStore } from '@/store/chat-store';
import { 
  Lightbulb, 
  FileText, 
  Bug, 
  Sparkles, 
  Image as ImageIcon, 
  Send,
  Code2,
  Command
} from 'lucide-react';

const suggestions = [
  { label: 'Explain', icon: Lightbulb, prompt: 'Explain this concept in detail: ' },
  { label: 'Summarize', icon: FileText, prompt: 'Provide a concise summary of the following: ' },
  { label: 'Debug', icon: Bug, prompt: 'Analyze and debug this code snippet: ' },
  { label: 'Improve', icon: Sparkles, prompt: 'Refine and improve this text/code: ' },
  { label: 'Image', icon: ImageIcon, prompt: '' },
];

interface ChatInputProps {
  onSend: (message: string) => void;
  onGenerateImage: (prompt: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, onGenerateImage, disabled }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sendBtnRef = useRef<HTMLButtonElement>(null);
  const activeMode = useChatStore((s) => s.activeMode);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '24px';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [input]);

  // Mount animation
  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.2 }
      );
    }
  }, []);

  const handleSend = useCallback(() => {
    if (!input.trim() || disabled) return;

    if (activeMode === 'image') {
      onGenerateImage(input.trim());
    } else {
      onSend(input.trim());
    }

    setInput('');
    setShowSuggestions(true);

    // Send button animation
    if (sendBtnRef.current) {
      gsap.fromTo(
        sendBtnRef.current,
        { scale: 0.8 },
        { scale: 1, duration: 0.3, ease: 'back.out(2)' }
      );
    }
  }, [input, disabled, activeMode, onSend, onGenerateImage]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (suggestion: typeof suggestions[0]) => {
    if (suggestion.label === 'Generate Image') {
      useChatStore.getState().setActiveMode('image');
      setInput('');
      textareaRef.current?.focus();
    } else {
      setInput(suggestion.prompt);
      textareaRef.current?.focus();
    }
    setShowSuggestions(false);
  };

  return (
    <div ref={containerRef} className="w-full max-w-[780px] mx-auto px-4 pb-6 pt-2">
      {/* Smart suggestions */}
      <AnimatePresence>
        {showSuggestions && !input && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="flex flex-wrap gap-2 mb-3 justify-center"
          >
            {suggestions.map((s) => (
              <motion.button
                key={s.label}
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleSuggestionClick(s)}
                className="px-3.5 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider flex items-center gap-2 transition-all duration-300"
                style={{
                  background: 'var(--color-bg-elevated)',
                  color: 'var(--color-text-secondary)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <s.icon size={13} strokeWidth={2.5} />
                {s.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input container */}
      <div
        className="glass rounded-2xl overflow-hidden transition-all duration-500"
        style={{
          boxShadow: isFocused
            ? '0 0 0 1px rgba(200, 169, 110, 0.2), 0 20px 50px rgba(0, 0, 0, 0.3)'
            : '0 4px 25px rgba(0, 0, 0, 0.2)',
          borderColor: isFocused ? 'rgba(200, 169, 110, 0.3)' : 'var(--color-border)',
          transform: isFocused ? 'translateY(-2px)' : 'translateY(0)',
        }}
      >
        {/* Mode indicator */}
        {activeMode !== 'chat' && (
          <div className="px-4 pt-3 flex items-center gap-2">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest"
              style={{
                background: 'var(--color-accent-muted)',
                color: 'var(--color-accent)',
                border: '1px solid rgba(200, 169, 110, 0.2)',
              }}
            >
              {activeMode === 'code' ? (
                <>
                  <Code2 size={12} />
                  <span>Code Mode</span>
                </>
              ) : (
                <>
                  <ImageIcon size={12} />
                  <span>Image Mode</span>
                </>
              )}
            </div>
          </div>
        )}

        <div className="flex items-end gap-3 p-4">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (e.target.value) setShowSuggestions(false);
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            placeholder={
              activeMode === 'image'
                ? 'Describe the image...'
                : activeMode === 'code'
                ? 'Ask a coding question...'
                : 'Type a message...'
            }
            disabled={disabled}
            rows={1}
            className="flex-1 bg-transparent resize-none text-[15px] leading-relaxed focus:outline-none min-h-[24px] max-h-[300px] py-1 custom-scrollbar"
            style={{
              color: 'var(--color-text-primary)',
            }}
          />
          <motion.button
            ref={sendBtnRef}
            whileHover={{ scale: 1.05, y: -1 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSend}
            disabled={!input.trim() || disabled}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 flex-shrink-0 shadow-lg"
            style={{
              background: input.trim()
                ? 'var(--color-accent)'
                : 'var(--color-bg-hover)',
              color: input.trim()
                ? 'var(--color-bg-primary)'
                : 'var(--color-text-muted)',
            }}
          >
            <Send size={18} strokeWidth={2.5} />
          </motion.button>
        </div>

        {/* Bottom info bar */}
        <div className="px-5 pb-3 flex items-center justify-between border-t border-white/[0.02] pt-2">
          <div className="flex items-center gap-3">
            <span
              className="text-[10px] uppercase font-bold tracking-widest flex items-center gap-1.5"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <Command size={10} />
              Enter to send
            </span>
          </div>
          <div className="flex items-center gap-2">
             <span
              className="text-[10px] font-bold tracking-widest uppercase"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Ready
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
