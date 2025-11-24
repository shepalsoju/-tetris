import React from 'react';
import { TetrominoType } from '../types';
import { TETROMINOS } from '../constants';

interface CellProps {
  type: TetrominoType | 0;
  isGhost?: boolean;
}

const Cell: React.FC<CellProps> = ({ type, isGhost }) => {
  const color = type ? TETROMINOS[type].color : 'bg-slate-900';
  
  return (
    <div
      className={`w-full h-full rounded-sm border ${
        type
          ? isGhost 
            ? 'border-slate-500 bg-transparent opacity-30'
            : `${color} border-white/20 shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)]`
          : 'border-slate-800/50'
      }`}
    />
  );
};

export default React.memo(Cell);