export enum TetrominoType {
  I = 'I',
  J = 'J',
  L = 'L',
  O = 'O',
  S = 'S',
  T = 'T',
  Z = 'Z',
}

export interface Tetromino {
  shape: number[][];
  type: TetrominoType;
  color: string;
}

export interface CellData {
  type: TetrominoType;
  locked: boolean;
}

export type BoardGrid = (CellData | null)[][];

export interface PlayerState {
  pos: { x: number; y: number };
  tetromino: Tetromino;
  collided: boolean;
}

export enum GameStatus {
  MENU,
  PLAYING,
  PAUSED,
  GAMEOVER,
}