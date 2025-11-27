import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pokemon, Rival, ElementType, Player, WildPokemon, RarityType, StatusEffect, StatusState } from '../../game/types';
import { RARITY_REWARDS, TYPE_COLORS } from '../../game/constants';
import {
  getMoveByName,
  calculateMoveDamage,
  getTypeEffectiveness,
  canAct,
  applyStatusEffect,
  processStatusDamage,
  updateStatusTurns,
  wakeOnHit,
  thawOnFireHit,
  getEffectivenessLabel,
  getStatusIcon,
  getStatusColor,
  checkAccuracy,
  STATUS_EFFECTS,
  StatusEffectType,
  MoveData
} from '../../game/battle-utils';
import { getSpriteFilter, getRarityGlow, getRarityAnimation } from '../../game/sprite-utils';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import fireMon from '@assets/generated_images/pixel_art_monster_fire_type.png';
import waterMon from '@assets/generated_images/pixel_art_monster_water_type.png';
import grassMon from '@assets/generated_images/pixel_art_monster_grass_type.png';
import captureBall from '@assets/generated_images/pixel_art_capture_ball_icon.png';

interface BattleOverlayProps {
  isOpen: boolean;
  rival?: Rival;
  wildPokemon?: WildPokemon;
  player: Player;
  onClose: (result: { winner: 'player' | 'rival' | 'escape', reward?: number, updatedTeam?: Pokemon[], captured?: boolean }) => void;
  onGameOver?: () => void;
  onUseItem?: (itemType: 'oranBerry' | 'sitrusBerry') => void;
}

const getMonsterImage = (element: ElementType): string => {
  switch (element) {
    case 'fire': return fireMon;
    case 'water': return waterMon;
    case 'grass': return grassMon;
    default: return fireMon;
  }
};

interface BattlePokemon extends Pokemon {
  statusState: StatusState;
}

export function BattleOverlay({ isOpen, rival, wildPokemon, player, onClose, onGameOver, onUseItem }: BattleOverlayProps) {
  const [log, setLog] = useState<string[]>([]);
  const [playerMon, setPlayerMon] = useState<BattlePokemon | null>(null);
  const [opponentMon, setOpponentMon] = useState<BattlePokemon | null>(null);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [battleEnded, setBattleEnded] = useState(false);
  const [currentTeamIndex, setCurrentTeamIndex] = useState<number>(0);
  const [teamHpState, setTeamHpState] = useState<Map<string, number>>(new Map());
  const [teamStatusState, setTeamStatusState] = useState<Map<string, StatusState>>(new Map());
  const [showSwitchMenu, setShowSwitchMenu] = useState(false);
  const [showItemsMenu, setShowItemsMenu] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureSuccess, setCaptureSuccess] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [turnNumber, setTurnNumber] = useState(1);
  
  const isWildBattle = !!wildPokemon && !rival;
  const opponentName = rival?.name || (wildPokemon?.isMega ? `MEGA ${wildPokemon?.name}` : wildPokemon?.isBoss ? `BOSS ${wildPokemon?.name}` : wildPokemon?.name) || 'Opponent';

  const findNextAlivePokemon = useCallback((team: Pokemon[], startIndex: number, hpState: Map<string, number>): number => {
    for (let i = startIndex + 1; i < team.length; i++) {
      const hp = hpState.get(team[i].id) ?? team[i].hp;
      if (hp > 0) return i;
    }
    for (let i = 0; i < startIndex; i++) {
      const hp = hpState.get(team[i].id) ?? team[i].hp;
      if (hp > 0) return i;
    }
    return -1;
  }, []);

  const isEntireTeamFainted = useCallback((team: Pokemon[], hpState: Map<string, number>): boolean => {
    return team.every(mon => {
      const hp = hpState.get(mon.id) ?? mon.hp;
      return hp <= 0;
    });
  }, []);
  
  useEffect(() => {
    if (!isOpen || !player.team[0]) return;
    
    const opponentPokemon = wildPokemon 
      ? { 
          id: wildPokemon.id,
          name: wildPokemon.name,
          element: wildPokemon.element,
          rarity: wildPokemon.rarity,
          level: wildPokemon.level,
          hp: wildPokemon.hp,
          maxHp: wildPokemon.maxHp,
          baseHp: Math.floor(wildPokemon.maxHp / (1 + (wildPokemon.level - 1) * 0.01)),
          attack: wildPokemon.attack,
          defense: wildPokemon.defense,
          moves: wildPokemon.moves,
          sprite: wildPokemon.sprite
        } as Pokemon
      : rival?.team[0];
    
    if (!opponentPokemon) return;
    
    const initialHpState = new Map<string, number>();
    const initialStatusState = new Map<string, StatusState>();
    player.team.forEach(mon => {
      initialHpState.set(mon.id, mon.hp);
      initialStatusState.set(mon.id, { effect: mon.statusEffect || 'none', turnsRemaining: mon.statusTurns || 0 });
    });
    setTeamHpState(initialHpState);
    setTeamStatusState(initialStatusState);
    
    const firstAliveIndex = player.team.findIndex(mon => mon.hp > 0);
    const startIndex = firstAliveIndex >= 0 ? firstAliveIndex : 0;
    
    const playerStatus = initialStatusState.get(player.team[startIndex].id) || { effect: 'none' as StatusEffect, turnsRemaining: 0 };
    
    setCurrentTeamIndex(startIndex);
    setPlayerMon({ 
      ...player.team[startIndex], 
      hp: player.team[startIndex].hp,
      statusState: playerStatus
    });
    setOpponentMon({ 
      ...opponentPokemon, 
      hp: opponentPokemon.hp,
      statusState: { effect: (wildPokemon?.statusEffect || 'none') as StatusEffect, turnsRemaining: wildPokemon?.statusTurns || 0 }
    });
    setIsCapturing(false);
    setCaptureSuccess(false);
    setTurnNumber(1);
    
    const opponentLabel = wildPokemon?.isMega ? `MEGA ${opponentPokemon.name}` : 
                          wildPokemon?.isBoss ? `BOSS ${opponentPokemon.name}` : 
                          opponentPokemon.name;
    setLog([`A wild ${opponentLabel} appeared!`]);
    setIsPlayerTurn(true);
    setBattleEnded(false);
    setIsAnimating(false);
  }, [isOpen, player.team, rival?.team, rival?.name, wildPokemon]);

  const getMoveData = useCallback((moveName: string): MoveData | undefined => {
    return getMoveByName(moveName);
  }, []);

  const handleAttack = useCallback((moveIndex: number) => {
    if (!playerMon || !opponentMon || !isPlayerTurn || battleEnded || isAnimating) return;
    
    setIsAnimating(true);
    
    const actResult = canAct(playerMon.statusState);
    if (!actResult.canAct) {
      setLog(prev => [...prev, `> ${playerMon.name} ${actResult.message}`]);
      
      if (playerMon.statusState.effect === 'frozen' && actResult.message.includes('thawed')) {
        setPlayerMon(prev => prev ? { ...prev, statusState: { effect: 'none', turnsRemaining: 0 } } : null);
      }
      
      setTimeout(() => {
        if (playerMon.statusState.effect === 'sleep') {
          const newStatus = updateStatusTurns(playerMon.statusState);
          setPlayerMon(prev => prev ? { ...prev, statusState: newStatus } : null);
        }
        
        setIsPlayerTurn(false);
        setIsAnimating(false);
        setTimeout(() => handleOpponentTurn(), 500);
      }, 800);
      return;
    }
    
    if (actResult.message) {
      setLog(prev => [...prev, `> ${playerMon.name} ${actResult.message}`]);
      if (actResult.message.includes('thawed') || actResult.message.includes('woke up')) {
        setPlayerMon(prev => prev ? { ...prev, statusState: { effect: 'none', turnsRemaining: 0 } } : null);
      }
    }
    
    const moveName = playerMon.moves[moveIndex] || 'Tackle';
    const moveData = getMoveData(moveName);
    
    if (!moveData) {
      setLog(prev => [...prev, `> ${playerMon.name} used ${moveName}! (Unknown move)`]);
      setIsAnimating(false);
      return;
    }
    
    if (!checkAccuracy(moveData.accuracy)) {
      setLog(prev => [...prev, `> ${playerMon.name} used ${moveData.name}! But it missed!`]);
      setTimeout(() => {
        setIsPlayerTurn(false);
        setIsAnimating(false);
        setTimeout(() => handleOpponentTurn(), 500);
      }, 800);
      return;
    }
    
    const attackMod = STATUS_EFFECTS[playerMon.statusState.effect as StatusEffectType]?.attackModifier || 1;
    
    const damageResult = calculateMoveDamage(
      moveData.basePower,
      playerMon.attack,
      opponentMon.defense,
      moveData.element as ElementType,
      opponentMon.element,
      playerMon.level,
      attackMod
    );
    
    const { label: effLabel, color: effColor } = getEffectivenessLabel(damageResult.effectiveness);
    let logMessage = `> ${playerMon.name} used ${moveData.name}! Dealt ${damageResult.damage} damage.`;
    if (damageResult.isCritical) {
      logMessage += ' Critical hit!';
    }
    if (effLabel) {
      logMessage += ` ${effLabel}`;
    }
    setLog(prev => [...prev, logMessage]);
    
    let newOpponentStatus = opponentMon.statusState;
    if (opponentMon.statusState.effect === 'sleep') {
      newOpponentStatus = wakeOnHit(opponentMon.statusState);
      if (newOpponentStatus.effect === 'none') {
        setLog(prev => [...prev, `> ${opponentMon.name} woke up from the hit!`]);
      }
    }
    if (opponentMon.statusState.effect === 'frozen' && moveData.element === 'fire') {
      newOpponentStatus = thawOnFireHit(opponentMon.statusState, moveData.element as ElementType);
      if (newOpponentStatus.effect === 'none') {
        setLog(prev => [...prev, `> ${opponentMon.name} thawed out from the fire attack!`]);
      }
    }
    
    if (moveData.effectType === 'status' && moveData.effectName && newOpponentStatus.effect === 'none') {
      const statusResult = applyStatusEffect(
        newOpponentStatus,
        moveData.effectName as StatusEffectType,
        moveData.effectChance
      );
      if (statusResult.applied) {
        newOpponentStatus = statusResult.newStatus;
        setLog(prev => [...prev, `> ${opponentMon.name} ${statusResult.message}`]);
      }
    }
    
    const newOpponentHp = Math.max(0, opponentMon.hp - damageResult.damage);
    setOpponentMon(prev => prev ? { 
      ...prev, 
      hp: newOpponentHp,
      statusState: newOpponentStatus
    } : null);
    
    if (moveData.effectType === 'heal') {
      const healAmount = Math.floor(damageResult.damage * 0.5);
      const newPlayerHp = Math.min(playerMon.maxHp, playerMon.hp + healAmount);
      setPlayerMon(prev => prev ? { ...prev, hp: newPlayerHp } : null);
      setLog(prev => [...prev, `> ${playerMon.name} drained ${healAmount} HP!`]);
    }
    
    setTimeout(() => {
      if (newOpponentHp <= 0) {
        setIsAnimating(false);
        return;
      }
      
      const statusDmg = processStatusDamage(newOpponentStatus, opponentMon.maxHp);
      if (statusDmg.damage > 0) {
        const afterStatusHp = Math.max(0, newOpponentHp - statusDmg.damage);
        setOpponentMon(prev => prev ? { ...prev, hp: afterStatusHp } : null);
        setLog(prev => [...prev, `> ${opponentMon.name} ${statusDmg.message}`]);
        
        if (afterStatusHp <= 0) {
          setIsAnimating(false);
          return;
        }
      }
      
      setIsPlayerTurn(false);
      setIsAnimating(false);
      setTimeout(() => handleOpponentTurn(), 500);
    }, 800);
  }, [playerMon, opponentMon, isPlayerTurn, battleEnded, isAnimating, getMoveData]);

  const handleOpponentTurn = useCallback(() => {
    if (!playerMon || !opponentMon || battleEnded) return;
    
    setIsAnimating(true);
    
    const actResult = canAct(opponentMon.statusState);
    if (!actResult.canAct) {
      setLog(prev => [...prev, `> ${opponentMon.name} ${actResult.message}`]);
      
      let newOpponentStatus = opponentMon.statusState;
      if (opponentMon.statusState.effect === 'frozen' && actResult.message.includes('thawed')) {
        newOpponentStatus = { effect: 'none', turnsRemaining: 0 };
      }
      if (opponentMon.statusState.effect === 'sleep') {
        newOpponentStatus = updateStatusTurns(opponentMon.statusState);
      }
      setOpponentMon(prev => prev ? { ...prev, statusState: newOpponentStatus } : null);
      
      setTimeout(() => {
        setTurnNumber(prev => prev + 1);
        setIsPlayerTurn(true);
        setIsAnimating(false);
      }, 800);
      return;
    }
    
    if (actResult.message) {
      setLog(prev => [...prev, `> ${opponentMon.name} ${actResult.message}`]);
      if (actResult.message.includes('thawed') || actResult.message.includes('woke up')) {
        setOpponentMon(prev => prev ? { ...prev, statusState: { effect: 'none', turnsRemaining: 0 } } : null);
      }
    }
    
    const oppMoveName = opponentMon.moves[Math.floor(Math.random() * opponentMon.moves.length)] || 'Tackle';
    const oppMoveData = getMoveData(oppMoveName);
    
    if (!oppMoveData) {
      setLog(prev => [...prev, `> ${opponentMon.name} used ${oppMoveName}!`]);
      setTimeout(() => {
        setTurnNumber(prev => prev + 1);
        setIsPlayerTurn(true);
        setIsAnimating(false);
      }, 800);
      return;
    }
    
    if (!checkAccuracy(oppMoveData.accuracy)) {
      setLog(prev => [...prev, `> ${opponentMon.name} used ${oppMoveData.name}! But it missed!`]);
      setTimeout(() => {
        setTurnNumber(prev => prev + 1);
        setIsPlayerTurn(true);
        setIsAnimating(false);
      }, 800);
      return;
    }
    
    const attackMod = STATUS_EFFECTS[opponentMon.statusState.effect as StatusEffectType]?.attackModifier || 1;
    
    const damageResult = calculateMoveDamage(
      oppMoveData.basePower,
      opponentMon.attack,
      playerMon.defense,
      oppMoveData.element as ElementType,
      playerMon.element,
      opponentMon.level,
      attackMod
    );
    
    const { label: effLabel } = getEffectivenessLabel(damageResult.effectiveness);
    let logMessage = `> ${opponentMon.name} used ${oppMoveData.name}! Dealt ${damageResult.damage} damage.`;
    if (damageResult.isCritical) {
      logMessage += ' Critical hit!';
    }
    if (effLabel) {
      logMessage += ` ${effLabel}`;
    }
    setLog(prev => [...prev, logMessage]);
    
    let newPlayerStatus = playerMon.statusState;
    if (playerMon.statusState.effect === 'sleep') {
      newPlayerStatus = wakeOnHit(playerMon.statusState);
      if (newPlayerStatus.effect === 'none') {
        setLog(prev => [...prev, `> ${playerMon.name} woke up from the hit!`]);
      }
    }
    if (playerMon.statusState.effect === 'frozen' && oppMoveData.element === 'fire') {
      newPlayerStatus = thawOnFireHit(playerMon.statusState, oppMoveData.element as ElementType);
      if (newPlayerStatus.effect === 'none') {
        setLog(prev => [...prev, `> ${playerMon.name} thawed out from the fire attack!`]);
      }
    }
    
    if (oppMoveData.effectType === 'status' && oppMoveData.effectName && newPlayerStatus.effect === 'none') {
      const statusResult = applyStatusEffect(
        newPlayerStatus,
        oppMoveData.effectName as StatusEffectType,
        oppMoveData.effectChance
      );
      if (statusResult.applied) {
        newPlayerStatus = statusResult.newStatus;
        setLog(prev => [...prev, `> ${playerMon.name} ${statusResult.message}`]);
      }
    }
    
    const newPlayerHp = Math.max(0, playerMon.hp - damageResult.damage);
    setPlayerMon(prev => prev ? { 
      ...prev, 
      hp: newPlayerHp,
      statusState: newPlayerStatus
    } : null);
    
    const updatedHpState = new Map(teamHpState);
    updatedHpState.set(playerMon.id, newPlayerHp);
    setTeamHpState(updatedHpState);
    
    const updatedStatusState = new Map(teamStatusState);
    updatedStatusState.set(playerMon.id, newPlayerStatus);
    setTeamStatusState(updatedStatusState);
    
    setTimeout(() => {
      if (newPlayerHp <= 0) {
        setIsAnimating(false);
        return;
      }
      
      const statusDmg = processStatusDamage(newPlayerStatus, playerMon.maxHp);
      if (statusDmg.damage > 0) {
        const afterStatusHp = Math.max(0, newPlayerHp - statusDmg.damage);
        setPlayerMon(prev => prev ? { ...prev, hp: afterStatusHp } : null);
        setLog(prev => [...prev, `> ${playerMon.name} ${statusDmg.message}`]);
        
        const afterHpState = new Map(updatedHpState);
        afterHpState.set(playerMon.id, afterStatusHp);
        setTeamHpState(afterHpState);
        
        if (afterStatusHp <= 0) {
          setIsAnimating(false);
          return;
        }
      }
      
      setTurnNumber(prev => prev + 1);
      setIsPlayerTurn(true);
      setIsAnimating(false);
    }, 800);
  }, [playerMon, opponentMon, battleEnded, teamHpState, teamStatusState, getMoveData]);

  const handleCapture = useCallback(() => {
    if (!opponentMon || player.inventory.captureDevices <= 0 || battleEnded || !isWildBattle || isAnimating) return;
    
    setIsAnimating(true);
    setIsCapturing(true);
    setLog(prev => [...prev, "> Throwing Capture Node..."]);
    
    const hpPercent = opponentMon.hp / opponentMon.maxHp;
    const rarityModifier: Record<string, number> = {
      common: 1.0,
      uncommon: 0.85,
      rare: 0.65,
      legendary: 0.35
    };
    const megaModifier = wildPokemon?.isMega ? 0.5 : wildPokemon?.isBoss ? 0.75 : 1.0;
    
    let statusBonus = 1.0;
    if (opponentMon.statusState.effect === 'sleep' || opponentMon.statusState.effect === 'frozen') {
      statusBonus = 2.0;
    } else if (opponentMon.statusState.effect !== 'none') {
      statusBonus = 1.5;
    }
    
    const baseCatchRate = (1 - hpPercent) * 0.8 * (rarityModifier[opponentMon.rarity] || 1.0) * megaModifier * statusBonus;
    const roll = Math.random();
    
    if (roll < baseCatchRate) {
      setTimeout(() => {
        setCaptureSuccess(true);
        setLog(prev => [...prev, "> CAPTURE SUCCESSFUL! The entity has been bound!"]);
        setBattleEnded(true);
        setIsAnimating(false);
        setTimeout(() => {
          onClose({ winner: 'player', reward: RARITY_REWARDS[opponentMon.rarity as RarityType], captured: true });
        }, 1000);
      }, 1500);
    } else {
      setTimeout(() => {
        setIsCapturing(false);
        setLog(prev => [...prev, "> Capture failed! The entity broke free."]);
        setIsPlayerTurn(false);
        setIsAnimating(false);
        setTimeout(() => handleOpponentTurn(), 500);
      }, 1500);
    }
  }, [opponentMon, player.inventory.captureDevices, battleEnded, isWildBattle, wildPokemon, onClose, handleOpponentTurn, isAnimating]);

  const getUpdatedTeam = useCallback((): Pokemon[] => {
    return player.team.map(mon => ({
      ...mon,
      hp: teamHpState.get(mon.id) ?? mon.hp,
      statusEffect: teamStatusState.get(mon.id)?.effect || 'none',
      statusTurns: teamStatusState.get(mon.id)?.turnsRemaining || 0
    }));
  }, [player.team, teamHpState, teamStatusState]);

  const handleSwitch = useCallback((newIndex: number) => {
    if (!playerMon || !opponentMon || !isPlayerTurn || battleEnded || isAnimating) return;
    if (newIndex === currentTeamIndex) {
      setShowSwitchMenu(false);
      return;
    }
    
    const newMon = player.team[newIndex];
    const newHp = teamHpState.get(newMon.id) ?? newMon.hp;
    const newStatus = teamStatusState.get(newMon.id) || { effect: 'none' as StatusEffect, turnsRemaining: 0 };
    
    if (newHp <= 0) return;
    
    const updatedHpState = new Map(teamHpState);
    updatedHpState.set(playerMon.id, playerMon.hp);
    setTeamHpState(updatedHpState);
    
    const updatedStatusState = new Map(teamStatusState);
    updatedStatusState.set(playerMon.id, playerMon.statusState);
    setTeamStatusState(updatedStatusState);
    
    setLog(prev => [...prev, `> Come back, ${playerMon.name}! Go, ${newMon.name}!`]);
    setCurrentTeamIndex(newIndex);
    setPlayerMon({ ...newMon, hp: newHp, statusState: newStatus });
    setShowSwitchMenu(false);
    setIsPlayerTurn(false);
    
    setTimeout(() => handleOpponentTurn(), 500);
  }, [playerMon, opponentMon, isPlayerTurn, battleEnded, player.team, currentTeamIndex, teamHpState, teamStatusState, handleOpponentTurn, isAnimating]);

  const getAvailableSwitchOptions = useCallback(() => {
    return player.team.map((mon, index) => {
      const hp = teamHpState.get(mon.id) ?? mon.hp;
      const status = teamStatusState.get(mon.id) || { effect: 'none' as StatusEffect, turnsRemaining: 0 };
      return {
        ...mon,
        hp,
        statusState: status,
        index,
        isCurrentlyOut: index === currentTeamIndex,
        canSwitch: hp > 0 && index !== currentTeamIndex
      };
    });
  }, [player.team, teamHpState, teamStatusState, currentTeamIndex]);

  const handleUseItem = useCallback((itemType: 'oranBerry' | 'sitrusBerry') => {
    if (!playerMon || !isPlayerTurn || battleEnded || isAnimating) return;
    
    const healAmount = itemType === 'oranBerry' ? 20 : 50;
    const itemName = itemType === 'oranBerry' ? 'Oran Berry' : 'Sitrus Berry';
    const inventoryKey = itemType === 'oranBerry' ? 'oranBerries' : 'sitrusBerries';
    
    if (player.inventory[inventoryKey] <= 0) return;
    
    const currentHp = playerMon.hp;
    const maxHp = playerMon.maxHp;
    
    if (currentHp >= maxHp) {
      setLog(prev => [...prev, `> ${playerMon.name} is already at full HP!`]);
      return;
    }
    
    const newHp = Math.min(currentHp + healAmount, maxHp);
    const actualHeal = newHp - currentHp;
    
    setPlayerMon(prev => prev ? { ...prev, hp: newHp } : null);
    setTeamHpState(prev => {
      const newState = new Map(prev);
      newState.set(playerMon.id, newHp);
      return newState;
    });
    
    setLog(prev => [...prev, `> Used ${itemName}! ${playerMon.name} recovered ${actualHeal} HP!`]);
    setShowItemsMenu(false);
    
    if (onUseItem) {
      onUseItem(itemType);
    }
    
    setIsPlayerTurn(false);
    setTimeout(() => handleOpponentTurn(), 500);
  }, [playerMon, isPlayerTurn, battleEnded, isAnimating, player.inventory, onUseItem, handleOpponentTurn]);

  useEffect(() => {
    if (battleEnded || isAnimating) return;
    
    if (opponentMon && opponentMon.hp <= 0) {
      setTimeout(() => {
        const reward = RARITY_REWARDS[opponentMon.rarity as RarityType];
        setBattleEnded(true);
        const updatedTeam = getUpdatedTeam();
        const victoryMsg = wildPokemon?.isMega 
          ? `MEGA VICTORY! You defeated the MEGA ${opponentMon.name}!`
          : `VICTORY! Gained ${reward} Credits.`;
        setLog(prev => [...prev, `> ${victoryMsg}`]);
        setTimeout(() => {
          onClose({ winner: 'player', reward, updatedTeam });
        }, 500);
      }, 1000);
    } else if (playerMon && playerMon.hp <= 0) {
      const updatedHpState = new Map(teamHpState);
      updatedHpState.set(playerMon.id, 0);
      setTeamHpState(updatedHpState);

      if (isEntireTeamFainted(player.team, updatedHpState)) {
        setTimeout(() => {
          setBattleEnded(true);
          setLog(prev => [...prev, "> ALL NEUROMONS HAVE FAINTED!"]);
          if (onGameOver) {
            onGameOver();
          } else {
            const updatedTeam = player.team.map(mon => ({
              ...mon,
              hp: updatedHpState.get(mon.id) ?? 0
            }));
            onClose({ winner: 'rival', updatedTeam });
          }
        }, 1000);
      } else {
        const nextIndex = findNextAlivePokemon(player.team, currentTeamIndex, updatedHpState);
        if (nextIndex >= 0) {
          setTimeout(() => {
            const nextMon = player.team[nextIndex];
            const nextHp = updatedHpState.get(nextMon.id) ?? nextMon.hp;
            const nextStatus = teamStatusState.get(nextMon.id) || { effect: 'none' as StatusEffect, turnsRemaining: 0 };
            setLog(prev => [...prev, `> ${playerMon.name} fainted! Go, ${nextMon.name}!`]);
            setCurrentTeamIndex(nextIndex);
            setPlayerMon({ ...nextMon, hp: nextHp, statusState: nextStatus });
            setIsPlayerTurn(true);
          }, 1000);
        }
      }
    }
  }, [opponentMon?.hp, playerMon?.hp, battleEnded, onClose, onGameOver, player.team, currentTeamIndex, teamHpState, teamStatusState, findNextAlivePokemon, isEntireTeamFainted, getUpdatedTeam, wildPokemon, isAnimating]);

  const getMoveEffectiveness = useCallback((moveName: string, defenderElement: ElementType): number => {
    const moveData = getMoveData(moveName);
    if (!moveData) return 1;
    return getTypeEffectiveness(moveData.element as ElementType, defenderElement);
  }, [getMoveData]);

  if (!isOpen || !playerMon || !opponentMon) return null;

  const playerHpPercent = (playerMon.hp / playerMon.maxHp) * 100;
  const opponentHpPercent = (opponentMon.hp / opponentMon.maxHp) * 100;
  
  const playerCanAct = canAct(playerMon.statusState).canAct;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-2 md:p-4"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-black to-black pointer-events-none" />

        <div className="absolute top-2 left-2 md:top-4 md:left-4 z-20">
          <Badge variant="outline" className="font-mono text-xs text-slate-400 border-slate-600">
            Turn {turnNumber}
          </Badge>
        </div>

        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 relative z-10">
          
          <div className="flex flex-col items-center justify-end space-y-2 md:space-y-4 order-2 md:order-1">
            <div className="relative">
              <motion.img 
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                src={getMonsterImage(playerMon.element)}
                className={`w-24 h-24 md:w-48 md:h-48 pixel-art scale-x-[-1] ${getRarityAnimation(playerMon.rarity)}`}
                style={{
                  filter: getSpriteFilter(playerMon.spriteVariant || 0),
                  boxShadow: getRarityGlow(playerMon.rarity)
                }}
                alt={playerMon.name}
              />
              {playerMon.statusState.effect !== 'none' && (
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 text-2xl"
                  style={{ filter: `drop-shadow(0 0 4px ${getStatusColor(playerMon.statusState.effect)})` }}
                >
                  {getStatusIcon(playerMon.statusState.effect)}
                </motion.div>
              )}
              {playerMon.statusState.effect === 'burn' && (
                <motion.div 
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="absolute inset-0 bg-red-500/20 rounded-full pointer-events-none"
                />
              )}
              {playerMon.statusState.effect === 'poison' && (
                <motion.div 
                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute inset-0 bg-purple-500/20 rounded-full pointer-events-none"
                />
              )}
            </div>
            <Card className="w-full p-2 md:p-4 bg-slate-900/80 border-blue-500 text-blue-50">
              <div className="flex justify-between mb-1 md:mb-2 font-game text-xs md:text-sm">
                <span className="truncate flex items-center gap-1">
                  {playerMon.name}
                  {playerMon.statusState.effect !== 'none' && (
                    <Badge 
                      variant="outline" 
                      className="text-[8px] px-1 py-0"
                      style={{ 
                        borderColor: getStatusColor(playerMon.statusState.effect),
                        color: getStatusColor(playerMon.statusState.effect)
                      }}
                    >
                      {playerMon.statusState.effect.toUpperCase()}
                    </Badge>
                  )}
                </span>
                <span>LVL {playerMon.level}</span>
              </div>
              <Progress value={playerHpPercent} className="h-2 md:h-4 bg-blue-500/20" />
              <div className="text-right text-[10px] md:text-xs mt-1 font-mono">{playerMon.hp}/{playerMon.maxHp} HP</div>
              <div className="flex justify-between text-[8px] md:text-[10px] mt-1 font-mono text-slate-400">
                <span>ATK: {playerMon.attack}</span>
                <span>DEF: {playerMon.defense}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-1 md:gap-2 mt-2 md:mt-4">
                {playerMon.moves.slice(0, 4).map((moveName, idx) => {
                  const moveData = getMoveData(moveName);
                  const effectiveness = opponentMon ? getMoveEffectiveness(moveName, opponentMon.element) : 1;
                  const isEffective = effectiveness > 1;
                  const isWeak = effectiveness < 1;
                  
                  return (
                    <Button 
                      key={idx}
                      variant="outline"
                      onClick={() => handleAttack(idx)}
                      disabled={!isPlayerTurn || battleEnded || isAnimating || !playerCanAct}
                      className={`font-game text-[10px] md:text-xs py-2 md:py-4 flex flex-col gap-0.5 relative overflow-hidden
                        ${isEffective ? 'ring-1 ring-green-500/50' : ''}
                        ${isWeak ? 'opacity-70' : ''}
                      `}
                      style={{ borderColor: moveData ? TYPE_COLORS[moveData.element as ElementType] : undefined }}
                      data-testid={`button-move-${idx}`}
                    >
                      <span className="flex items-center gap-1">
                        {moveData?.name || moveName}
                        {moveData?.effectName && (
                          <span className="text-[8px]">{getStatusIcon(moveData.effectName)}</span>
                        )}
                      </span>
                      <span className="text-[8px] opacity-70 flex items-center gap-1">
                        <span style={{ color: TYPE_COLORS[moveData?.element as ElementType] }}>
                          {moveData?.element?.toUpperCase() || 'NORMAL'}
                        </span>
                        <span>PWR {moveData?.basePower || 0}</span>
                        {isEffective && <span className="text-green-400">▲</span>}
                        {isWeak && <span className="text-red-400">▼</span>}
                      </span>
                    </Button>
                  );
                })}
              </div>
              
              <div className="grid grid-cols-3 gap-1 md:gap-2 mt-2">
                {isWildBattle ? (
                  <Button 
                    variant="secondary" 
                    onClick={handleCapture}
                    disabled={player.inventory.captureDevices <= 0 || !isPlayerTurn || battleEnded || isCapturing || isAnimating}
                    className={`font-game text-[10px] md:text-xs py-2 md:py-4 flex flex-col gap-0.5 ${isCapturing ? 'animate-pulse' : ''}`}
                    data-testid="button-capture"
                  >
                    {isCapturing ? (
                      <>
                        <span className="text-yellow-400">CAPTURING...</span>
                        <span className="text-[8px] opacity-70">🔄</span>
                      </>
                    ) : (
                      <>
                        <span>CAPTURE</span>
                        <span className="text-[8px] opacity-70">({player.inventory.captureDevices} left)</span>
                      </>
                    )}
                  </Button>
                ) : (
                  <Button 
                    variant="secondary" 
                    disabled={true}
                    className="font-game text-[10px] md:text-xs py-2 md:py-4 flex flex-col gap-0.5 opacity-50"
                    data-testid="button-capture"
                  >
                    <span>CAPTURE</span>
                    <span className="text-[8px] opacity-70">(Wild only)</span>
                  </Button>
                )}
                <Button 
                  variant="outline"
                  onClick={() => setShowSwitchMenu(true)}
                  disabled={!isPlayerTurn || battleEnded || player.team.length <= 1 || isAnimating}
                  className="font-game text-[10px] md:text-xs py-2 md:py-4 border-cyan-500 text-cyan-400 hover:bg-cyan-500/20"
                  data-testid="button-switch"
                >
                  SWITCH
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setShowItemsMenu(true)}
                  disabled={!isPlayerTurn || battleEnded || isAnimating || (player.inventory.oranBerries <= 0 && player.inventory.sitrusBerries <= 0)}
                  className="font-game text-[10px] md:text-xs py-2 md:py-4 border-green-500 text-green-400 hover:bg-green-500/20 flex flex-col gap-0.5"
                  data-testid="button-items"
                >
                  <span>ITEMS</span>
                  <span className="text-[8px] opacity-70">({player.inventory.oranBerries + player.inventory.sitrusBerries})</span>
                </Button>
                {isWildBattle ? (
                  <Button 
                    variant="ghost"
                    onClick={() => onClose({ winner: 'escape' })}
                    disabled={battleEnded || isAnimating}
                    className="font-game text-[10px] md:text-xs py-2 md:py-4"
                    data-testid="button-run"
                  >
                    RUN
                  </Button>
                ) : (
                  <Button 
                    variant="ghost"
                    disabled={true}
                    className="font-game text-[10px] md:text-xs py-2 md:py-4 opacity-50 cursor-not-allowed"
                    data-testid="button-run"
                  >
                    <span className="flex flex-col items-center">
                      <span>CAN'T RUN</span>
                      <span className="text-[8px] opacity-70">(Trainer)</span>
                    </span>
                  </Button>
                )}
              </div>
            </Card>
          </div>

          <div className="flex flex-col items-center justify-start space-y-2 md:space-y-4 order-1 md:order-2">
            <Card className={`w-full p-2 md:p-4 bg-slate-900/80 text-red-50 ${wildPokemon?.isMega ? 'border-yellow-500 border-2' : wildPokemon?.isBoss ? 'border-orange-500' : 'border-red-500'}`}>
              <div className="flex justify-between mb-1 md:mb-2 font-game text-xs md:text-sm">
                <span className="truncate flex items-center gap-1">
                  {wildPokemon?.isMega && <span className="text-yellow-400">👑</span>}
                  {wildPokemon?.isBoss && !wildPokemon?.isMega && <span className="text-orange-400">⭐</span>}
                  {opponentMon.name}
                  {opponentMon.statusState.effect !== 'none' && (
                    <Badge 
                      variant="outline" 
                      className="text-[8px] px-1 py-0"
                      style={{ 
                        borderColor: getStatusColor(opponentMon.statusState.effect),
                        color: getStatusColor(opponentMon.statusState.effect)
                      }}
                    >
                      {opponentMon.statusState.effect.toUpperCase()}
                    </Badge>
                  )}
                </span>
                <span>LVL {opponentMon.level}</span>
              </div>
              {wildPokemon?.isMega && (
                <div className="text-center text-yellow-400 text-[10px] font-bold mb-1 animate-pulse">
                  MEGA BOSS
                </div>
              )}
              {wildPokemon?.isBoss && !wildPokemon?.isMega && (
                <div className="text-center text-orange-400 text-[10px] font-bold mb-1">
                  BOSS
                </div>
              )}
              <Progress value={opponentHpPercent} className={`h-2 md:h-4 ${wildPokemon?.isMega ? 'bg-yellow-500/20' : 'bg-red-500/20'}`} />
              <div className="flex justify-between text-[10px] md:text-xs mt-1 font-mono">
                <Badge 
                  variant="outline" 
                  className="text-[8px] md:text-[10px] uppercase"
                  style={{ borderColor: TYPE_COLORS[opponentMon.element], color: TYPE_COLORS[opponentMon.element] }}
                >
                  {opponentMon.element}
                </Badge>
                <span>{opponentMon.hp}/{opponentMon.maxHp} HP</span>
              </div>
              <div className="flex justify-between text-[8px] md:text-[10px] mt-1 font-mono text-slate-400">
                <span>ATK: {opponentMon.attack}</span>
                <span>DEF: {opponentMon.defense}</span>
              </div>
            </Card>

            <div className="relative">
              <motion.img 
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                src={getMonsterImage(opponentMon.element)}
                className={`w-24 h-24 md:w-48 md:h-48 pixel-art ${
                  wildPokemon?.isMega ? 'animate-legendary-pulse' : 
                  wildPokemon?.isBoss ? 'animate-rare-shimmer' : 
                  getRarityAnimation(opponentMon.rarity)
                }`}
                style={{
                  filter: getSpriteFilter(wildPokemon?.spriteVariant || opponentMon.spriteVariant || 0),
                  boxShadow: wildPokemon?.isMega 
                    ? '0 0 20px rgba(168, 85, 247, 0.8)' 
                    : wildPokemon?.isBoss 
                    ? '0 0 15px rgba(234, 179, 8, 0.6)'
                    : getRarityGlow(opponentMon.rarity)
                }}
                alt={opponentMon.name}
              />
              {opponentMon.statusState.effect !== 'none' && (
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -left-2 text-2xl"
                  style={{ filter: `drop-shadow(0 0 4px ${getStatusColor(opponentMon.statusState.effect)})` }}
                >
                  {getStatusIcon(opponentMon.statusState.effect)}
                </motion.div>
              )}
              {opponentMon.statusState.effect === 'burn' && (
                <motion.div 
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="absolute inset-0 bg-red-500/20 rounded-full pointer-events-none"
                />
              )}
              {opponentMon.statusState.effect === 'poison' && (
                <motion.div 
                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute inset-0 bg-purple-500/20 rounded-full pointer-events-none"
                />
              )}
              {opponentMon.statusState.effect === 'frozen' && (
                <motion.div 
                  className="absolute inset-0 bg-blue-300/30 rounded-full pointer-events-none"
                />
              )}
              {opponentMon.statusState.effect === 'sleep' && (
                <motion.div 
                  animate={{ y: [-5, 5, -5] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -top-4 left-1/2 text-xl"
                >
                  💤
                </motion.div>
              )}
            </div>
            
            <div className="w-full h-20 md:h-32 bg-black/80 rounded border border-slate-700 p-1 md:p-2 font-mono text-[10px] md:text-xs text-green-400 overflow-y-auto">
              {log.map((l, i) => (
                <div key={i} className="mb-0.5 md:mb-1">{l}</div>
              ))}
            </div>
          </div>

        </div>

        {showSwitchMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 flex items-center justify-center z-20"
            data-testid="switch-menu-overlay"
          >
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowSwitchMenu(false)} />
            <Card className="relative z-10 w-full max-w-md mx-4 p-4 bg-slate-900 border-cyan-500">
              <h3 className="font-game text-lg text-cyan-400 mb-4 text-center">SWITCH POKEMON</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {getAvailableSwitchOptions().map((option) => {
                  const hpPercent = (option.hp / option.maxHp) * 100;
                  const isFainted = option.hp <= 0;
                  const isActive = option.isCurrentlyOut;
                  
                  return (
                    <button
                      key={option.id}
                      onClick={() => option.canSwitch && handleSwitch(option.index)}
                      disabled={!option.canSwitch}
                      className={`w-full p-3 rounded-lg border-2 transition-all flex items-center gap-3 ${
                        isActive
                          ? 'border-yellow-500 bg-yellow-500/20 cursor-not-allowed'
                          : isFainted
                          ? 'border-red-500/50 bg-red-900/20 cursor-not-allowed opacity-60'
                          : 'border-cyan-500/50 bg-cyan-900/20 hover:border-cyan-400 hover:bg-cyan-800/30 cursor-pointer'
                      }`}
                      data-testid={`switch-option-${option.index}`}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                        style={{ backgroundColor: `${TYPE_COLORS[option.element]}30`, border: `2px solid ${TYPE_COLORS[option.element]}` }}
                      >
                        {option.element === 'fire' && '🔥'}
                        {option.element === 'water' && '💧'}
                        {option.element === 'grass' && '🌿'}
                        {option.element === 'wind' && '💨'}
                        {option.element === 'electric' && '⚡'}
                        {option.element === 'earth' && '🪨'}
                        {option.element === 'plasma' && '✨'}
                        {option.element === 'dragon' && '🐉'}
                      </div>
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                          <span className="font-game text-sm text-white">{option.name}</span>
                          {option.statusState.effect !== 'none' && (
                            <span className="text-sm">{getStatusIcon(option.statusState.effect)}</span>
                          )}
                          {isActive && (
                            <Badge variant="outline" className="text-[8px] border-yellow-500 text-yellow-400">
                              ACTIVE
                            </Badge>
                          )}
                          {isFainted && (
                            <Badge variant="outline" className="text-[8px] border-red-500 text-red-400">
                              FAINTED
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={hpPercent} className="h-2 flex-1" />
                          <span className="text-[10px] text-slate-400 font-mono">{option.hp}/{option.maxHp}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowSwitchMenu(false)}
                className="w-full mt-4 font-game"
                data-testid="button-cancel-switch"
              >
                CANCEL
              </Button>
            </Card>
          </motion.div>
        )}

        {showItemsMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 flex items-center justify-center z-20"
            data-testid="items-menu-overlay"
          >
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowItemsMenu(false)} />
            <Card className="relative z-10 w-full max-w-md mx-4 p-4 bg-slate-900 border-green-500">
              <h3 className="font-game text-lg text-green-400 mb-4 text-center">USE ITEM</h3>
              <div className="space-y-3">
                <button
                  onClick={() => handleUseItem('oranBerry')}
                  disabled={player.inventory.oranBerries <= 0 || (playerMon?.hp === playerMon?.maxHp)}
                  className={`w-full p-4 rounded-lg border-2 transition-all flex items-center gap-4 ${
                    player.inventory.oranBerries > 0 && playerMon?.hp !== playerMon?.maxHp
                      ? 'border-green-500/50 bg-green-900/20 hover:border-green-400 hover:bg-green-800/30 cursor-pointer'
                      : 'border-slate-500/50 bg-slate-900/20 cursor-not-allowed opacity-50'
                  }`}
                  data-testid="item-oran-berry"
                >
                  <div className="w-12 h-12 rounded-full bg-blue-500/30 border-2 border-blue-400 flex items-center justify-center text-2xl">
                    🫐
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-game text-sm text-white">ORAN BERRY</span>
                      <span className="text-[10px] text-slate-400">({player.inventory.oranBerries} left)</span>
                    </div>
                    <div className="text-xs text-green-400 mt-1">Restores 20 HP</div>
                  </div>
                </button>
                
                <button
                  onClick={() => handleUseItem('sitrusBerry')}
                  disabled={player.inventory.sitrusBerries <= 0 || (playerMon?.hp === playerMon?.maxHp)}
                  className={`w-full p-4 rounded-lg border-2 transition-all flex items-center gap-4 ${
                    player.inventory.sitrusBerries > 0 && playerMon?.hp !== playerMon?.maxHp
                      ? 'border-green-500/50 bg-green-900/20 hover:border-green-400 hover:bg-green-800/30 cursor-pointer'
                      : 'border-slate-500/50 bg-slate-900/20 cursor-not-allowed opacity-50'
                  }`}
                  data-testid="item-sitrus-berry"
                >
                  <div className="w-12 h-12 rounded-full bg-yellow-500/30 border-2 border-yellow-400 flex items-center justify-center text-2xl">
                    🍊
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-game text-sm text-white">SITRUS BERRY</span>
                      <span className="text-[10px] text-slate-400">({player.inventory.sitrusBerries} left)</span>
                    </div>
                    <div className="text-xs text-green-400 mt-1">Restores 50 HP</div>
                  </div>
                </button>
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowItemsMenu(false)}
                className="w-full mt-4 font-game"
                data-testid="button-cancel-items"
              >
                CANCEL
              </Button>
            </Card>
          </motion.div>
        )}

      </motion.div>
    </AnimatePresence>
  );
}
