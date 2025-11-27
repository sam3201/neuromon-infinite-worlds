import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Cpu, Network, Activity, Zap, Target, Shield, Sword } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Player, Rival, Pokemon, Move } from '@/game/types';
import { MOVES, TYPE_CHART } from '@/game/constants';
import { ElementType } from '@/game/types';

const isSuperEffective = (attackerType: ElementType, defenderType: ElementType): boolean => {
  const strengths = TYPE_CHART[attackerType] || [];
  return strengths.includes(defenderType);
};

interface AIPlayerAgentProps {
  player: Player;
  rival: Rival;
  isInBattle: boolean;
  onPlayerMove: (newPos: { x: number; y: number }) => void;
  onBattleAction: (action: 'attack' | 'item', moveIndex?: number) => void;
}

type AIState = 'exploring' | 'hunting' | 'battling' | 'healing' | 'thinking';

interface ThoughtLog {
  id: number;
  text: string;
  type: 'info' | 'action' | 'decision' | 'combat';
}

export function AIPlayerAgent({ 
  player, 
  rival, 
  isInBattle, 
  onPlayerMove, 
  onBattleAction 
}: AIPlayerAgentProps) {
  const [aiState, setAiState] = useState<AIState>('exploring');
  const [thoughts, setThoughts] = useState<ThoughtLog[]>([]);
  const [confidence, setConfidence] = useState(75);
  const [explorationReward, setExplorationReward] = useState(50);
  const thoughtIdRef = useRef(0);

  const addThought = useCallback((text: string, type: ThoughtLog['type'] = 'info') => {
    thoughtIdRef.current += 1;
    setThoughts(prev => [...prev.slice(-4), { id: thoughtIdRef.current, text, type }]);
  }, []);

  const calculateBattleMove = useCallback((playerMon: Pokemon, rivalMon: Pokemon): number => {
    const moves = playerMon.moves.map(moveId => MOVES[moveId]).filter(Boolean);
    if (moves.length === 0) return 0;

    let bestMoveIndex = 0;
    let bestScore = -Infinity;

    moves.forEach((move, index) => {
      let score = move.power;
      
      if (isSuperEffective(move.element, rivalMon.element)) {
        score *= 1.5;
        addThought(`${move.name} is super effective!`, 'combat');
      }
      
      const estimatedDamage = Math.max(1, playerMon.attack + move.power - rivalMon.defense);
      if (estimatedDamage >= rivalMon.hp) {
        score += 100;
      }

      if (score > bestScore) {
        bestScore = score;
        bestMoveIndex = index;
      }
    });

    return bestMoveIndex;
  }, [addThought]);

  useEffect(() => {
    if (!isInBattle) {
      const moveInterval = setInterval(() => {
        const distToRival = Math.sqrt(
          Math.pow(player.position.x - rival.position.x, 2) +
          Math.pow(player.position.y - rival.position.y, 2)
        );

        if (distToRival < 200) {
          setAiState('hunting');
          addThought('Target acquired. Initiating pursuit...', 'action');
          
          const dx = rival.position.x - player.position.x;
          const dy = rival.position.y - player.position.y;
          const moveX = dx !== 0 ? (dx > 0 ? 32 : -32) : 0;
          const moveY = dy !== 0 ? (dy > 0 ? 32 : -32) : 0;
          
          onPlayerMove({
            x: player.position.x + moveX,
            y: player.position.y + moveY
          });
        } else {
          setAiState('exploring');
          
          const randomAngle = Math.random() * Math.PI * 2;
          const moveX = Math.cos(randomAngle) * 32;
          const moveY = Math.sin(randomAngle) * 32;
          
          if (Math.random() > 0.7) {
            addThought('Scanning environment for targets...', 'info');
          }
          
          onPlayerMove({
            x: player.position.x + moveX,
            y: player.position.y + moveY
          });
          
          setExplorationReward(prev => Math.min(100, prev + Math.random() * 5));
        }
      }, 800);

      return () => clearInterval(moveInterval);
    }
  }, [isInBattle, player.position, rival.position, onPlayerMove, addThought]);

  useEffect(() => {
    if (isInBattle && player.team[0] && rival.team[0]) {
      setAiState('battling');
      
      const battleInterval = setInterval(() => {
        const playerMon = player.team[0];
        const rivalMon = rival.team[0];
        
        if (playerMon.hp <= 0 || rivalMon.hp <= 0) return;

        const hpPercent = (playerMon.hp / playerMon.maxHp) * 100;
        
        if (hpPercent < 30 && player.inventory.oranBerries > 0) {
          addThought('HP critical! Using healing item...', 'decision');
          setConfidence(prev => Math.max(20, prev - 10));
          onBattleAction('item');
        } else {
          const moveIndex = calculateBattleMove(playerMon, rivalMon);
          const move = MOVES[playerMon.moves[moveIndex]];
          addThought(`Executing ${move?.name || 'attack'}...`, 'combat');
          setConfidence(prev => Math.min(100, prev + 5));
          onBattleAction('attack', moveIndex);
        }
      }, 2000);

      return () => clearInterval(battleInterval);
    }
  }, [isInBattle, player.team, rival.team, player.inventory, calculateBattleMove, onBattleAction, addThought]);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="fixed top-4 left-4 w-80 pointer-events-none z-50"
    >
      <Card className="bg-black/80 border-cyan-500/50 backdrop-blur-md text-cyan-50 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
        <CardHeader className="pb-2 border-b border-cyan-500/20">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-ui tracking-widest flex items-center gap-2 text-cyan-400">
              <Brain className="w-4 h-4 animate-pulse" />
              AI PLAYER AGENT
            </CardTitle>
            <Badge 
              variant="outline" 
              className={`text-[10px] font-mono border-cyan-500/50 ${
                aiState === 'battling' ? 'bg-red-500/20 text-red-400' :
                aiState === 'hunting' ? 'bg-orange-500/20 text-orange-400' :
                'bg-cyan-500/20 text-cyan-400'
              }`}
            >
              {aiState.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-gray-400">
            <div className="flex items-center gap-1">
              <Cpu className="w-3 h-3 text-cyan-400" />
              <span>MODEL: GPT-BATTLE</span>
            </div>
            <div className="flex items-center gap-1">
              <Network className="w-3 h-3 text-cyan-400" />
              <span>PARAMS: 7B</span>
            </div>
            <div className="flex items-center gap-1">
              <Sword className="w-3 h-3 text-red-400" />
              <span>ATK: {player.team[0]?.attack || 0}</span>
            </div>
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-blue-400" />
              <span>DEF: {player.team[0]?.defense || 0}</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-ui uppercase text-cyan-400/80">
              <span>Battle Confidence</span>
              <span>{Math.round(confidence)}%</span>
            </div>
            <Progress value={confidence} className="h-1 bg-cyan-500/20" />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-ui uppercase text-cyan-400/80">
              <span>Exploration Progress</span>
              <span>{Math.round(explorationReward)}%</span>
            </div>
            <Progress value={explorationReward} className="h-1 bg-green-500/20" />
          </div>

          <div className="bg-black/50 rounded p-2 border border-cyan-500/20">
            <div className="text-[10px] font-ui uppercase text-cyan-400/80 mb-1">
              Neural Log
            </div>
            <ul className="text-[9px] font-mono text-cyan-300/70 space-y-0.5 max-h-20 overflow-hidden">
              <AnimatePresence>
                {thoughts.map((thought) => (
                  <motion.li
                    key={thought.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className={
                      thought.type === 'combat' ? 'text-red-400' :
                      thought.type === 'decision' ? 'text-yellow-400' :
                      thought.type === 'action' ? 'text-green-400' :
                      'text-cyan-300/70'
                    }
                  >
                    {`> ${thought.text}`}
                  </motion.li>
                ))}
              </AnimatePresence>
              <li className="animate-pulse">{`> ${aiState === 'battling' ? 'Calculating optimal strategy...' : 'Processing environment data...'}`}</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
