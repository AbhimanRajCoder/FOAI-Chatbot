'use client';

import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';
import ChatCanvas from '@/components/ChatCanvas';
import CommandPalette from '@/components/CommandPalette';

const SmoothScroll = dynamic(() => import('@/components/SmoothScroll'), {
  ssr: false,
});

export default function Home() {
  return (
    <SmoothScroll>
      <main className="flex h-screen w-full overflow-hidden relative">
        {/* Ambient background effects */}
        <div className="fixed inset-0 pointer-events-none z-0">
          {/* Top-left warm glow */}
          <div
            className="absolute w-[500px] h-[500px] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(200, 169, 110, 0.04) 0%, transparent 70%)',
              top: '-150px',
              left: '-150px',
              filter: 'blur(80px)',
            }}
          />
          {/* Bottom-right cool glow */}
          <div
            className="absolute w-[600px] h-[600px] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(100, 100, 120, 0.03) 0%, transparent 70%)',
              bottom: '-200px',
              right: '-200px',
              filter: 'blur(100px)',
            }}
          />
          {/* Center subtle glow */}
          <div
            className="absolute w-[400px] h-[400px] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(200, 169, 110, 0.02) 0%, transparent 60%)',
              top: '40%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              filter: 'blur(60px)',
            }}
          />
        </div>

        {/* Content */}
        <div className="flex w-full h-full relative z-10">
          <Sidebar />
          <ChatCanvas />
        </div>

        {/* Command Palette */}
        <CommandPalette />
      </main>
    </SmoothScroll>
  );
}
