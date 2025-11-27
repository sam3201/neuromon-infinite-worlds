import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Brain, Cpu, Network, Zap } from 'lucide-react';
import { Rival } from '../../game/types';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface RivalAIProps {
  rival: Rival;
}

export function RivalAI({ rival }: RivalAIProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="fixed top-4 right-4 w-80 pointer-events-none"
    >
      <Card className="bg-black/80 border-primary/50 backdrop-blur-md text-primary-foreground shadow-[0_0_15px_rgba(124,58,237,0.3)]">
        <CardHeader className="pb-2 border-b border-primary/20">
          <div className="flex items-center justify-between">
             <CardTitle className="text-sm font-ui tracking-widest flex items-center gap-2 text-primary">
                <Brain className="w-4 h-4 animate-pulse" />
                NEURAL AGENT V9
             </CardTitle>
             <Badge variant="outline" className="text-[10px] font-mono bg-primary/20 border-primary/50 text-primary">
               {rival.state.toUpperCase()}
             </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-muted-foreground">
             <div className="flex items-center gap-1">
               <Cpu className="w-3 h-3" />
               <span>LOSS: 0.042</span>
             </div>
             <div className="flex items-center gap-1">
               <Network className="w-3 h-3" />
               <span>NODES: 4.2M</span>
             </div>
             <div className="flex items-center gap-1">
               <Activity className="w-3 h-3" />
               <span>EPSILON: 0.15</span>
             </div>
             <div className="flex items-center gap-1">
               <Zap className="w-3 h-3" />
               <span>LR: 1e-4</span>
             </div>
          </div>

          {/* Decision Visualization */}
          <div className="space-y-1">
             <div className="flex justify-between text-[10px] font-ui uppercase text-primary/80">
                <span>Exploration Reward</span>
                <span>92%</span>
             </div>
             <Progress value={92} className="h-1 bg-primary/20" />
          </div>
          
          <div className="space-y-1">
             <div className="flex justify-between text-[10px] font-ui uppercase text-secondary/80">
                <span>Battle Confidence</span>
                <span>{rival.state === 'battling' ? '98%' : '12%'}</span>
             </div>
             <Progress value={rival.state === 'battling' ? 98 : 12} className="h-1 bg-secondary/20" />
          </div>

          {/* "Thought" Log */}
          <div className="h-20 overflow-hidden relative font-mono text-[10px] text-green-400/80 bg-black/50 p-2 rounded border border-green-900/30">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
            <ul className="space-y-1">
               <li className="opacity-50">{`> Scanning sector (x:${Math.floor(rival.position.x)}, y:${Math.floor(rival.position.y)})`}</li>
               <li className="opacity-70">{`> Terrain analysis: OPTIMAL`}</li>
               <li className="opacity-90">{`> Player detected. Calculating trajectory...`}</li>
               <li className="animate-pulse">{`> ${rival.state === 'idle' ? 'Waiting for input...' : 'Executing movement policy...'}`}</li>
            </ul>
          </div>

        </CardContent>
      </Card>
    </motion.div>
  );
}
