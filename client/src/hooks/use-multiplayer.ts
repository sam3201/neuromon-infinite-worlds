import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

export interface PlayerPosition {
  id: string;
  x: number;
  y: number;
  direction: string;
  name?: string;
}

export interface BattleEvent {
  attackerId: string;
  defenderId: string;
  damage: number;
  move: string;
}

export function useMultiplayer(lobbyId: string | null, playerId: string | null) {
  const socketRef = useRef<Socket | null>(null);
  const [otherPlayers, setOtherPlayers] = useState<Map<string, PlayerPosition>>(new Map());
  const [isConnected, setIsConnected] = useState(false);
  const [gameOverPlayer, setGameOverPlayer] = useState<string | null>(null);

  useEffect(() => {
    if (!lobbyId || !playerId) return;

    const socket = io(window.location.origin, {
      withCredentials: true,
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('join-lobby', lobbyId, playerId);
    });

    socket.on('existing-players', (positions: PlayerPosition[]) => {
      const newMap = new Map<string, PlayerPosition>();
      positions.forEach(pos => {
        if (pos.id !== playerId) {
          newMap.set(pos.id, pos);
        }
      });
      setOtherPlayers(newMap);
    });

    socket.on('player-joined', (joinedPlayerId: string) => {
      console.log('Player joined:', joinedPlayerId);
    });

    socket.on('player-position', (position: PlayerPosition) => {
      if (position.id !== playerId) {
        setOtherPlayers(prev => new Map(prev).set(position.id, position));
      }
    });

    socket.on('player-left', (leftPlayerId: string) => {
      setOtherPlayers(prev => {
        const newMap = new Map(prev);
        newMap.delete(leftPlayerId);
        return newMap;
      });
    });

    socket.on('player-disconnected', (disconnectedPlayerId: string) => {
      setOtherPlayers(prev => {
        const newMap = new Map(prev);
        newMap.delete(disconnectedPlayerId);
        return newMap;
      });
    });

    socket.on('all-players-lose', (losingPlayerId: string) => {
      setGameOverPlayer(losingPlayerId);
    });

    socket.on('disconnect', () => setIsConnected(false));

    return () => {
      socket.emit('leave-lobby');
      socket.disconnect();
    };
  }, [lobbyId, playerId]);

  const updatePosition = useCallback((position: PlayerPosition) => {
    socketRef.current?.emit('position-update', position);
  }, []);

  const emitBattleEvent = useCallback((event: BattleEvent) => {
    socketRef.current?.emit('battle-event', event);
  }, []);

  const emitGameOver = useCallback(() => {
    socketRef.current?.emit('game-over', playerId);
  }, [playerId]);

  const resetGameOver = useCallback(() => {
    setGameOverPlayer(null);
  }, []);

  return { 
    otherPlayers, 
    isConnected, 
    gameOverPlayer, 
    updatePosition, 
    emitBattleEvent, 
    emitGameOver,
    resetGameOver
  };
}
