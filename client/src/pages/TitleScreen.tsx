import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Gamepad2, Users, Settings, Info, Volume2, VolumeX, Sparkles } from 'lucide-react';

export default function TitleScreen() {
  const [, setLocation] = useLocation();
  const [showMenu, setShowMenu] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    const timer = setTimeout(() => setShowMenu(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/30 to-black overflow-hidden relative">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute w-1 h-1 bg-cyan-400/50 rounded-full"
          style={{ left: `${particle.x}%`, top: `${particle.y}%` }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      <div className="absolute top-4 right-4 flex gap-2 z-20">
        <Button
          data-testid="button-toggle-sound"
          variant="ghost"
          size="icon"
          onClick={() => setIsMuted(!isMuted)}
          className="text-gray-400 hover:text-cyan-400"
        >
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </Button>
        <Button
          data-testid="button-settings"
          variant="ghost"
          size="icon"
          className="text-gray-400 hover:text-cyan-400"
        >
          <Settings className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex flex-col items-center justify-center min-h-screen px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-center mb-12"
        >
          <div className="relative">
            <motion.div
              animate={{ 
                textShadow: [
                  "0 0 20px rgba(0, 255, 255, 0.5)",
                  "0 0 40px rgba(0, 255, 255, 0.8)",
                  "0 0 20px rgba(0, 255, 255, 0.5)"
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <h1 className="text-6xl md:text-8xl font-bold font-mono tracking-wider mb-2">
                <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 text-transparent bg-clip-text">
                  NEURO
                </span>
                <span className="text-white">MON</span>
              </h1>
            </motion.div>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
            />
          </div>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-xl md:text-2xl text-cyan-300/80 font-light mt-4 tracking-widest"
          >
            INFINITE WORLDS
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="flex items-center justify-center gap-2 mt-2 text-gray-500"
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-sm tracking-wider">Neural Network AI Battles</span>
            <Sparkles className="w-4 h-4" />
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {showMenu && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col gap-4 w-full max-w-md"
            >
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  data-testid="button-singleplayer"
                  onClick={() => setLocation('/singleplayer')}
                  className="w-full h-16 text-xl font-bold bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white shadow-lg shadow-cyan-500/25 border border-cyan-400/30"
                >
                  <Gamepad2 className="w-6 h-6 mr-3" />
                  SINGLE PLAYER
                </Button>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  data-testid="button-multiplayer"
                  onClick={() => setLocation('/lobbies')}
                  className="w-full h-16 text-xl font-bold bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white shadow-lg shadow-purple-500/25 border border-purple-400/30"
                >
                  <Users className="w-6 h-6 mr-3" />
                  MULTIPLAYER
                </Button>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  data-testid="button-experiment"
                  onClick={() => setLocation('/experiment')}
                  variant="outline"
                  className="w-full h-14 text-lg font-semibold bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 border-gray-600 hover:border-gray-500"
                >
                  <Sparkles className="w-5 h-5 mr-3" />
                  AI EXPERIMENT MODE
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 flex flex-col items-center gap-2"
        >
          <div className="flex items-center gap-4 text-gray-600">
            <Button
              data-testid="button-about"
              variant="ghost"
              size="sm"
              className="text-gray-500 hover:text-cyan-400"
            >
              <Info className="w-4 h-4 mr-1" />
              About
            </Button>
          </div>
          <p className="text-gray-600 text-xs tracking-wider">
            v1.0.0 • © 2024 NeuroMon
          </p>
        </motion.div>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/10 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent" />
      </div>
    </div>
  );
}
