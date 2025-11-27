import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation, useParams } from 'wouter';
import { api, Lobby, LobbyPlayer } from '@/lib/api';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Crown, Check, Clock, Users, Play, LogOut } from 'lucide-react';

function PlayerSlot({ 
  player, 
  slotIndex, 
  isHost 
}: { 
  player?: LobbyPlayer; 
  slotIndex: number;
  isHost: boolean;
}) {
  if (!player) {
    return (
      <div 
        data-testid={`slot-empty-${slotIndex}`}
        className="flex items-center justify-between p-4 bg-gray-800/40 border border-gray-700/50 rounded-lg border-dashed"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-700/50 flex items-center justify-center">
            <Users className="w-5 h-5 text-gray-500" />
          </div>
          <span className="text-gray-500 italic">Empty Slot</span>
        </div>
      </div>
    );
  }

  return (
    <div 
      data-testid={`slot-player-${player.playerId}`}
      className={`flex items-center justify-between p-4 rounded-lg border ${
        player.isReady 
          ? 'bg-green-900/20 border-green-500/50' 
          : 'bg-gray-800/60 border-gray-700'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
          player.isHost ? 'bg-yellow-600/30' : 'bg-cyan-600/30'
        }`}>
          {player.isHost ? (
            <Crown className="w-5 h-5 text-yellow-400" />
          ) : (
            <Users className="w-5 h-5 text-cyan-400" />
          )}
        </div>
        <div>
          <span 
            data-testid={`text-player-name-${player.playerId}`}
            className="text-white font-medium"
          >
            {player.playerName}
          </span>
          {player.isHost && (
            <Badge 
              data-testid={`badge-host-${player.playerId}`}
              variant="outline" 
              className="ml-2 border-yellow-500 text-yellow-400 text-xs"
            >
              Host
            </Badge>
          )}
        </div>
      </div>
      <div data-testid={`status-ready-${player.playerId}`}>
        {player.isReady ? (
          <Badge className="bg-green-600 text-white">
            <Check className="w-3 h-3 mr-1" />
            Ready
          </Badge>
        ) : (
          <Badge variant="outline" className="border-gray-500 text-gray-400">
            <Clock className="w-3 h-3 mr-1" />
            Not Ready
          </Badge>
        )}
      </div>
    </div>
  );
}

export default function LobbyRoom() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [isReady, setIsReady] = useState(false);

  const { 
    data: lobby, 
    isLoading, 
    error 
  } = useQuery({
    queryKey: ['lobby', id],
    queryFn: () => api.lobbies.get(id!),
    refetchInterval: 2000,
    enabled: !!id,
  });

  const leaveMutation = useMutation({
    mutationFn: () => api.lobbies.leave(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lobbies'] });
      setLocation('/lobbies');
    },
  });

  const readyMutation = useMutation({
    mutationFn: (ready: boolean) => api.lobbies.ready(id!, ready),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lobby', id] });
    },
  });

  const startMutation = useMutation({
    mutationFn: () => api.lobbies.start(id!),
    onSuccess: () => {
      setLocation(`/multiplayer/${id}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.lobbies.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lobbies'] });
      setLocation('/lobbies');
    },
  });

  useEffect(() => {
    if (lobby?.isStarted) {
      setLocation(`/multiplayer/${id}`);
    }
  }, [lobby?.isStarted, id, setLocation]);

  useEffect(() => {
    if (lobby && user) {
      const myPlayer = lobby.players.find(p => p.playerId === user.id);
      if (myPlayer) {
        setIsReady(myPlayer.isReady);
      }
    }
  }, [lobby, user]);

  const handleToggleReady = () => {
    const newReady = !isReady;
    setIsReady(newReady);
    readyMutation.mutate(newReady);
  };

  const handleLeaveLobby = () => {
    leaveMutation.mutate();
  };

  const handleStartGame = () => {
    startMutation.mutate();
  };

  const handleDeleteLobby = () => {
    if (confirm('Are you sure you want to delete this lobby?')) {
      deleteMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-black flex items-center justify-center">
        <div data-testid="loading-lobby" className="text-gray-400 animate-pulse">
          Loading lobby...
        </div>
      </div>
    );
  }

  if (error || !lobby) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-black flex items-center justify-center">
        <Card className="bg-gray-800 border-gray-700 max-w-md">
          <CardContent className="py-8 text-center">
            <p data-testid="error-lobby" className="text-red-400 mb-4">
              Lobby not found or you don't have access.
            </p>
            <Button
              data-testid="button-back-to-lobbies"
              onClick={() => setLocation('/lobbies')}
              className="bg-cyan-600 hover:bg-cyan-500"
            >
              Back to Lobbies
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isHost = user?.id === lobby.hostId;
  const readyCount = lobby.players.filter(p => p.isReady || p.isHost).length;
  const isFull = lobby.players.length >= lobby.maxPlayers;
  const allReady = readyCount >= lobby.players.length;
  const canStart = isFull && allReady && isHost;
  const emptySlots = lobby.maxPlayers - lobby.players.length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-black p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button
            data-testid="button-leave-lobby"
            variant="ghost"
            size="sm"
            onClick={handleLeaveLobby}
            disabled={leaveMutation.isPending}
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Leave
          </Button>
        </div>

        <Card className="bg-gray-800/80 border-gray-700 mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle 
                  data-testid="text-lobby-name"
                  className="text-2xl text-cyan-400 font-mono"
                >
                  {lobby.name}
                </CardTitle>
                <p 
                  data-testid="text-world-seed"
                  className="text-gray-400 text-sm mt-1"
                >
                  World Seed: <span className="font-mono text-purple-400">{lobby.worldSeed}</span>
                </p>
              </div>
              <div className="text-right">
                <p 
                  data-testid="text-player-count"
                  className="text-2xl font-mono text-cyan-400"
                >
                  {lobby.playerCount}/{lobby.maxPlayers}
                </p>
                <p className="text-gray-400 text-sm">Players</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lobby.players.map((player, index) => (
                <PlayerSlot 
                  key={player.id} 
                  player={player} 
                  slotIndex={index}
                  isHost={player.isHost}
                />
              ))}
              {Array.from({ length: emptySlots }).map((_, index) => (
                <PlayerSlot 
                  key={`empty-${index}`} 
                  slotIndex={lobby.players.length + index}
                  isHost={false}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">
          {!isHost && (
            <Button
              data-testid="button-toggle-ready"
              onClick={handleToggleReady}
              disabled={readyMutation.isPending}
              className={`w-full ${
                isReady 
                  ? 'bg-gray-600 hover:bg-gray-500' 
                  : 'bg-green-600 hover:bg-green-500'
              }`}
            >
              {isReady ? (
                <>
                  <Clock className="w-4 h-4 mr-2" />
                  Cancel Ready
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Ready Up
                </>
              )}
            </Button>
          )}

          {isHost && (
            <>
              <Button
                data-testid="button-start-game"
                onClick={handleStartGame}
                disabled={!canStart || startMutation.isPending}
                className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-600"
              >
                <Play className="w-4 h-4 mr-2" />
                {startMutation.isPending 
                  ? 'Starting...' 
                  : canStart 
                    ? 'Start Game' 
                    : !isFull
                      ? `Waiting for players (${lobby.players.length}/${lobby.maxPlayers})`
                      : `Waiting for ready (${readyCount}/${lobby.players.length})`
                }
              </Button>
              <Button
                data-testid="button-delete-lobby"
                variant="destructive"
                onClick={handleDeleteLobby}
                disabled={deleteMutation.isPending}
                className="w-full"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Delete Lobby
              </Button>
            </>
          )}
        </div>

        <Card className="bg-gray-800/40 border-gray-700/50 mt-6">
          <CardContent className="py-4">
            <p 
              data-testid="text-waiting-message"
              className="text-gray-400 text-center text-sm"
            >
              {isHost 
                ? lobby.maxPlayers === 1
                  ? 'Solo mode - Click Start Game to begin your adventure!'
                  : `Waiting for ${lobby.maxPlayers} players to join and ready up.`
                : 'Waiting for the host to start the game. Click Ready when you\'re prepared!'
              }
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
