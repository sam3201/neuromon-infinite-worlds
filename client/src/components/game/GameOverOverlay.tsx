import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Player } from '../../game/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skull, Eye, RotateCcw, Trophy, Zap, Target } from 'lucide-react';

interface GameOverOverlayProps {
  isOpen: boolean;
  player: Player;
  battlesWon?: number;
  onSpectatorMode: () => void;
  onNewGame: () => void;
}

export function GameOverOverlay({ 
  isOpen, 
  player, 
  battlesWon = 0,
  onSpectatorMode, 
  onNewGame 
}: GameOverOverlayProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
        data-testid="overlay-game-over"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900/30 via-black to-black pointer-events-none" />
        
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="relative z-10 max-w-lg w-full"
        >
          <Card className="bg-gray-900/90 border-red-500/50 backdrop-blur-md">
            <CardHeader className="text-center border-b border-red-500/30 pb-6">
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="flex justify-center mb-4"
              >
                <div className="w-20 h-20 rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center">
                  <Skull className="w-10 h-10 text-red-500" />
                </div>
              </motion.div>
              <CardTitle className="text-4xl font-bold text-red-500 font-mono tracking-wider">
                GAME OVER
              </CardTitle>
              <p className="text-gray-400 text-sm mt-2">All NeuroMons have been defeated</p>
            </CardHeader>
            
            <CardContent className="pt-6 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="grid grid-cols-2 gap-4"
              >
                <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 text-center">
                  <Zap className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-cyan-400" data-testid="text-final-level">
                    {player.level}
                  </div>
                  <div className="text-xs text-gray-400">Final Level</div>
                </div>
                
                <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 text-center">
                  <Trophy className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-yellow-400" data-testid="text-battles-won">
                    {battlesWon}
                  </div>
                  <div className="text-xs text-gray-400">Battles Won</div>
                </div>
                
                <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 text-center">
                  <Target className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-purple-400" data-testid="text-team-size">
                    {player.team.length}
                  </div>
                  <div className="text-xs text-gray-400">Team Size</div>
                </div>
                
                <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700 text-center">
                  <div className="text-2xl mb-2">💰</div>
                  <div className="text-2xl font-bold text-green-400" data-testid="text-final-credits">
                    {player.money}
                  </div>
                  <div className="text-xs text-gray-400">Credits Earned</div>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="space-y-3"
              >
                <Button
                  onClick={onSpectatorMode}
                  variant="outline"
                  className="w-full bg-gray-800/50 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/20 hover:border-cyan-400 py-6"
                  data-testid="button-spectator-mode"
                >
                  <Eye className="w-5 h-5 mr-2" />
                  Enter Spectator Mode
                </Button>
                <p className="text-xs text-gray-500 text-center">Watch the world continue without interaction</p>
                
                <Button
                  onClick={onNewGame}
                  className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 py-6"
                  data-testid="button-new-game"
                >
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Start New Game
                </Button>
                <p className="text-xs text-gray-500 text-center">Reset all progress and begin again</p>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
