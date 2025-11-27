import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Cpu, Activity } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';

interface TrainingVisualizerProps {
  isTraining: boolean;
  agentName: string;
  onComplete: () => void;
}

export function TrainingVisualizer({ isTraining, agentName, onComplete }: TrainingVisualizerProps) {
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState(0.8);

  useEffect(() => {
    if (!isTraining) {
        setEpoch(0);
        setLoss(0.8);
        return;
    }

    const interval = setInterval(() => {
      setEpoch(prev => {
        if (prev >= 100) {
            clearInterval(interval);
            setTimeout(onComplete, 500);
            return 100;
        }
        // Simulate loss going down
        setLoss(l => Math.max(0.01, l * 0.95));
        return prev + 2; // Speed of training
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isTraining, onComplete]);

  return (
    <AnimatePresence>
      {isTraining && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-4 right-4 z-50 w-80"
        >
          <Card className="bg-slate-900/90 border-purple-500 text-purple-100 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-game text-purple-300">
                   <Brain className="w-4 h-4 animate-pulse" />
                   TRAINING_THREAD
                </div>
                <div className="text-[10px] font-mono text-slate-400">PID: {Math.floor(Math.random() * 9000) + 1000}</div>
              </div>
              
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono uppercase">
                   <span>Replaying Experience...</span>
                   <span>{epoch}%</span>
                </div>
                <Progress value={epoch} className="h-1 bg-purple-900" />
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-300 bg-black/40 p-2 rounded border border-purple-500/20">
                 <div className="flex items-center gap-1">
                   <Cpu className="w-3 h-3" />
                   <span>EPOCH: {Math.floor(epoch / 10)}</span>
                 </div>
                 <div className="flex items-center gap-1 text-green-400">
                   <Activity className="w-3 h-3" />
                   <span>LOSS: {loss.toFixed(4)}</span>
                 </div>
              </div>
              
              <div className="text-[10px] font-mono text-purple-400/70 truncate">
                 {`> Optimizing weights for opponent_level_scale...`}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
