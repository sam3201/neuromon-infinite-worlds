import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Player, Pokemon, ElementType } from '../../game/types';
import { TYPE_COLORS } from '../../game/constants';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { X, ArrowLeftRight } from 'lucide-react';

interface StorageOverlayProps {
  isOpen: boolean;
  player: Player;
  onClose: (updatedPlayer: Player) => void;
}

export function StorageOverlay({ isOpen, player, onClose }: StorageOverlayProps) {
  const [selectedPartyIndex, setSelectedPartyIndex] = useState<number | null>(null);
  const [selectedStorageIndex, setSelectedStorageIndex] = useState<number | null>(null);
  const [team, setTeam] = useState<Pokemon[]>([...(player.team || [])]);
  const [storageBox, setStorageBox] = useState<Pokemon[]>([...(player.storageBox || [])]);

  useEffect(() => {
    if (isOpen) {
      setTeam([...(player.team || [])]);
      setStorageBox([...(player.storageBox || [])]);
      setSelectedPartyIndex(null);
      setSelectedStorageIndex(null);
    }
  }, [isOpen, player.team, player.storageBox]);

  const handlePartyClick = useCallback((index: number) => {
    if (selectedPartyIndex === index) {
      setSelectedPartyIndex(null);
      return;
    }
    
    if (selectedStorageIndex !== null) {
      const newTeam = [...team];
      const newStorage = [...storageBox];
      const partyMon = newTeam[index];
      const storageMon = newStorage[selectedStorageIndex];
      
      newTeam[index] = storageMon;
      newStorage[selectedStorageIndex] = partyMon;
      
      setTeam(newTeam);
      setStorageBox(newStorage);
      setSelectedPartyIndex(null);
      setSelectedStorageIndex(null);
    } else {
      setSelectedPartyIndex(index);
    }
  }, [selectedPartyIndex, selectedStorageIndex, team, storageBox]);

  const handleStorageClick = useCallback((index: number) => {
    if (selectedStorageIndex === index) {
      setSelectedStorageIndex(null);
      return;
    }
    
    if (selectedPartyIndex !== null) {
      const newTeam = [...team];
      const newStorage = [...storageBox];
      const partyMon = newTeam[selectedPartyIndex];
      const storageMon = newStorage[index];
      
      newTeam[selectedPartyIndex] = storageMon;
      newStorage[index] = partyMon;
      
      setTeam(newTeam);
      setStorageBox(newStorage);
      setSelectedPartyIndex(null);
      setSelectedStorageIndex(null);
    } else {
      setSelectedStorageIndex(index);
    }
  }, [selectedPartyIndex, selectedStorageIndex, team, storageBox]);

  const handleMoveToStorage = useCallback((partyIndex: number) => {
    if (team.length <= 1) {
      alert("You must keep at least one Pokemon in your party!");
      return;
    }
    
    const mon = team[partyIndex];
    const newTeam = team.filter((_, i) => i !== partyIndex);
    const newStorage = [...storageBox, mon];
    
    setTeam(newTeam);
    setStorageBox(newStorage);
    setSelectedPartyIndex(null);
  }, [team, storageBox]);

  const handleMoveToParty = useCallback((storageIndex: number) => {
    if (team.length >= 6) {
      alert("Your party is full! Swap a Pokemon instead.");
      return;
    }
    
    const mon = storageBox[storageIndex];
    const newStorage = storageBox.filter((_, i) => i !== storageIndex);
    const newTeam = [...team, mon];
    
    setTeam(newTeam);
    setStorageBox(newStorage);
    setSelectedStorageIndex(null);
  }, [team, storageBox]);

  const handleClose = useCallback(() => {
    onClose({
      ...player,
      team,
      storageBox
    });
  }, [player, team, storageBox, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-2 md:p-4"
        data-testid="storage-overlay"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-black to-black pointer-events-none" />

        <Card className="max-w-4xl w-full max-h-[90vh] overflow-y-auto bg-slate-900/95 border-cyan-500 p-4 md:p-6 relative z-10">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl md:text-2xl font-game text-cyan-400">STORAGE SYSTEM</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="text-gray-400 hover:text-white"
              data-testid="button-close-storage"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {(selectedPartyIndex !== null || selectedStorageIndex !== null) && (
            <div className="mb-4 p-2 bg-cyan-500/20 border border-cyan-500/50 rounded text-center text-cyan-300 text-sm">
              <ArrowLeftRight className="inline w-4 h-4 mr-2" />
              Click another Pokemon to swap, or click again to deselect
            </div>
          )}

          <div className="mb-6">
            <h3 className="text-lg font-game text-white mb-3">PARTY ({team.length}/6)</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3">
              {team.map((mon, index) => (
                <PokemonCard
                  key={mon.id}
                  pokemon={mon}
                  isSelected={selectedPartyIndex === index}
                  onClick={() => handlePartyClick(index)}
                  onMoveToStorage={team.length > 1 ? () => handleMoveToStorage(index) : undefined}
                  location="party"
                  testIdPrefix={`party-pokemon-${index}`}
                />
              ))}
              {Array.from({ length: 6 - team.length }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="h-24 md:h-32 border-2 border-dashed border-gray-700 rounded-lg flex items-center justify-center text-gray-600 text-xs"
                >
                  EMPTY SLOT
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-game text-white mb-3">STORAGE BOX ({storageBox.length})</h3>
            {storageBox.length === 0 ? (
              <div className="h-24 border-2 border-dashed border-gray-700 rounded-lg flex items-center justify-center text-gray-600 text-sm">
                No Pokemon in storage
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3">
                {storageBox.map((mon, index) => (
                  <PokemonCard
                    key={mon.id}
                    pokemon={mon}
                    isSelected={selectedStorageIndex === index}
                    onClick={() => handleStorageClick(index)}
                    onMoveToParty={team.length < 6 ? () => handleMoveToParty(index) : undefined}
                    location="storage"
                    testIdPrefix={`storage-pokemon-${index}`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleClose}
              className="bg-cyan-600 hover:bg-cyan-500 font-game"
              data-testid="button-confirm-storage"
            >
              CONFIRM
            </Button>
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}

interface PokemonCardProps {
  pokemon: Pokemon;
  isSelected: boolean;
  onClick: () => void;
  onMoveToStorage?: () => void;
  onMoveToParty?: () => void;
  location: 'party' | 'storage';
  testIdPrefix: string;
}

function PokemonCard({ pokemon, isSelected, onClick, onMoveToStorage, onMoveToParty, location, testIdPrefix }: PokemonCardProps) {
  const isFainted = pokemon.hp <= 0;
  const hpPercent = (pokemon.hp / pokemon.maxHp) * 100;

  return (
    <div
      className={`relative p-2 md:p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
        isSelected
          ? 'border-cyan-400 bg-cyan-500/20 scale-105'
          : isFainted
          ? 'border-red-500/50 bg-red-900/20'
          : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
      }`}
      onClick={onClick}
      data-testid={`${testIdPrefix}-card`}
    >
      {isFainted && (
        <Badge className="absolute top-1 right-1 bg-red-600 text-white text-[8px] md:text-[10px]" data-testid={`${testIdPrefix}-fainted`}>
          FAINTED
        </Badge>
      )}

      <div className="flex items-center gap-2 mb-1">
        <div
          className="w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center text-xs md:text-sm"
          style={{ backgroundColor: `${TYPE_COLORS[pokemon.element]}30`, border: `2px solid ${TYPE_COLORS[pokemon.element]}` }}
        >
          {pokemon.element === 'fire' && '🔥'}
          {pokemon.element === 'water' && '💧'}
          {pokemon.element === 'grass' && '🌿'}
          {pokemon.element === 'wind' && '💨'}
          {pokemon.element === 'electric' && '⚡'}
          {pokemon.element === 'earth' && '🪨'}
          {pokemon.element === 'plasma' && '✨'}
          {pokemon.element === 'dragon' && '🐉'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-game text-[10px] md:text-xs text-white truncate" data-testid={`${testIdPrefix}-name`}>
            {pokemon.name}
          </div>
          <div className="text-[8px] md:text-[10px] text-gray-400">LVL {pokemon.level}</div>
        </div>
      </div>

      <Progress value={hpPercent} className="h-1 md:h-1.5 bg-gray-700" />
      <div className="text-[8px] md:text-[10px] text-gray-400 mt-0.5" data-testid={`${testIdPrefix}-hp`}>
        {pokemon.hp}/{pokemon.maxHp} HP
      </div>

      <Badge
        variant="outline"
        className="mt-1 text-[8px] md:text-[10px] uppercase w-full justify-center"
        style={{ borderColor: TYPE_COLORS[pokemon.element], color: TYPE_COLORS[pokemon.element] }}
        data-testid={`${testIdPrefix}-element`}
      >
        {pokemon.element}
      </Badge>

      {isSelected && (
        <div className="mt-2 flex gap-1">
          {location === 'party' && onMoveToStorage && (
            <Button
              size="sm"
              variant="outline"
              className="text-[8px] md:text-[10px] h-6 flex-1 border-orange-500 text-orange-400 hover:bg-orange-500/20"
              onClick={(e) => {
                e.stopPropagation();
                onMoveToStorage();
              }}
              data-testid={`${testIdPrefix}-move-to-storage`}
            >
              → STORAGE
            </Button>
          )}
          {location === 'storage' && onMoveToParty && (
            <Button
              size="sm"
              variant="outline"
              className="text-[8px] md:text-[10px] h-6 flex-1 border-green-500 text-green-400 hover:bg-green-500/20"
              onClick={(e) => {
                e.stopPropagation();
                onMoveToParty();
              }}
              data-testid={`${testIdPrefix}-move-to-party`}
            >
              → PARTY
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
