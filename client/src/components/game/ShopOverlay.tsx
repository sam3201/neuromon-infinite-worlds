import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SHOP_PRICES, ITEMS } from '@/game/constants';
import captureBall from '@assets/generated_images/pixel_art_capture_ball_icon.png';
import coinIcon from '@assets/generated_images/pixel_art_coin_icon.png';

export type ShopItem = 'captureDevice' | 'potion' | 'oran_berry' | 'sitrus_berry' | 'attack_boost' | 'defense_boost';

interface ShopOverlayProps {
  isOpen: boolean;
  money: number;
  onClose: () => void;
  onBuy: (item: ShopItem) => void;
  onHeal: () => void;
}

export function ShopOverlay({ isOpen, money, onClose, onBuy, onHeal }: ShopOverlayProps) {
  if (!isOpen) return null;

  const shopItems: { id: ShopItem; name: string; price: number; description: string; icon?: string }[] = [
    { id: 'captureDevice', name: 'CAPTURE NODE', price: SHOP_PRICES.captureDevice, description: 'Captures wild data entities' },
    { id: 'oran_berry', name: 'ORAN BERRY', price: SHOP_PRICES.oran_berry, description: 'Restores 20 HP in battle' },
    { id: 'attack_boost', name: 'POWER CHIP', price: SHOP_PRICES.attack_boost, description: 'Permanently +2 Attack' },
    { id: 'defense_boost', name: 'SHIELD CHIP', price: SHOP_PRICES.defense_boost, description: 'Permanently +2 Defense' },
  ];

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      >
        <Card className="w-full max-w-md bg-slate-900 border-blue-500 text-blue-50">
          <CardHeader className="border-b border-blue-800">
            <div className="flex justify-between items-center">
              <CardTitle className="font-game text-xl text-blue-400">NEURAL CENTER</CardTitle>
              <div className="flex items-center gap-2 font-mono text-yellow-400">
                 <img src={coinIcon} className="w-4 h-4" alt="credits" />
                 <span>{money} CREDITS</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
             
             <div className="space-y-2">
               <h3 className="font-ui text-xs uppercase tracking-wider text-slate-400">Services</h3>
               <Button 
                  className="w-full py-8 font-game text-lg bg-green-900/50 hover:bg-green-800 border-green-500/50 text-green-400"
                  onClick={onHeal}
                  data-testid="button-heal"
               >
                  HEAL NETWORK (FREE)
               </Button>
             </div>

             <div className="space-y-2">
               <h3 className="font-ui text-xs uppercase tracking-wider text-slate-400">Marketplace</h3>
               
               <div className="grid grid-cols-1 gap-3 max-h-64 overflow-y-auto">
                  {shopItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 border border-blue-800 rounded bg-blue-950/30">
                       <div className="flex items-center gap-3">
                          {item.id === 'captureDevice' ? (
                            <img src={captureBall} className="w-8 h-8" alt={item.name} />
                          ) : (
                            <div className="w-8 h-8 rounded bg-purple-900/50 flex items-center justify-center text-lg">
                              {item.id.includes('berry') ? '🍇' : '⚡'}
                            </div>
                          )}
                          <div>
                             <div className="font-game text-xs">{item.name}</div>
                             <div className="text-[10px] text-slate-400">{item.description}</div>
                          </div>
                       </div>
                       <Button 
                          size="sm" 
                          disabled={money < item.price}
                          onClick={() => onBuy(item.id)}
                          data-testid={`button-buy-${item.id}`}
                       >
                          BUY ({item.price})
                       </Button>
                    </div>
                  ))}
               </div>
             </div>

             <Button variant="ghost" className="w-full" onClick={onClose} data-testid="button-close-shop">
               LEAVE CENTER
             </Button>

          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
