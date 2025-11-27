import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  Plus, 
  Play, 
  Trash2, 
  Globe, 
  Calendar, 
  Swords,
  MapPin,
  Loader2
} from 'lucide-react';
import { api, GameState } from '@/lib/api';

interface WorldSave {
  id: string;
  name: string;
  createdAt: string;
  lastPlayed: string;
  playerLevel: number;
  teamSize: number;
  position: { x: number; y: number };
}

export default function SinglePlayerMenu() {
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newWorldName, setNewWorldName] = useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [worldToDelete, setWorldToDelete] = useState<WorldSave | null>(null);

  const { data: authData, isLoading: authLoading } = useQuery({
    queryKey: ['auth'],
    queryFn: api.auth.me,
    retry: false,
  });

  const { data: gameData, isLoading: gameLoading } = useQuery<GameState>({
    queryKey: ['gameState'],
    queryFn: api.game.load,
    enabled: !!authData && !('message' in authData),
    retry: false,
  });

  const isAuthenticated = !!authData && !('message' in authData);
  const hasExistingWorld = !!gameData && gameData.player;

  const worldSave: WorldSave | null = hasExistingWorld && gameData ? {
    id: 'current',
    name: gameData.player.name ? `${gameData.player.name}'s World` : 'My World',
    createdAt: new Date().toISOString(),
    lastPlayed: new Date().toISOString(),
    playerLevel: gameData.player.level || 1,
    teamSize: gameData.player.team?.length || 0,
    position: gameData.player.position || { x: 0, y: 0 }
  } : null;

  const handleCreateWorld = () => {
    if (newWorldName.trim()) {
      setIsCreateDialogOpen(false);
      setNewWorldName('');
      setLocation('/game');
    }
  };

  const handlePlayWorld = () => {
    setLocation('/game');
  };

  const handleDeleteWorld = () => {
    setIsDeleteDialogOpen(false);
    setWorldToDelete(null);
  };

  const confirmDelete = (world: WorldSave) => {
    setWorldToDelete(world);
    setIsDeleteDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-black p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <Button
            data-testid="button-back-title"
            variant="ghost"
            size="sm"
            onClick={() => setLocation('/')}
            className="text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl md:text-4xl font-bold text-cyan-400 font-mono tracking-wider">
            SINGLE PLAYER
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Button
            data-testid="button-create-world"
            onClick={() => isAuthenticated ? setLocation('/game') : setIsCreateDialogOpen(true)}
            className="w-full h-20 text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 text-white shadow-lg shadow-green-500/25 border border-green-400/30"
          >
            <Plus className="w-7 h-7 mr-3" />
            {hasExistingWorld ? 'START NEW WORLD' : 'CREATE NEW WORLD'}
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-semibold text-gray-400 mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5" />
            YOUR WORLDS
          </h2>

          {(authLoading || gameLoading) && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
            </div>
          )}

          {!authLoading && !gameLoading && !worldSave && (
            <Card className="bg-gray-800/50 border-gray-700 border-dashed">
              <CardContent className="py-12 text-center">
                <Globe className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                <p data-testid="text-no-worlds" className="text-gray-500 text-lg">
                  No worlds yet
                </p>
                <p className="text-gray-600 text-sm mt-2">
                  Create a new world to start your adventure!
                </p>
              </CardContent>
            </Card>
          )}

          {worldSave && (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card 
                  data-testid="card-world-current"
                  className="bg-gray-800/80 border-gray-700 hover:border-cyan-500/50 transition-all duration-300 overflow-hidden"
                >
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500" />
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center border border-cyan-500/30">
                            <Globe className="w-6 h-6 text-cyan-400" />
                          </div>
                          <div>
                            <h3 
                              data-testid="text-world-name"
                              className="text-xl font-bold text-white"
                            >
                              {worldSave.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              Last played just now
                            </p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 mt-4">
                          <div className="flex items-center gap-2 text-gray-400">
                            <Swords className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm">
                              Level <span className="text-white font-semibold">{worldSave.playerLevel}</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-400">
                            <span className="text-lg">🐉</span>
                            <span className="text-sm">
                              Team <span className="text-white font-semibold">{worldSave.teamSize}/6</span>
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-400">
                            <MapPin className="w-4 h-4 text-green-500" />
                            <span className="text-sm text-white font-mono">
                              {Math.round(worldSave.position.x / 64)}, {Math.round(worldSave.position.y / 64)}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-3">
                        <Button
                          data-testid="button-delete-world"
                          variant="outline"
                          size="icon"
                          onClick={() => confirmDelete(worldSave)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10 border-gray-600"
                        >
                          <Trash2 className="w-5 h-5" />
                        </Button>
                        <Button
                          data-testid="button-play-world"
                          onClick={handlePlayWorld}
                          className="h-12 px-8 text-lg font-bold bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white shadow-lg shadow-cyan-500/25"
                        >
                          <Play className="w-5 h-5 mr-2" />
                          PLAY
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>
          )}
        </motion.div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="bg-gray-800 border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-cyan-400 text-xl">Create New World</DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">World Name</label>
                <Input
                  data-testid="input-world-name"
                  placeholder="Enter world name..."
                  value={newWorldName}
                  onChange={(e) => setNewWorldName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateWorld()}
                  className="bg-gray-700 border-gray-600 text-white text-lg h-12"
                  maxLength={30}
                />
              </div>
              <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
                <h4 className="text-sm font-semibold text-gray-300 mb-2">World Settings</h4>
                <div className="text-sm text-gray-500 space-y-1">
                  <p>• Procedural infinite world generation</p>
                  <p>• AI rivals with neural network learning</p>
                  <p>• 1000+ unique monster species</p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                data-testid="button-cancel-create-world"
                variant="ghost"
                onClick={() => setIsCreateDialogOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                data-testid="button-confirm-create-world"
                onClick={handleCreateWorld}
                disabled={!newWorldName.trim()}
                className="bg-green-600 hover:bg-green-500"
              >
                Create World
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="bg-gray-800 border-gray-700">
            <DialogHeader>
              <DialogTitle className="text-red-400 text-xl">Delete World?</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-gray-300">
                Are you sure you want to delete <span className="font-bold text-white">{worldToDelete?.name}</span>?
              </p>
              <p className="text-gray-500 text-sm mt-2">
                This action cannot be undone. All progress will be lost.
              </p>
            </div>
            <DialogFooter>
              <Button
                data-testid="button-cancel-delete"
                variant="ghost"
                onClick={() => setIsDeleteDialogOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                data-testid="button-confirm-delete"
                onClick={handleDeleteWorld}
                className="bg-red-600 hover:bg-red-500"
              >
                Delete World
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
