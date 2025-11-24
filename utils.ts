import { BOARD_HEIGHT, BOARD_WIDTH, TETROMINOS } from './constants';
import { BoardGrid, PlayerState, TetrominoType } from './types';

export const createBoard = (): BoardGrid =>
  Array.from(Array(BOARD_HEIGHT), () => Array(BOARD_WIDTH).fill(null));

export const randomTetromino = () => {
  const tetrominos = 'IJLOSTZ';
  const randTetromino = tetrominos[Math.floor(Math.random() * tetrominos.length)] as keyof typeof TETROMINOS;
  return TETROMINOS[randTetromino];
};

export const checkCollision = (
  player: PlayerState,
  stage: BoardGrid,
  { x: moveX, y: moveY }: { x: number; y: number }
): boolean => {
  for (let y = 0; y < player.tetromino.shape.length; y += 1) {
    for (let x = 0; x < player.tetromino.shape[y].length; x += 1) {
      // 1. Check that we're on an actual Tetromino cell
      if (player.tetromino.shape[y][x] !== 0) {
        if (
          // 2. Check that our move is inside the game areas height (y)
          // We shouldn't go through the bottom of the play area
          !stage[y + player.pos.y + moveY] ||
          // 3. Check that our move is inside the game areas width (x)
          // Fix: Check for undefined explicitly to distinguish between "out of bounds" and "empty cell (null)"
          stage[y + player.pos.y + moveY][x + player.pos.x + moveX] === undefined ||
          // 4. Check that the cell we're moving to isn't set to clear
          stage[y + player.pos.y + moveY][x + player.pos.x + moveX]?.locked
        ) {
          return true;
        }
      }
    }
  }
  return false;
};

// Rotate matrix 90 degrees
export const rotateMatrix = (matrix: number[][]) => {
  const m = matrix.map((_, i) => matrix.map(col => col[i]));
  return m.map(row => row.reverse());
};