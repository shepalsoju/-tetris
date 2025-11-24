import React from 'react';

interface ControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onRotate: () => void;
  onDrop: () => void;
  onHardDrop: () => void;
  isPlaying: boolean;
}

const ControlButton = ({ onClick, children, className }: { onClick: () => void, children: React.ReactNode, className?: string }) => (
  <button 
    className={`bg-slate-800/80 active:bg-cyan-600/80 text-white rounded-full p-6 shadow-lg border border-slate-600 backdrop-blur touch-manipulation transition-transform active:scale-95 flex items-center justify-center ${className}`}
    onClick={(e) => { e.preventDefault(); onClick(); }}
    onTouchStart={(e) => { e.stopPropagation(); }} // Prevent defaults messiness
  >
    {children}
  </button>
);

const Controls: React.FC<ControlsProps> = ({ onMoveLeft, onMoveRight, onRotate, onDrop, onHardDrop, isPlaying }) => {
  if (!isPlaying) return null;

  return (
    <div className="fixed bottom-8 left-0 right-0 px-6 max-w-lg mx-auto flex flex-col gap-4 z-50 md:hidden">
      <div className="flex justify-between items-end">
        {/* D-Pad Left/Right/Down */}
        <div className="grid grid-cols-3 gap-2">
            <ControlButton onClick={onMoveLeft} className="col-start-1">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </ControlButton>
            <ControlButton onClick={onDrop} className="col-start-2 mt-8">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </ControlButton>
            <ControlButton onClick={onMoveRight} className="col-start-3">
                 <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </ControlButton>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-4">
            <ControlButton onClick={onHardDrop} className="bg-red-900/50 border-red-500/50">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 13l-7 7-7-7m14-8l-7 7-7-7" /></svg>
            </ControlButton>
            <ControlButton onClick={onRotate} className="bg-cyan-900/50 border-cyan-500/50 w-20 h-20">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </ControlButton>
        </div>
      </div>
    </div>
  );
};

export default Controls;