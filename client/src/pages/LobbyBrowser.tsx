import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { api, Lobby } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { RefreshCw, Plus, Users, ArrowLeft, Play, Globe, Lock, Unlock, Loader2 } from 'lucide-react';

export default function LobbyBrowser() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newLobbyName, setNewLobbyName] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(2);
  const [isPublic, setIsPublic] = useState(true);

  const { 
    data: lobbies, 
    isLoading, 
    error,
    refetch,
    isRefetching 
  } = useQuery({
    queryKey: ['lobbies'],
    queryFn: () => api.lobbies.list(),
    refetchInterval: 5000,
  });

  const createMutation = useMutation({
    mutationFn: (data: { name: string; maxPlayers: number }) => api.lobbies.create(data.name, data.maxPlayers),
    onSuccess: (lobby) => {
      queryClient.invalidateQueries({ queryKey: ['lobbies'] });
      setIsCreateDialogOpen(false);
      setNewLobbyName('');
      setMaxPlayers(2);
      setLocation(`/lobby/${lobby.id}`);
    },
  });

  const joinMutation = useMutation({
    mutationFn: (id: string) => api.lobbies.join(id),
    onSuccess: (lobby) => {
      queryClient.invalidateQueries({ queryKey: ['lobbies'] });
      setLocation(`/lobby/${lobby.id}`);
    },
  });

  const handleCreateLobby = () => {
    if (newLobbyName.trim()) {
      createMutation.mutate({ name: newLobbyName.trim(), maxPlayers });
    }
  };

  const handleJoinLobby = (lobbyId: string) => {
    joinMutation.mutate(lobbyId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-black p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-4">
            <Button
              data-testid="button-back-home"
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/')}
              className="text-gray-400 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl md:text-4xl font-bold text-purple-400 font-mono tracking-wider">
              MULTIPLAYER
            </h1>
          </div>
          <Button
            data-testid="button-refresh-lobbies"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="bg-gray-800/80 border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Button
            data-testid="button-create-lobby"
            onClick={() => setIsCreateDialogOpen(true)}
            className="w-full h-20 text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-500 hover:to-pink-400 text-white shadow-lg shadow-purple-500/25 border border-purple-400/30"
          >
            <Plus className="w-7 h-7 mr-3" />
            CREATE NEW WORLD
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-semibold text-gray-400 mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5" />
            AVAILABLE WORLDS
          </h2>

          {isLoading && (
            <div data-testid="loading-lobbies" className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
            </div>
          )}

          {error && (
            <Card className="bg-red-900/20 border-red-500/50">
              <CardContent className="py-6">
                <p data-testid="error-lobbies" className="text-red-400 text-center">
                  Failed to load worlds. Please try again.
                </p>
              </CardContent>
            </Card>
          )}

          {!isLoading && !error && lobbies && lobbies.length === 0 && (
            <Card className="bg-gray-800/50 border-gray-700 border-dashed">
              <CardContent className="py-12 text-center">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                <p data-testid="text-no-lobbies" className="text-gray-500 text-lg">
                  No worlds available
                </p>
                <p className="text-gray-600 text-sm mt-2">
                  Create a new world to play with friends!
                </p>
              </CardContent>
            </Card>
          )}

          {!isLoading && !error && lobbies && lobbies.length > 0 && (
            <div className="space-y-3">
              {lobbies.map((lobby) => (
                <Card 
                  key={lobby.id} 
                  data-testid={`card-lobby-${lobby.id}`}
                  className="bg-gray-800/80 border-gray-700 hover:border-purple-500/50 transition-colors"
                >
                  <CardContent className="py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center border border-purple-500/30">
                        <Globe className="w-6 h-6 text-purple-400" />
                      </div>
                      <div>
                        <h3 
                          data-testid={`text-lobby-name-${lobby.id}`}
                          className="text-lg font-bold text-white"
                        >
                          {lobby.name}
                        </h3>
                        <p 
                          data-testid={`text-lobby-host-${lobby.id}`}
                          className="text-sm text-gray-400"
                        >
                          Host: {lobby.hostName}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p 
                          data-testid={`text-lobby-players-${lobby.id}`}
                          className="text-lg font-mono text-purple-400"
                        >
                          <Users className="w-4 h-4 inline mr-1" />
                          {lobby.playerCount}/{lobby.maxPlayers}
                        </p>
                        <p 
                          data-testid={`text-lobby-status-${lobby.id}`}
                          className={`text-xs ${
                            lobby.isStarted ? 'text-yellow-400' : 'text-green-400'
                          }`}
                        >
                          {lobby.isStarted ? 'In Progress' : 'Waiting'}
                        </p>
                      </div>
                      <Button
                        data-testid={`button-join-lobby-${lobby.id}`}
                        onClick={() => handleJoinLobby(lobby.id)}
                        disabled={lobby.isStarted || lobby.playerCount >= lobby.maxPlayers || joinMutation.isPending}
                        className="bg-green-600 hover:bg-green-500 disabled:bg-gray-600"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Join
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </motion.div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="bg-gray-800 border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-purple-400 text-xl">Create Multiplayer World</DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">World Name</label>
                <Input
                  data-testid="input-lobby-name"
                  placeholder="Enter world name..."
                  value={newLobbyName}
                  onChange={(e) => setNewLobbyName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateLobby()}
                  className="bg-gray-700 border-gray-600 text-white"
                  maxLength={50}
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Number of Players</label>
                <div className="grid grid-cols-6 gap-2">
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <Button
                      key={num}
                      data-testid={`button-players-${num}`}
                      type="button"
                      variant={maxPlayers === num ? "default" : "outline"}
                      onClick={() => setMaxPlayers(num)}
                      className={maxPlayers === num 
                        ? "bg-purple-600 hover:bg-purple-500 text-white" 
                        : "bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
                      }
                    >
                      {num}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Each player gets their own AI rival for 6v6 battles
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                data-testid="button-cancel-create"
                variant="ghost"
                onClick={() => setIsCreateDialogOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                data-testid="button-confirm-create"
                onClick={handleCreateLobby}
                disabled={!newLobbyName.trim() || createMutation.isPending}
                className="bg-purple-600 hover:bg-purple-500"
              >
                {createMutation.isPending ? 'Creating...' : 'Create World'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
