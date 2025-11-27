import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';

interface PlayerPosition {
  id: string;
  x: number;
  y: number;
  direction: string;
  name?: string;
}

interface BattleEvent {
  attackerId: string;
  defenderId: string;
  damage: number;
  move: string;
}

const lobbyPositions = new Map<string, Map<string, PlayerPosition>>();

export function setupSocketServer(httpServer: HTTPServer) {
  const io = new Server(httpServer, {
    cors: { origin: '*' }
  });

  io.on('connection', (socket) => {
    console.log('Player connected:', socket.id);

    socket.on('join-lobby', (lobbyId: string, playerId: string) => {
      socket.join(`lobby:${lobbyId}`);
      socket.data.playerId = playerId;
      socket.data.lobbyId = lobbyId;

      if (!lobbyPositions.has(lobbyId)) {
        lobbyPositions.set(lobbyId, new Map());
      }

      const existingPositions = lobbyPositions.get(lobbyId)!;
      const positionsArray = Array.from(existingPositions.values());
      socket.emit('existing-players', positionsArray);

      io.to(`lobby:${lobbyId}`).emit('player-joined', playerId);
    });

    socket.on('leave-lobby', () => {
      if (socket.data.lobbyId) {
        const lobbyId = socket.data.lobbyId;
        const playerId = socket.data.playerId;

        const positions = lobbyPositions.get(lobbyId);
        if (positions) {
          positions.delete(playerId);
          if (positions.size === 0) {
            lobbyPositions.delete(lobbyId);
          }
        }

        socket.leave(`lobby:${lobbyId}`);
        io.to(`lobby:${lobbyId}`).emit('player-left', playerId);
      }
    });

    socket.on('position-update', (position: PlayerPosition) => {
      if (socket.data.lobbyId) {
        const lobbyId = socket.data.lobbyId;

        if (!lobbyPositions.has(lobbyId)) {
          lobbyPositions.set(lobbyId, new Map());
        }
        lobbyPositions.get(lobbyId)!.set(position.id, position);

        socket.to(`lobby:${lobbyId}`).emit('player-position', position);
      }
    });

    socket.on('battle-event', (event: BattleEvent) => {
      if (socket.data.lobbyId) {
        io.to(`lobby:${socket.data.lobbyId}`).emit('battle-update', event);
      }
    });

    socket.on('game-over', (playerId: string) => {
      if (socket.data.lobbyId) {
        io.to(`lobby:${socket.data.lobbyId}`).emit('all-players-lose', playerId);
      }
    });

    socket.on('disconnect', () => {
      if (socket.data.lobbyId) {
        const lobbyId = socket.data.lobbyId;
        const playerId = socket.data.playerId;

        const positions = lobbyPositions.get(lobbyId);
        if (positions) {
          positions.delete(playerId);
          if (positions.size === 0) {
            lobbyPositions.delete(lobbyId);
          }
        }

        io.to(`lobby:${lobbyId}`).emit('player-disconnected', playerId);
      }
    });
  });

  return io;
}
