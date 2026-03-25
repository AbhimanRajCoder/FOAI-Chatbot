'use client';

import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Message } from '@/store/chat-store';
import { 
  Copy, 
  RotateCcw, 
  Download, 
  User, 
  Bot, 
  Check, 
  ExternalLink,
  Loader2
} from 'lucide-react';

interface MessageCardProps {
  message: Message;
  onRegenerate?: () => void;
}

export default function MessageCard({ message, onRegenerate }: MessageCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { y: 20, opacity: 0, scale: 0.98 },
        { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'power4.out' }
      );
    }
  }, []);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isUser = message.role === 'user';

  return (
    <motion.div
      ref={cardRef}
      layout
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-8 group`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className={`relative max-w-[85%] sm:max-w-[750px] w-full flex gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
      >
        {/* Avatar */}
        <div className="flex-shrink-0 mt-1">
          <div 
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-500 ${isUser ? 'bg-bg-elevated border-border' : 'bg-accent-muted border-accent/20 border pulse-glow'}`}
            style={{ border: '1px solid var(--color-border)' }}
          >
            {isUser ? (
              <User size={18} className="text-text-secondary" />
            ) : (
              <Bot size={18} className="text-accent" />
            )}
          </div>
        </div>

        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} flex-1 min-w-0`}>
          {/* Sender label */}
          <div className="flex items-center gap-2 mb-2 px-1">
            <span
              className="text-[10px] font-bold uppercase tracking-[0.2em]"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {isUser ? 'You' : 'Assistant'}
            </span>
            {!isUser && !message.isLoading && (
              <span className="text-[10px] font-bold text-accent uppercase tracking-widest opacity-60">
                • ARTMIS 1.0
              </span>
            )}
          </div>

          {/* Message card */}
          <div
            className={`message-card rounded-2xl p-5 relative overflow-hidden w-full transition-all duration-500 ${isUser ? 'glass' : 'glass bg-white/[0.01]'}`}
            style={{
              borderColor: hovered ? 'var(--color-border-hover)' : 'var(--color-border)',
              boxShadow: hovered ? '0 12px 40px rgba(0, 0, 0, 0.25)' : '0 4px 20px rgba(0, 0, 0, 0.15)',
            }}
          >
            {/* Loading state */}
            {message.isLoading ? (
              <div className="flex items-center gap-4 py-2">
                <Loader2 size={18} className="animate-spin text-accent" />
                <div className="flex flex-col gap-1">
                  <div className="h-2 w-24 bg-white/5 rounded-full shimmer" />
                  <div className="h-2 w-16 bg-white/5 rounded-full shimmer" />
                </div>
              </div>
            ) : (
              <>
                {/* Image display */}
                {message.imageUrl && (
                  <div className="image-card mb-4 group relative rounded-xl overflow-hidden border border-white/5 bg-black/40 aspect-square sm:aspect-video flex items-center justify-center">
                    <img
                      src={message.imageUrl}
                      alt="Generated Image"
                      className="max-h-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                      <motion.a
                        href={message.imageUrl}
                        download={`artmis-${Date.now()}.png`}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-10 h-10 rounded-full glass hover:bg-white/10 flex items-center justify-center text-white transition-all shadow-2xl"
                        title="Download"
                      >
                        <Download size={18} />
                      </motion.a>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => window.open(message.imageUrl, '_blank')}
                        className="w-10 h-10 rounded-full glass hover:bg-white/10 flex items-center justify-center text-white transition-all shadow-2xl"
                        title="Open Full"
                      >
                        <ExternalLink size={18} />
                      </motion.button>
                    </div>
                  </div>
                )}

                {/* Text content */}
                <div
                  className={`text-[15px] leading-[1.6] font-medium selection:bg-accent/30 ${
                    !expanded && message.content.length > 800 ? 'line-clamp-[12]' : ''
                  }`}
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  {message.content}
                </div>

                {message.content.length > 800 && (
                  <button
                    onClick={() => setExpanded(!expanded)}
                    className="text-[10px] mt-4 font-bold uppercase tracking-widest transition-all hover:text-accent flex items-center gap-1"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {expanded ? 'Show less' : 'Show more'}
                  </button>
                )}
              </>
            )}
          </div>

          {/* Action buttons */}
          {!message.isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: hovered ? 1 : 0 }}
              transition={{ duration: 0.2 }}
              className={`flex items-center gap-2 mt-3 ${isUser ? 'mr-1' : 'ml-1'}`}
            >
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all duration-200 bg-bg-elevated/50 text-text-muted hover:text-text-primary hover:bg-bg-hover"
              >
                {copied ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              
              {!isUser && onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all duration-200 bg-bg-elevated/50 text-text-muted hover:text-accent hover:bg-bg-hover"
                >
                  <RotateCcw size={12} />
                  Regenerate
                </button>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
