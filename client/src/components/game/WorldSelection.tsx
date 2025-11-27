import React, { useState, useEffect } from 'react';
import { api, World } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Users, User, Plus, Trash2, Play } from 'lucide-react';

interface WorldSelectionProps {
  onSelectWorld: (world: World) => void;
  onLogout: () => void;
  username: string;
}

export function WorldSelection({ onSelectWorld, onLogout, username }: WorldSelectionProps) {
  const [worlds, setWorlds] = useState<World[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newWorldName, setNewWorldName] = useState('');
  const [newWorldMode, setNewWorldMode] = useState<'single' | 'multiplayer'>('single');
  const [maxPlayers, setMaxPlayers] = useState(2);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadWorlds();
  }, []);

  const loadWorlds = async () => {
    try {
      const data = await api.worlds.getAll();
      setWorlds(data);
    } catch (error) {
      console.error('Failed to load worlds:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWorld = async () => {
    if (!newWorldName.trim()) return;
    
    setCreating(true);
    try {
      const world = await api.worlds.create({
        name: newWorldName,
        mode: newWorldMode,
        maxPlayers: newWorldMode === 'multiplayer' ? maxPlayers : 1
      });
      setWorlds(prev => [...prev, world]);
      setShowCreate(false);
      setNewWorldName('');
      onSelectWorld(world);
    } catch (error) {
      console.error('Failed to create world:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteWorld = async (worldId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.worlds.delete(worldId);
      setWorlds(prev => prev.filter(w => w.id !== worldId));
    } catch (error) {
      console.error('Failed to delete world:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-black flex flex-col items-center justify-center p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-cyan-400 font-mono tracking-wider mb-2">
          NEURO_MON
        </h1>
        <p className="text-gray-400">Welcome, {username}</p>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onLogout}
          className="mt-2 text-gray-500 hover:text-red-400"
          data-testid="button-logout"
        >
          Logout
        </Button>
      </div>

      <Card className="w-full max-w-2xl bg-gray-800/80 border-gray-700">
        <CardHeader className="border-b border-gray-700">
          <CardTitle className="text-xl text-cyan-400 font-mono flex items-center gap-2">
            <Globe className="w-5 h-5" />
            SELECT WORLD
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {loading ? (
            <div className="text-center text-gray-400 py-8">Loading worlds...</div>
          ) : (
            <>
              <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                {worlds.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    No worlds yet. Create your first world!
                  </div>
                ) : (
                  worlds.map(world => (
                    <motion.div
                      key={world.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group relative"
                    >
                      <button
                        onClick={() => onSelectWorld(world)}
                        className="w-full p-4 bg-gray-900/50 border border-gray-700 rounded-lg hover:border-cyan-500 transition-all flex items-center justify-between"
                        data-testid={`button-world-${world.id}`}
                      >
                        <div className="flex items-center gap-3">
                          {world.mode === 'multiplayer' ? (
                            <Users className="w-5 h-5 text-purple-400" />
                          ) : (
                            <User className="w-5 h-5 text-cyan-400" />
                          )}
                          <div className="text-left">
                            <div className="text-white font-medium">{world.name}</div>
                            <div className="text-xs text-gray-500">
                              {world.mode === 'multiplayer' 
                                ? `Multiplayer (${world.playerCount || 0}/${world.maxPlayers})` 
                                : 'Single Player'}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Play className="w-4 h-4 text-green-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <button
                            onClick={(e) => handleDeleteWorld(world.id, e)}
                            className="p-1 text-gray-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                            data-testid={`button-delete-${world.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </button>
                    </motion.div>
                  ))
                )}
              </div>

              <AnimatePresence>
                {showCreate ? (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 border-t border-gray-700 pt-4"
                  >
                    <Input
                      placeholder="World Name"
                      value={newWorldName}
                      onChange={(e) => setNewWorldName(e.target.value)}
                      className="bg-gray-900 border-gray-700"
                      data-testid="input-world-name"
                    />
                    
                    <div className="flex gap-2">
                      <Button
                        variant={newWorldMode === 'single' ? 'default' : 'outline'}
                        onClick={() => setNewWorldMode('single')}
                        className="flex-1"
                        data-testid="button-mode-single"
                      >
                        <User className="w-4 h-4 mr-2" />
                        Single Player
                      </Button>
                      <Button
                        variant={newWorldMode === 'multiplayer' ? 'default' : 'outline'}
                        onClick={() => setNewWorldMode('multiplayer')}
                        className="flex-1"
                        data-testid="button-mode-multi"
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Multiplayer
                      </Button>
                    </div>

                    {newWorldMode === 'multiplayer' && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-400">Max Players:</span>
                        <div className="flex gap-1">
                          {[2, 3, 4, 5, 6].map(n => (
                            <Button
                              key={n}
                              size="sm"
                              variant={maxPlayers === n ? 'default' : 'outline'}
                              onClick={() => setMaxPlayers(n)}
                              data-testid={`button-max-${n}`}
                            >
                              {n}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        onClick={() => setShowCreate(false)}
                        className="flex-1"
                        data-testid="button-cancel-create"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleCreateWorld}
                        disabled={!newWorldName.trim() || creating}
                        className="flex-1 bg-cyan-600 hover:bg-cyan-500"
                        data-testid="button-confirm-create"
                      >
                        {creating ? 'Creating...' : 'Create World'}
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <Button
                    onClick={() => setShowCreate(true)}
                    className="w-full bg-purple-600 hover:bg-purple-500"
                    data-testid="button-new-world"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create New World
                  </Button>
                )}
              </AnimatePresence>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
