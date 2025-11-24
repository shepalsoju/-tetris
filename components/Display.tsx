import React from 'react';

interface DisplayProps {
  gameOver?: boolean;
  text: string;
  label?: string;
}

const Display: React.FC<DisplayProps> = ({ gameOver, text, label }) => {
  return (
    <div className={`
      box-border flex flex-col items-center mb-4 p-4 rounded-xl w-full
      ${gameOver ? 'bg-red-900/50 border-red-500' : 'bg-slate-800 border-slate-700'}
      border-2 shadow-lg backdrop-blur-sm
    `}>
      {label && <span className="text-slate-400 text-xs uppercase tracking-wider font-bold mb-1">{label}</span>}
      <span className={`text-xl font-mono ${gameOver ? 'text-red-300' : 'text-white'}`}>{text}</span>
    </div>
  );
};

export default Display;