import { useState, useEffect } from 'react';
import { createBoard } from '../utils';
import { BoardGrid, PlayerState, CellData } from '../types';

export const useStage = (player: PlayerState, resetPlayer: () => void) => {
  const [stage, setStage] = useState(createBoard());
  const [rowsCleared, setRowsCleared] = useState(0);

  useEffect(() => {
    setRowsCleared(0);

    const sweepRows = (newStage: BoardGrid) => {
      return newStage.reduce((ack, row) => {
        if (row.findIndex((cell) => cell === null) === -1) {
          setRowsCleared((prev) => prev + 1);
          ack.unshift(new Array(newStage[0].length).fill(null));
          return ack;
        }
        ack.push(row);
        return ack;
      }, [] as BoardGrid);
    };

    const updateStage = (prevStage: BoardGrid) => {
      // 1. Flush the stage from the previous render
      // If cell is locked, keep it, otherwise wipe it (active piece movement)
      const newStage = prevStage.map((row) =>
        row.map((cell) => (cell?.locked ? cell : null))
      );

      // 2. Draw the tetromino
      player.tetromino.shape.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            if (
              newStage[y + player.pos.y] &&
              newStage[y + player.pos.y][x + player.pos.x] !== undefined
            ) {
              newStage[y + player.pos.y][x + player.pos.x] = {
                type: player.tetromino.type,
                locked: false,
              };
            }
          }
        });
      });

      // 3. Check if collided
      if (player.collided) {
        player.tetromino.shape.forEach((row, y) => {
          row.forEach((value, x) => {
            if (value !== 0) {
               if (
                  newStage[y + player.pos.y] &&
                  newStage[y + player.pos.y][x + player.pos.x] !== undefined
                ) {
                  newStage[y + player.pos.y][x + player.pos.x] = {
                    type: player.tetromino.type,
                    locked: true,
                  };
                }
            }
          });
        });
        resetPlayer();
        return sweepRows(newStage);
      }

      return newStage;
    };

    setStage((prev) => updateStage(prev));
  }, [player, resetPlayer]);

  return { stage, setStage, rowsCleared };
};