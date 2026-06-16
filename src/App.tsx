/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RotateCcw, 
  ChevronRight, 
  ChevronLeft, 
  Calculator, 
  BookOpen, 
  PenTool, 
  Trophy,
  Settings2,
  CheckCircle2,
  XCircle,
  Monitor,
  Smartphone
} from 'lucide-react';

type Difficulty = 'standard' | 'advanced';
type AppMode = 'visual' | 'abacus' | 'learn' | 'practice' | 'test' | 'custom';
type Step = 'initial' | 'transformation' | 'addition';

interface Problem {
  num1: number;
  num2: number;
}

const VisualModel = ({ n1, n2, step, onComplete, isMobileView }: { n1: number, n2: number, step: Step, onComplete: () => void, isMobileView: boolean, key?: any }) => {
  const [th, setTh] = useState(Math.floor(n1 / 1000));
  const [h, setH] = useState(Math.floor((n1 % 1000) / 100));
  const [t, setT] = useState(Math.floor((n1 % 100) / 10));
  const [o, setO] = useState(n1 % 10);
  const [carriedT, setCarriedT] = useState(0);
  const [carriedH, setCarriedH] = useState(0);
  const [carriedTh, setCarriedTh] = useState(0);
  const [added, setAdded] = useState({th: 0, h: 0, t: 0, o: 0});
  const [isCarrying, setIsCarrying] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [highlighted, setHighlighted] = useState<{th: number, h: number, t: number, o: number}>({th: 0, h: 0, t: 0, o: 0});
  
  const th1 = Math.floor(n1 / 1000);
  const h1 = Math.floor((n1 % 1000) / 100);
  const t1 = Math.floor((n1 % 100) / 10);
  const o1 = n1 % 10;

  const th2 = Math.floor(n2 / 1000);
  const h2 = Math.floor((n2 % 1000) / 100);
  const t2 = Math.floor((n2 % 100) / 10);
  const o2 = n2 % 10;

  const isFirstRun = useRef(true);
  const prevStepRef = useRef<Step | null>(null);

  useEffect(() => {
    let cancelled = false;

    // Only run logic if step actually changed
    if (prevStepRef.current === step && !isFirstRun.current) return;
    prevStepRef.current = step;
    isFirstRun.current = false;

    if (step === 'initial') {
      setTh(th1);
      setH(h1);
      setT(t1);
      setO(o1);
      setCarriedT(0);
      setCarriedH(0);
      setCarriedTh(0);
      setAdded({th: 0, h: 0, t: 0, o: 0});
      setIsCarrying(false);
      setIsAdding(false);
      setHighlighted({th: 0, h: 0, t: 0, o: 0});
    } else if (step === 'transformation') {
      // Step 2: Addition Phase (Gradually add dark blocks)
      const runAdding = async () => {
        setIsAdding(true);
        for (let i = 1; i <= o2; i++) {
          if (cancelled) return;
          setAdded(prev => ({ ...prev, o: i }));
          await new Promise(r => setTimeout(r, 150));
        }
        for (let i = 1; i <= t2; i++) {
          if (cancelled) return;
          setAdded(prev => ({ ...prev, t: i }));
          await new Promise(r => setTimeout(r, 150));
        }
        for (let i = 1; i <= h2; i++) {
          if (cancelled) return;
          setAdded(prev => ({ ...prev, h: i }));
          await new Promise(r => setTimeout(r, 150));
        }
        setIsAdding(false);
      };
      runAdding();
    } else if (step === 'addition') {
      // Step 3: Grouping/Carrying Phase and Final Sum
      const runCarryAndSum = async () => {
        setIsCarrying(true);
        
        // Calculate carries based on original values to be stable
        if (o1 + o2 >= 10) {
          if (!cancelled) setCarriedT(1);
        }
        const totalT = t1 + t2 + (o1 + o2 >= 10 ? 1 : 0);
        if (totalT >= 10) {
          if (!cancelled) setCarriedH(1);
        }
        const totalH = h1 + h2 + (totalT >= 10 ? 1 : 0);
        if (totalH >= 10) {
          if (!cancelled) setCarriedTh(1);
        }

        // Wait to show the "+1" indicators
        await new Promise(r => setTimeout(r, 1500));
        if (cancelled) return;

        // Transition to final sum
        const finalSum = n1 + n2;
        setO(finalSum % 10);
        setT(Math.floor((finalSum % 100) / 10));
        setH(Math.floor((finalSum % 1000) / 100));
        setTh(Math.floor(finalSum / 1000));
        
        setAdded({th: 0, h: 0, t: 0, o: 0});
        setCarriedT(0);
        setCarriedH(0);
        setCarriedTh(0);
        setIsCarrying(false);
      };
      runCarryAndSum();
    }

    return () => { cancelled = true; };
  }, [step, n1, n2, o1, t1, h1, o2, t2, h2, th2]);

  const HighlightLine = () => (
    <div className="absolute inset-0 pointer-events-none z-10">
      <div className="w-full h-full border-2 border-white rounded-sm animate-pulse" />
    </div>
  );

  const renderHeaderValue = (val: number, addedVal: number, color: string, arrivingCarry: number, generatesCarry: boolean) => {
    // Step 1: Initial (Only first operand)
    if (step === 'initial') {
      return <span className={`${isMobileView ? 'text-2xl' : 'text-3xl'} font-black leading-none mb-1`} style={{ color }}>{val}</span>;
    }

    // Step 2: Transformation (Adding second operand)
    if (step === 'transformation') {
      const total = val + addedVal;
      if (addedVal === 0) {
        return <span className={`${isMobileView ? 'text-2xl' : 'text-3xl'} font-black leading-none mb-1`} style={{ color }}>{val}</span>;
      }
      
      // If sum is 10 or more, show "10 + rem"
      if (total >= 10) {
        return (
          <div className="flex items-center gap-1">
            <span className={`${isMobileView ? 'text-xl' : 'text-2xl'} font-black`} style={{ color }}>10</span>
            <span className={`${isMobileView ? 'text-lg' : 'text-xl'} font-bold text-slate-400`}>+</span>
            <span className={`${isMobileView ? 'text-xl' : 'text-2xl'} font-black`} style={{ color }}>{total - 10}</span>
          </div>
        );
      }

      // Show "orig + added"
      return (
        <div className="flex items-center gap-1">
          <span className={`${isMobileView ? 'text-xl' : 'text-2xl'} font-black`} style={{ color }}>{val}</span>
          <span className={`${isMobileView ? 'text-lg' : 'text-xl'} font-bold text-slate-400`}>+</span>
          <span className={`${isMobileView ? 'text-xl' : 'text-2xl'} font-black`} style={{ color }}>{addedVal}</span>
        </div>
      );
    }

    // Step 3: Addition (Final sum calculation)
    let displayedVal = val + addedVal;
    if (isCarrying) {
      displayedVal = val + addedVal + arrivingCarry;
      if (generatesCarry) displayedVal -= 10;
    }
    return <span className={`${isMobileView ? 'text-2xl' : 'text-3xl'} font-black leading-none mb-1`} style={{ color }}>{displayedVal}</span>;
  };

  const Block = ({ color, highlighted, ghost }: { color: string, highlighted?: boolean, ghost?: boolean, key?: string | number }) => (
    <div className="relative">
      <div 
        className={`rounded-[1px] shadow-sm border ${ghost ? 'border-black/20' : 'border-white/10'}`} 
        style={{ 
          backgroundColor: ghost ? color : color,
          filter: ghost ? 'brightness(0.7)' : 'none',
          width: isMobileView ? '6px' : '8px',
          height: isMobileView ? '6px' : '8px'
        }} 
      />
      {highlighted && <HighlightLine />}
    </div>
  );

  const TenBlock = ({ color, highlighted, ghost }: { color: string, highlighted?: boolean, ghost?: boolean, key?: string | number }) => (
    <div className={`relative flex flex-col gap-[1px] p-[1px] rounded-[2px] border ${ghost ? 'border-black/30 bg-black/10' : 'bg-black/10 border-black/10'} w-fit shadow-sm`}>
      {[...Array(10)].map((_, i) => (
        <div 
          key={i} 
          className={`rounded-[0.5px] border-[0.5px] ${ghost ? 'border-black/20' : 'border-white/10'}`}
          style={{ 
            backgroundColor: color,
            filter: ghost ? 'brightness(0.7)' : 'none',
            width: isMobileView ? '5px' : '7px',
            height: isMobileView ? '5px' : '7px',
          }} 
        />
      ))}
      {highlighted && <HighlightLine />}
    </div>
  );

  const HundredBlock = ({ color, highlighted, ghost }: { color: string, highlighted?: boolean, ghost?: boolean, key?: string | number }) => (
    <div className={`relative grid grid-cols-10 grid-rows-10 gap-[1px] p-[1px] rounded-[4px] border ${ghost ? 'border-black/30 bg-black/10' : 'bg-black/10 border-black/10'} aspect-square w-fit shadow-sm`}>
      {[...Array(100)].map((_, i) => (
        <div 
          key={i} 
          className={`rounded-[0.5px] border-[0.5px] ${ghost ? 'border-black/20' : 'border-white/10'}`}
          style={{ 
            backgroundColor: color,
            filter: ghost ? 'brightness(0.7)' : 'none',
            width: isMobileView ? '5px' : '7px',
            height: isMobileView ? '5px' : '7px',
          }} 
        />
      ))}
      {highlighted && <HighlightLine />}
    </div>
  );

  const ThousandBlock = ({ color, highlighted, ghost }: { color: string, highlighted?: boolean, ghost?: boolean, key?: string | number }) => {
    const size = isMobileView ? 50 : 70;
    const faceSize = size * 0.7;
    // Matching the grid lines from the image more closely (darker lines)
    const gridLineColor = ghost ? "rgba(0,0,0,0.1)" : "rgba(0,0,0,0.2)";

    const Face = ({ brightness }: { brightness: number }) => (
      <div 
        className="grid grid-cols-10 grid-rows-10 border-[0.5px] border-black/20"
        style={{ 
          width: faceSize, 
          height: faceSize, 
          backgroundColor: color,
          filter: `brightness(${brightness})`
        }}
      >
        {[...Array(100)].map((_, i) => (
          <div 
            key={i} 
            className="border-[0.2px]"
            style={{ 
              borderColor: gridLineColor,
              width: '100%',
              height: '100%'
            }} 
          />
        ))}
      </div>
    );

    return (
      <div className={`relative ${ghost ? 'opacity-30' : 'opacity-100'} transition-all flex items-center justify-center`} style={{ width: size, height: size }}>
        <div 
          className="relative"
          style={{ 
            // Perspective matching standard 3D block representation (Top, Front, Right)
            transform: 'rotateX(-22deg) rotateY(-38deg)',
            transformStyle: 'preserve-3d',
            width: faceSize,
            height: faceSize
          }}
        >
          {/* Top Face */}
          <div className="absolute inset-0" style={{ transform: `rotateX(90deg) translateZ(${faceSize / 2}px)`, backfaceVisibility: 'hidden' }}>
            <Face brightness={1.1} />
          </div>
          {/* Right Face */}
          <div className="absolute inset-0" style={{ transform: `rotateY(90deg) translateZ(${faceSize / 2}px)`, backfaceVisibility: 'hidden' }}>
            <Face brightness={0.85} />
          </div>
          {/* Front Face */}
          <div className="absolute inset-0" style={{ transform: `translateZ(${faceSize / 2}px)`, backfaceVisibility: 'hidden' }}>
            <Face brightness={1.0} />
          </div>
        </div>
        {highlighted && (
          <div className="absolute inset-0 border-2 border-[#9C27B0] rounded-xl animate-pulse pointer-events-none" />
        )}
      </div>
    );
  };

  const hasThousands = th + added.th > 0 || carriedTh > 0;

  return (
    <div className={`w-full flex flex-col items-center ${isMobileView ? 'gap-1' : 'gap-4'} -mt-6`}>
      <div className={`flex flex-row justify-center ${hasThousands ? (isMobileView ? 'gap-0.5' : 'gap-1 md:gap-2') : 'gap-2 md:gap-4'} items-start w-full max-w-full bg-white/30 ${isMobileView ? 'p-1' : 'p-2 md:p-6'} rounded-[32px] border border-slate-100 shadow-inner overflow-x-auto ${isMobileView ? 'scale-95 origin-top' : ''}`}>
        
        {/* Thousands Column (Only if needed) */}
        {hasThousands && (
          <div className={`flex flex-col items-center gap-3 ${isMobileView ? 'min-w-[80px]' : 'min-w-[100px]'} shrink-0`}>
            <div className={`bg-white ${isMobileView ? 'px-1 py-1' : 'px-3 py-2'} rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center w-full mb-2`}>
              {renderHeaderValue(th, added.th, '#9C27B0', carriedTh, false)}
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">ათასეული</div>
            </div>
            <div className="px-2 py-1 bg-[#9C27B0] text-white rounded-full text-[9px] font-bold uppercase tracking-widest shadow-sm">ათასეულები</div>
          <div className="flex flex-col gap-4">
            {/* Split into groups of 10 if in transformation phase */}
            {(() => {
              let total = th + added.th;
              if (step === 'transformation' && !isAdding && total >= 10) {
                return (
                  <>
                    <div className="grid grid-cols-2 gap-4 border-2 border-dashed border-[#9C27B0]/20 p-2 rounded-xl relative">
                       <div className="absolute -left-6 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#9C27B0] rotate-270 uppercase">10</div>
                       {[...Array(10)].map((_, i) => (
                         <ThousandBlock key={`th-base-10-${i}`} color="#9C27B0" ghost={i >= th} />
                       ))}
                    </div>
                    <div className="grid grid-cols-2 gap-4 p-2">
                       {[...Array(total - 10)].map((_, i) => (
                         <ThousandBlock key={`th-rem-${i}`} color="#9C27B0" ghost={i + 10 >= th} />
                       ))}
                    </div>
                  </>
                );
              }
              // In addition (Step 3), if this column itself has a carry, it would move out, but we max out at thousands
              return (
                <div className="grid grid-cols-2 gap-4">
                  {[...Array(total || 0)].map((_, i) => {
                    const isNew = i >= th;
                    const isHighlighted = isNew ? (i - th < highlighted.th) : false;
                    return (
                      <motion.div 
                        key={`th-block-${i}`} 
                        initial={{ opacity: 0, scale: 0.5 }} 
                        animate={{ opacity: 1, scale: 1 }}
                      >
                        <ThousandBlock color="#9C27B0" highlighted={isHighlighted} ghost={isNew} />
                      </motion.div>
                    );
                  })}
                </div>
              );
            })()}
            {isCarrying && carriedTh > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative"
                >
                  <ThousandBlock color="#9C27B0" ghost />
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-2 py-0.5 rounded-full text-[10px] font-black text-[#9C27B0] shadow-sm border border-slate-100">
                    +1
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* Hundreds Column */}
        <div className={`flex flex-col items-center gap-3 ${isMobileView ? (hasThousands ? 'min-w-[60px]' : 'min-w-[80px]') : 'min-w-[100px]'} shrink-0`}>
          {/* Number + Label Header */}
          <div className={`bg-white ${isMobileView ? 'px-1 py-1' : 'px-3 py-2'} rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center w-full mb-2`}>
            {renderHeaderValue(h, added.h, '#4CAF50', carriedH, (h + added.h + carriedH) >= 10)}
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">ასეული</div>
          </div>
          <div className="px-2 py-1 bg-[#4CAF50] text-white rounded-full text-[9px] font-bold uppercase tracking-widest shadow-sm">ასეულები</div>
          <div className="flex flex-col gap-4">
            {(() => {
              let total = h + added.h;
              // During carrying, if this column generates a carry, SUBTRACT 10 for the visual
              if (step === 'addition' && isCarrying && total >= 10) {
                total -= 10;
              }

              if (step === 'transformation' && !isAdding && (h + added.h) >= 10) {
                return (
                  <>
                    <div className={`grid grid-cols-5 ${hasThousands ? 'gap-1' : 'gap-2'} border-2 border-dashed border-[#4CAF50]/20 p-2 rounded-xl relative`}>
                       <div className="absolute -left-6 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#4CAF50] rotate-270 uppercase">10</div>
                       {[...Array(10)].map((_, i) => (
                         <HundredBlock key={`h-base-10-${i}`} color="#4CAF50" ghost={i >= h} />
                       ))}
                    </div>
                    <div className={`grid grid-cols-5 ${hasThousands ? 'gap-1' : 'gap-2'} p-2`}>
                       {[...Array(total - 10)].map((_, i) => (
                         <HundredBlock key={`h-rem-${i}`} color="#4CAF50" ghost={i + 10 >= h} />
                       ))}
                    </div>
                  </>
                );
              }
              return (
                <div className="grid grid-cols-3 gap-3">
                  {[...Array(total || 0)].map((_, i) => {
                    const isNew = i >= h;
                    const isHighlighted = isNew ? (i - h < highlighted.h) : false;
                    return (
                      <motion.div 
                        key={`h-block-${i}`} 
                        initial={{ opacity: 0, scale: 0.8 }} 
                        animate={{ opacity: 1, scale: 1 }}
                      >
                        <HundredBlock color="#4CAF50" highlighted={isHighlighted} ghost={isNew} />
                      </motion.div>
                    );
                  })}
                </div>
              );
            })()}
            {isCarrying && carriedH > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
              >
                <HundredBlock color="#4CAF50" ghost />
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-2 py-0.5 rounded-full text-[10px] font-black text-[#4CAF50] shadow-sm border border-slate-100">
                  +1
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Tens Column */}
        <div className={`flex flex-col items-center gap-3 ${isMobileView ? (hasThousands ? 'min-w-[50px]' : 'min-w-[70px]') : 'min-w-[80px]'} shrink-0`}>
          {/* Number + Label Header */}
          <div className={`bg-white ${isMobileView ? 'px-1 py-1' : 'px-3 py-2'} rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center w-full mb-2`}>
            {renderHeaderValue(t, added.t, '#2196F3', carriedT, (t + added.t + carriedT) >= 10)}
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">ათეული</div>
          </div>
          <div className="px-2 py-1 bg-[#2196F3] text-white rounded-full text-[9px] font-bold uppercase tracking-widest shadow-sm">ათეულები</div>
          <div className="flex flex-col gap-4">
            {(() => {
              let total = t + added.t;
              if (step === 'addition' && isCarrying && total >= 10) {
                total -= 10;
              }

              if (step === 'transformation' && !isAdding && (t + added.t) >= 10) {
                return (
                  <>
                    <div className="grid grid-cols-5 gap-1.5 border-2 border-dashed border-[#2196F3]/20 p-2 rounded-xl relative">
                       <div className="absolute -left-6 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#2196F3] rotate-270 uppercase">10</div>
                       {[...Array(10)].map((_, i) => (
                         <TenBlock key={`t-base-10-${i}`} color="#2196F3" ghost={i >= t} />
                       ))}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 p-2">
                       {[...Array(total - 10)].map((_, i) => (
                         <TenBlock key={`t-rem-${i}`} color="#2196F3" ghost={i + 10 >= t} />
                       ))}
                    </div>
                  </>
                );
              }
              return (
                <div className="grid grid-cols-5 gap-1.5">
                  {[...Array(total || 0)].map((_, i) => {
                    const isNew = i >= t;
                    const isHighlighted = isNew ? (i - t < highlighted.t) : false;
                    return (
                      <motion.div 
                        key={`t-block-${i}`} 
                        initial={{ opacity: 0, x: -10 }} 
                        animate={{ opacity: 1, x: 0 }}
                      >
                        <TenBlock color="#2196F3" highlighted={isHighlighted} ghost={isNew} />
                      </motion.div>
                    );
                  })}
                </div>
              );
            })()}
            {isCarrying && carriedT > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
              >
                <TenBlock color="#2196F3" ghost />
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-2 py-0.5 rounded-full text-[10px] font-black text-[#2196F3] shadow-sm border border-slate-100">
                  +1
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Ones Column */}
        <div className={`flex flex-col items-center gap-3 ${isMobileView ? (hasThousands ? 'min-w-[50px]' : 'min-w-[70px]') : 'min-w-[80px]'} shrink-0`}>
          {/* Number + Label Header */}
          <div className={`bg-white ${isMobileView ? 'px-1 py-1' : 'px-3 py-2'} rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center w-full mb-2`}>
            {renderHeaderValue(o, added.o, '#FF9800', 0, (o + added.o) >= 10)}
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">ერთეული</div>
          </div>
          <div className="px-2 py-1 bg-[#FF9800] text-white rounded-full text-[9px] font-bold uppercase tracking-widest shadow-sm">ერთეულები</div>
          <div className="flex flex-col gap-4">
            {(() => {
              let total = o + added.o;
              if (step === 'addition' && isCarrying && total >= 10) {
                total -= 10;
              }

              if (step === 'transformation' && !isAdding && (o + added.o) >= 10) {
                return (
                  <>
                    <div className="grid grid-cols-5 gap-1.5 border-2 border-dashed border-[#FF9800]/20 p-2 rounded-xl relative">
                       <div className="absolute -left-6 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#FF9800] rotate-270 uppercase">10</div>
                       {[...Array(10)].map((_, i) => (
                         <Block key={`o-base-10-${i}`} color="#FF9800" ghost={i >= o} />
                       ))}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 p-2">
                       {[...Array(total - 10)].map((_, i) => (
                         <Block key={`o-rem-${i}`} color="#FF9800" ghost={i + 10 >= o} />
                       ))}
                    </div>
                  </>
                );
              }
              return (
                <div className="grid grid-cols-5 gap-1.5">
                  {[...Array(total || 0)].map((_, i) => {
                    const isNew = i >= o;
                    const isHighlighted = isNew ? (i - o < highlighted.o) : false;
                    return (
                      <motion.div 
                        key={`o-block-${i}`} 
                        initial={{ opacity: 0, y: -10 }} 
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <Block color="#FF9800" highlighted={isHighlighted} ghost={isNew} />
                      </motion.div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};

interface RodProps {
  key?: string;
  idx: number;
  count: number;
  addedCount: number;
  color: string;
  isCarried?: boolean;
  label: string;
  originalVal: number;
  addedVal: number;
  isMobileView: boolean;
  step: Step;
}

const formatNumber = (num: number) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

const AbacusRod = ({ idx, count, addedCount, color, isCarried, label, originalVal, addedVal, isMobileView, step }: RodProps) => {
  let total = count + addedCount;
  const showGrouping = step === 'transformation' && total >= 10;
  
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`relative flex flex-col items-center bg-white rounded-lg shadow-sm border border-slate-100 p-1 mb-1 transition-all duration-300 ${
        (originalVal > 0 || addedVal > 0) ? 'opacity-100 translate-y-0' : 'opacity-40'
      } ${isMobileView ? 'min-w-[32px]' : 'min-w-[54px]'}`}>
        
        {isCarried && (
          <motion.div
            key={`carry-${idx}`}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-2 py-0.5 rounded-full text-[9px] font-black text-red-500 border border-red-200 shadow-md z-30 whitespace-nowrap"
          >
            +1
          </motion.div>
        )}

        <div className="flex items-center gap-0.5">
          <span className={`font-black text-slate-700 ${isMobileView ? 'text-xs' : 'text-sm'}`}>{originalVal}</span>
          {addedVal > 0 && <span className={`font-bold text-[#00BFA5] ${isMobileView ? 'text-[8px]' : 'text-[10px]'}`}>+{addedVal}</span>}
        </div>
        <div className={`text-[8px] font-bold text-slate-400 uppercase tracking-tighter text-center line-clamp-1`}>{label}</div>
      </div>

      <div className={`relative bg-slate-100 rounded-full flex flex-col-reverse items-center justify-start p-1.5 border-2 border-slate-200/50 ${isMobileView ? 'w-6 h-36' : 'w-9 h-64'}`}>
        <div className="absolute w-0.5 h-[90%] bg-slate-300 rounded-full z-0" />
        
        <AnimatePresence>
          {[...Array(total)].map((_, i) => (
            <motion.div
              key={`bead-${idx}-${i}`}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className={`relative z-10 rounded-full shadow-sm border ${isMobileView ? 'w-4 h-2' : 'w-6 h-3.5'} mb-0.5`}
              style={{ 
                backgroundColor: color,
                filter: i >= count ? 'brightness(0.7)' : 'none',
                border: '1px solid rgba(0,0,0,0.1)'
              }}
            />
          ))}
        </AnimatePresence>

        {showGrouping && (() => {
          const unitHeight = isMobileView ? 10 : 16;
          const bottomOffset = (total - 10) * unitHeight + 5; // offset based on remaining beads below
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute left-0 right-0 border-2 border-dashed border-red-400/50 rounded-lg z-20 pointer-events-none"
              style={{ 
                height: isMobileView ? '100px' : '160px', 
                bottom: `${bottomOffset}px`
              }}
            >
              <div className="absolute -right-4 top-1/2 -translate-y-1/2 text-[8px] font-bold text-red-500 bg-white/90 px-0.5 rounded shadow-sm border border-red-100">10</div>
            </motion.div>
          );
        })()}

        {/* Removed redundant isCarried from here */}
      </div>
    </div>
  );
};

const AbacusModel = ({ n1, n2, step, isMobileView, isVisualView = false }: { n1: number, n2: number, step: Step, isMobileView: boolean, isVisualView?: boolean, key?: any }) => {
  // Determine digit count based on mode and values
  const maxRods = useMemo(() => {
    if (isVisualView) return 4;
    const sum = n1 + n2;
    if (sum >= 10000000) return 8; // Ten Millions
    return 7; // Default to Millions
  }, [isVisualView, n1, n2]);

  const getDigits = (num: number, padding: number) => {
    const s = num.toString().padStart(padding, '0');
    return s.split('').slice(-padding).map(Number);
  };

  const [digits1, setDigits1] = useState(() => getDigits(n1, maxRods));
  const [added, setAdded] = useState(Array(maxRods).fill(0));
  const [isCarrying, setIsCarrying] = useState(false);
  const [arrivingCarry, setArrivingCarry] = useState(Array(maxRods).fill(0));
  
  const d1 = useMemo(() => getDigits(n1, maxRods), [n1, maxRods]);
  const d2 = useMemo(() => getDigits(n2, maxRods), [n2, maxRods]);

  useEffect(() => {
    let cancelled = false;
    if (step === 'initial') {
      setDigits1(d1);
      setAdded(Array(maxRods).fill(0));
      setIsCarrying(false);
      setArrivingCarry(Array(maxRods).fill(0));
    } else if (step === 'transformation') {
      const run = async () => {
        const newAdded = Array(maxRods).fill(0);
        for(let col=maxRods-1; col>=0; col--) {
          for(let i=1; i<=d2[col]; i++) {
            if(cancelled) return;
            newAdded[col] = i;
            setAdded([...newAdded]);
            await new Promise(r => setTimeout(r, 80));
          }
        }
        
        if (!cancelled) {
          const previewCarries = Array(maxRods).fill(0);
          let c = 0;
          for (let col = maxRods - 1; col >= 1; col--) {
            if (d1[col] + d2[col] + c >= 10) {
              previewCarries[col - 1] = 1;
              c = 1;
            } else {
              c = 0;
            }
          }
          setArrivingCarry(previewCarries);
          setIsCarrying(true);
        }
      }
      run();
    } else if (step === 'addition') {
      const run = async () => {
        setIsCarrying(true);
        const sum = n1 + n2;
        setDigits1(getDigits(sum, maxRods));
        setAdded(Array(maxRods).fill(0));
        setArrivingCarry(Array(maxRods).fill(0));
        setIsCarrying(false);
      }
      run();
    }
    return () => { cancelled = true; };
  }, [step, n1, n2, d1, d2, maxRods]);

  const genericRodConfigs = [
    { label: '10მილ.', color: '#9C27B0' },
    { label: 'მილ.', color: '#E91E63' }, 
    { label: '100ათ.', color: '#673AB7' }, 
    { label: '10ათ.', color: '#3F51B5' }, 
    { label: 'ათასი', color: '#9C27B0' }, 
    { label: 'ასეული', color: '#4CAF50' }, 
    { label: 'ათეული', color: '#2196F3' }, 
    { label: 'ერთ.', color: '#FF9800' }, 
  ];

  const rodConfigs = useMemo(() => genericRodConfigs.slice(-maxRods), [maxRods]);

  return (
    <div className={`flex flex-col items-center gap-4 mt-6 pt-6 border-t-2 border-slate-100 w-full max-w-4xl px-4 overflow-x-auto`}>
      <div className="flex flex-col items-center gap-2 mb-2 sticky left-0">
         <div className="flex items-center gap-3">
          <div className="h-px w-12 bg-slate-200" />
          <div className="flex items-center gap-2 text-[#00796B] font-extrabold tracking-widest text-sm uppercase bg-slate-50 px-4 py-1.5 rounded-full border border-slate-100">
            აბაკუსი
          </div>
          <div className="h-px w-12 bg-slate-200" />
        </div>
        <div className="text-xl font-black text-slate-800 bg-slate-100/50 px-6 py-1 rounded-2xl border border-slate-200 text-center">
           {formatNumber(n1)} + {formatNumber(n2)} = <span className={step === 'addition' ? 'text-emerald-500' : ''}>{step === 'addition' ? formatNumber(n1 + n2) : '?'}</span>
        </div>
      </div>
      
      <div className={`flex items-end justify-center ${isMobileView ? (maxRods > 4 ? 'gap-0.5' : 'gap-1.5') : 'gap-6'} min-w-max pb-4`}>
        {rodConfigs.map((config, i) => (
          <AbacusRod 
            key={`rod-${i}`}
            idx={i}
            label={config.label} 
            count={digits1[i]} 
            addedCount={added[i]} 
            color={config.color} 
            isCarried={isCarrying && arrivingCarry[i] > 0} 
            originalVal={step === 'addition' ? digits1[i] : d1[i]} 
            addedVal={step === 'addition' ? 0 : added[i]} 
            isMobileView={isMobileView}
            step={step}
          />
        ))}
      </div>
    </div>
  );
};

export function App() {
  const [appMode, setAppMode] = useState<AppMode>('visual');
  const [difficulty, setDifficulty] = useState<Difficulty>('standard');
  const [step, setStep] = useState<Step>('initial');
  const [problem, setProblem] = useState<Problem>(() => {
    const n1 = Math.floor(Math.random() * 400) + 100;
    const n2 = Math.floor(Math.random() * 400) + 10;
    return { num1: n1, num2: n2 };
  });
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [carryAnswers, setCarryAnswers] = useState<Record<number, string>>({});
  const [testScore, setTestScore] = useState(0);
  const [testCount, setTestCount] = useState(0);
  const [showFeedback, setShowFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [customInput, setCustomInput] = useState({ n1: '', n2: '' });
  const [abacusCustomInput, setAbacusCustomInput] = useState({ n1: '', n2: '' });
  const [isMobileView, setIsMobileView] = useState(false);

  const applyAbacusProblem = () => {
    setStep('addition');
  };

  // Generate a random problem based on difficulty and carrying requirements
  const generateProblem = (diff: Difficulty, forceVisual: boolean = false) => {
    let modeToUse = appMode;
    if (forceVisual && appMode !== 'abacus' && appMode !== 'visual') {
      modeToUse = 'visual';
      setAppMode('visual');
    }
    const isStepByStepMode = modeToUse === 'visual' || modeToUse === 'abacus' || forceVisual;
    
    if (isStepByStepMode) {
      const types = ['3-1', '3-2', '3-3', '2-1', '2-2', '1-1', '4-rare'];
      const type = types[Math.floor(Math.random() * types.length)];
      let n1, n2;
      
      const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

      switch(type) {
        case '4-rare': n1 = rand(500, 900); n2 = rand(300, 500); break; // Rare 1000+
        case '3-1': n1 = rand(100, 690); n2 = rand(1, 9); break;
        case '3-2': n1 = rand(100, 600); n2 = rand(10, 99); break;
        case '3-3': {
          n1 = rand(100, 400); 
          n2 = rand(100, 699 - n1); 
          break;
        }
        case '2-1': n1 = rand(10, 90); n2 = rand(1, 9); break;
        case '2-2': n1 = rand(10, 80); n2 = rand(10, 80); break;
        case '1-1': n1 = rand(1, 9); n2 = rand(1, 9); break;
        default: n1 = 100; n2 = 50;
      }
      
      // Caps for most types, but allow rare 1000+
      if (type !== '4-rare' && n1 + n2 > 699) {
        if (n1 > 500) n1 = 400;
        n2 = Math.min(n2, 699 - n1);
      } else if (type === '4-rare' && n1 + n2 > 1200) {
        n2 = 1200 - n1;
      }
      setProblem({ num1: n1, num2: n2 });
      setStep('initial');
      setUserAnswers([]);
      setCarryAnswers({});
      setShowFeedback(null);
      return;
    }

    let n1 = 0, n2 = 0;
    const roll = Math.random();
    let targetCarries = 0;
    if (roll < 0.3) targetCarries = 0;
    else if (roll < 0.9) targetCarries = 1;
    else targetCarries = 2;

    const digitCount = diff === 'standard' ? 3 : 5;
    targetCarries = Math.min(targetCarries, digitCount - 1);

    let attempts = 0;
    while (attempts < 200) {
      const min = Math.pow(10, digitCount - 1);
      const max = Math.pow(10, digitCount) - 1;
      const tempN1 = Math.floor(Math.random() * (max - min + 1)) + min;
      const tempN2 = Math.floor(Math.random() * (max - min + 1)) + min;
      
      // Count carries
      let actualCarries = 0;
      const d1 = tempN1.toString().padStart(digitCount, '0').split('').map(Number);
      const d2 = tempN2.toString().padStart(digitCount, '0').split('').map(Number);
      let carry = 0;
      for (let i = d1.length - 1; i >= 0; i--) {
        if (d1[i] + d2[i] + carry >= 10) {
          actualCarries++;
          carry = 1;
        } else {
          carry = 0;
        }
      }
      
      if (actualCarries === targetCarries) {
        n1 = tempN1;
        n2 = tempN2;
        break;
      }
      attempts++;
      if (attempts === 199) {
        n1 = tempN1;
        n2 = tempN2;
      }
    }

    setProblem({ num1: n1, num2: n2 });
    setStep('initial');
    setUserAnswers([]);
    setCarryAnswers({});
    setShowFeedback(null);
  };

  const NavigationButtons = ({ mode }: { mode: AppMode }) => (
    <div className={`flex items-center ${!isMobileView ? 'mt-4 gap-6' : 'mt-2 gap-4'}`}>
      <div className="flex gap-3">
        <button
          onClick={() => setStep(step === 'initial' ? 'initial' : step === 'transformation' ? 'initial' : 'transformation')}
          disabled={step === 'initial'}
          className={`rounded-full bg-[#2C3E50] text-white font-bold shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-30 ${
            !isMobileView ? 'px-8 py-4 text-base' : 'px-6 py-3 text-sm'
          }`}
        >
          უკან
        </button>
        <button
          onClick={() => {
            if (step === 'addition') {
              if (mode === 'abacus') {
                setAbacusCustomInput({ n1: '', n2: '' });
                setStep('initial');
              } else {
                generateProblem(difficulty, mode === 'visual');
              }
            } else {
              setStep(step === 'initial' ? 'transformation' : 'addition');
            }
          }}
          className={`rounded-full bg-[#FFD54F] text-[#2C3E50] font-bold shadow-lg hover:scale-105 active:scale-95 transition-all ${
            !isMobileView ? 'px-8 py-4 text-base' : 'px-6 py-3 text-sm'
          }`}
        >
          {step === 'addition' ? 'ახალი მაგალითი' : 'შემდეგი ნაბიჯი'}
        </button>
      </div>
      
      <div className="flex flex-col items-center gap-1">
        <button
          onClick={() => generateProblem(difficulty, mode === 'visual' || mode === 'abacus')}
          className={`rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center ${
            !isMobileView ? 'p-4' : 'p-3'
          }`}
          title="ახალი მაგალითი"
        >
          <RotateCcw size={!isMobileView ? 24 : 20} />
        </button>
        <span className={`font-bold text-slate-400 uppercase tracking-wider ${!isMobileView ? 'text-[11px]' : 'text-[9px]'}`}>ახალის შექმნა</span>
      </div>
    </div>
  );

  // Handle mode change
  const handleModeChange = (mode: AppMode) => {
    setAppMode(mode);
    if (mode === 'visual') {
      const types = ['3-1', '3-2', '3-3', '2-1', '2-2', '1-1'];
      const type = types[Math.floor(Math.random() * types.length)];
      let n1, n2;
      const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
      switch(type) {
        case '3-1': n1 = rand(100, 999); n2 = rand(1, 9); break;
        case '3-2': n1 = rand(100, 999); n2 = rand(10, 99); break;
        case '3-3': n1 = rand(100, 999); n2 = rand(100, n1); break;
        case '2-1': n1 = rand(10, 99); n2 = rand(1, 9); break;
        case '2-2': n1 = rand(10, 99); n2 = rand(10, n1); break;
        case '1-1': n1 = rand(1, 9); n2 = rand(1, n1); break;
        default: n1 = 100; n2 = 50;
      }
      setProblem({ num1: n1, num2: n2 });
      setStep('initial');
      setUserAnswers([]);
      setCarryAnswers({});
      setShowFeedback(null);
    } else if (mode === 'abacus') {
      setAbacusCustomInput({ n1: '', n2: '' });
      setProblem({ num1: 0, num2: 0 });
      setStep('initial');
    } else if (mode !== 'custom') {
      generateProblem(difficulty);
    }
    if (mode === 'test') {
      setTestScore(0);
      setTestCount(0);
    }
  };

  const applyCustomProblem = () => {
    const n1 = parseInt(customInput.n1);
    const n2 = parseInt(customInput.n2);
    if (!isNaN(n1) && !isNaN(n2)) {
      setProblem({ num1: n1, num2: n2 });
      setStep('initial');
      setUserAnswers([]);
      setCarryAnswers({});
      setShowFeedback(null);
    }
  };

  // Handle difficulty change
  const handleDifficultyChange = (diff: Difficulty) => {
    setDifficulty(diff);
    generateProblem(diff);
  };

  // Digits for the current problem
  const resultDigits = useMemo(() => (problem.num1 + problem.num2).toString().split('').map(Number), [problem]);

  const num1Digits = useMemo(() => {
    const s1 = problem.num1.toString();
    const padding = resultDigits.length - s1.length;
    return [...Array(padding).fill(null), ...s1.split('').map(Number)];
  }, [problem, resultDigits]);

  const num2Digits = useMemo(() => {
    const s2 = problem.num2.toString();
    const padding = resultDigits.length - s2.length;
    return [...Array(padding).fill(null), ...s2.split('').map(Number)];
  }, [problem, resultDigits]);

  // Calculate which columns require carrying
  const carryRequired = useMemo(() => {
    const carries = Array(num1Digits.length).fill(false);
    let carry = 0;
    for (let i = num1Digits.length - 1; i >= 0; i--) {
      const d1 = num1Digits[i];
      const d2 = num2Digits[i] ?? 0;
      if (carry > 0) {
        carries[i] = true;
      }
      if (d1 + d2 + carry >= 10) {
        carry = 1;
      } else {
        carry = 0;
      }
    }
    return carries;
  }, [num1Digits, num2Digits]);

  const getDigitColor = (index: number, total: number) => {
    const pos = total - 1 - index;
    if (pos === 0) return '#FF9800'; // Orange (Ones)
    if (pos === 1) return '#2196F3'; // Blue (Tens)
    if (pos === 2) return '#4CAF50'; // Green (Hundreds)
    if (pos === 3) return '#9C27B0'; // Purple (Thousands)
    if (pos === 4) return '#1A237E'; // Dark Blue (Ten-thousands)
    if (pos === 5) return '#F44336'; // Red (Hundred-thousands)
    return '#607D8B'; // Gray fallback
  };

  // Check practice/test answer
  const checkAnswer = () => {
    const fullAnswer = userAnswers.join('');
    const correctAnswer = (problem.num1 + problem.num2).toString();
    
    if (fullAnswer === correctAnswer) {
      setShowFeedback('correct');
      if (appMode === 'test') setTestScore(s => s + 1);
    } else {
      setShowFeedback('wrong');
    }

    if (appMode === 'test') {
      setTestCount(c => c + 1);
    }

    if (appMode === 'custom' || appMode === 'practice') {
      setTimeout(() => {
        setShowFeedback(null);
      }, 1000);
    }
  };

  return (
    <div className={`min-h-screen bg-[#E0F2F1] flex items-center justify-center p-0 font-sans text-[#2C3E50] ${!isMobileView ? 'md:p-4' : ''}`}>
      <div className={`w-full bg-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden border-white grid ${
        !isMobileView 
          ? 'max-w-[1100px] min-h-[720px] rounded-[32px] border-8 grid-cols-[300px_1fr]' 
          : 'min-h-screen grid-cols-1'
      }`}>
        
        {/* Sidebar */}
        <aside className={`bg-[#F8FDFF] border-[#E1F5FE] p-4 flex flex-col ${
          !isMobileView ? 'border-r-2 p-8' : 'border-b-2'
        }`}>
          <div className={`font-extrabold text-[#00796B] flex items-center gap-3 ${
            !isMobileView ? 'text-2xl mb-10' : 'text-xl mb-6'
          }`}>
            <div className="w-8 h-8 bg-[#00BFA5] rounded-lg flex items-center justify-center text-white shrink-0">
              <Calculator size={20} />
            </div>
            ელექტრონული დაფა
          </div>

          {/* View Mode Toggle */}
          <div className={`border-b border-slate-100 pb-6 ${!isMobileView ? 'mb-8' : 'mb-6'}`}>
            <div className={`text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 px-2 ${
              !isMobileView ? 'mb-4 px-4' : 'mb-3'
            }`}>
              <Monitor size={12} />
              ეკრანის რეჟიმი
            </div>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                onClick={() => setIsMobileView(false)}
                className={`py-2 font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                  !isMobileView ? 'text-[11px] bg-white shadow-sm text-[#00796B]' : 'text-[10px] text-slate-500'
                }`}
              >
                <Monitor size={14} />
                კომპიუტერი
              </button>
              <button
                onClick={() => setIsMobileView(true)}
                className={`py-2 font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                  isMobileView ? 'text-[11px] bg-white shadow-sm text-[#00796B]' : 'text-[10px] text-slate-500'
                }`}
              >
                <Smartphone size={14} />
                მობილური
              </button>
            </div>
          </div>

          <nav className={`flex-grow ${!isMobileView ? 'space-y-8' : 'space-y-6'}`}>
            {/* Main Modes */}
            <div>
              <div className={`text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2 ${
                !isMobileView ? 'mb-4 px-4' : 'mb-3'
              }`}>მენიუ</div>
              <ul className={`grid gap-2 ${!isMobileView ? 'grid-cols-1 space-y-2' : 'grid-cols-2'}`}>
                {[
                  { id: 'visual', icon: Monitor, label: 'ვიზუალური მოდელები', desc: 'გახსენება' },
                  { id: 'abacus', icon: Calculator, label: 'აბაკუსი', desc: 'რგოლებით შეკრება' },
                  { id: 'learn', icon: BookOpen, label: 'სწავლა', desc: 'ეტაპობრივი ახსნა' },
                  { id: 'practice', icon: PenTool, label: 'ვარჯიში', desc: 'სცადე დამოუკიდებლად' },
                  { id: 'test', icon: Trophy, label: 'ტესტი', desc: 'შეამოწმე ცოდნა' },
                  { id: 'custom', icon: Calculator, label: 'კალკულატორი', desc: 'შენი მაგალითი' },
                ].map((m) => (
                  <li
                    key={m.id}
                    onClick={() => handleModeChange(m.id as AppMode)}
                    className={`rounded-xl transition-all cursor-pointer flex items-center border-2 ${
                      !isMobileView ? 'p-4 rounded-2xl gap-4' : 'p-2 gap-2'
                    } ${
                      appMode === m.id
                        ? 'bg-[#E0F2F1] border-[#00BFA5] shadow-sm'
                        : 'border-transparent hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    <m.icon size={!isMobileView ? 24 : 20} className={`shrink-0 ${appMode === m.id ? 'text-[#00BFA5]' : 'text-slate-300'}`} />
                    <div className="min-w-0">
                      <div className={`font-bold truncate ${!isMobileView ? 'text-sm' : 'text-xs'} ${appMode === m.id ? 'text-[#00796B]' : ''}`}>{m.label}</div>
                      <div className={`opacity-60 truncate ${!isMobileView ? 'text-[10px]' : 'text-[9px] hidden sm:block'}`}>{m.desc}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Difficulty Settings */}
            <div>
              <div className={`text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2 px-2 ${
                !isMobileView ? 'mb-4 px-4' : 'mb-3'
              }`}>
                <Settings2 size={12} />
                სირთულე
              </div>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  onClick={() => handleDifficultyChange('standard')}
                  className={`py-2 font-bold rounded-lg transition-all ${
                    !isMobileView ? 'text-[11px]' : 'text-[10px]'
                  } ${
                    difficulty === 'standard' ? 'bg-white shadow-sm text-[#00796B]' : 'text-slate-500'
                  }`}
                >
                  სტანდარტული
                </button>
                <button
                  onClick={() => handleDifficultyChange('advanced')}
                  className={`py-2 font-bold rounded-lg transition-all ${
                    !isMobileView ? 'text-[11px]' : 'text-[10px]'
                  } ${
                    difficulty === 'advanced' ? 'bg-white shadow-sm text-[#00796B]' : 'text-slate-500'
                  }`}
                >
                  დიდი რიცხვები
                </button>
              </div>
            </div>
          </nav>

          {appMode === 'test' && (
            <div className={`bg-[#00BFA5]/10 rounded-2xl border border-[#00BFA5]/20 ${
              !isMobileView ? 'mt-auto p-4' : 'mt-6 p-3'
            }`}>
              <div className="text-[10px] font-bold text-[#00796B] uppercase mb-1">შედეგი</div>
              <div className={`font-black text-[#00796B] ${!isMobileView ? 'text-2xl' : 'text-xl'}`}>{testScore} / {testCount}</div>
            </div>
          )}

          <div className={`text-[#95A5A6] leading-relaxed ${
            !isMobileView ? 'mt-8 text-[11px] block' : 'mt-6 text-[10px] hidden lg:block'
          }`}>
            ინტერაქტიული მათემატიკა<br />მოსწავლეებისთვის
          </div>
        </aside>

        {/* Main Canvas */}
        <main className={`flex flex-col items-center justify-center relative overflow-hidden ${
          !isMobileView ? 'p-10' : 'p-4'
        }`}>
          
          <div className={`absolute top-4 font-bold tracking-widest text-[#00BFA5]/20 pointer-events-none uppercase ${
            !isMobileView ? 'text-2xl opacity-100' : 'text-sm opacity-50'
          }`}>
            ვისწავლოთ შეკრება
          </div>
          
          {/* Explanation Bubble */}
          <div className={`w-full max-w-3xl ${!isMobileView ? 'mb-8' : 'mb-4'}`}>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${appMode}-${step}-${problem.num1}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`${appMode === 'visual' ? 'bg-white border-2 border-[#00BFA5] text-slate-700' : 'bg-[#00BFA5] text-white'} font-medium text-center shadow-[0_4px_20px_rgba(0,191,165,0.1)] relative ${
                  !isMobileView ? 'p-3 px-8 rounded-2xl text-sm' : 'p-2 rounded-xl text-[10px]'
                }`}
              >
                {appMode === 'visual' && (
                  <div className="flex flex-col gap-1">
                    <div className="text-xl font-black text-slate-800">
                      {problem.num1} + {problem.num2} = <span className={step === 'addition' ? 'text-[#00BFA5]' : ''}>{step === 'addition' ? (problem.num1 + problem.num2) : '?'}</span>
                    </div>
                    <div className="font-bold text-[#00BFA5]">
                      {step === 'initial' && `ნაბიჯი 1: წარმოვადგინოთ პირველი შესაკრები: ${problem.num1}`}
                      {step === 'transformation' && `ნაბიჯი 2: მივუმატოთ მეორე შესაკრები და დავაჯგუფოთ 10-ეულები`}
                      {step === 'addition' && `ნაბიჯი 3: მივიღეთ საბოლოო ჯამი`}
                    </div>
                  </div>
                )}
                {appMode === 'learn' && (
                  <>
                    {step === 'initial' && `ნაბიჯი 1: ჩავწეროთ ქვეშმიწერით ${formatNumber(problem.num1)} + ${formatNumber(problem.num2)}`}
                    {step === 'transformation' && (
                      <>
                        ნაბიჯი 2: {(() => {
                          const carries = [];
                          let carry = 0;
                          for (let i = num1Digits.length - 1; i >= 0; i--) {
                            if (num1Digits[i] + (num2Digits[i] ?? 0) + carry >= 10) {
                              carries.push(i);
                              carry = 1;
                            } else {
                              carry = 0;
                            }
                          }
                          if (carries.length === 0) return "ამ მაგალითში გადატანა არ გვჭირდება.";
                          return "გვჭირდება გადატანა მომდევნო თანრიგში.";
                        })()}
                      </>
                    )}
                    {step === 'addition' && 'ნაბიჯი 3: შეკრებას ვიწყებთ ერთეულებიდან.'}
                  </>
                )}
                {appMode === 'practice' && 'შეავსე ცარიელი უჯრები და დააჭირე შემოწმებას.'}
                {appMode === 'test' && 'გამოთვალე, იყავი ყურადღებით!'}
                {appMode === 'custom' && 'ჩაწერე შენი რიცხვები და ამოხსენი.'}
              </motion.div>
            </AnimatePresence>
          </div>

          {appMode === 'visual' ? (
            <div className="flex flex-col items-center w-full">
              <VisualModel 
                key={`visual-${problem.num1}-${problem.num2}`}
                n1={problem.num1} 
                n2={problem.num2} 
                step={step}
                isMobileView={isMobileView}
                onComplete={() => {}} 
              />
              <NavigationButtons mode="visual" />
              
              <AbacusModel
                key={`abacus-${problem.num1}-${problem.num2}`}
                n1={problem.num1}
                n2={problem.num2}
                step={step}
                isMobileView={isMobileView}
                isVisualView={true}
              />
              <NavigationButtons mode="visual" />
            </div>
          ) : appMode === 'abacus' ? (
            <div className="flex flex-col items-center w-full">
              <div className={`flex flex-wrap justify-center items-center bg-slate-50 rounded-2xl border-2 border-slate-100 ${
                !isMobileView ? 'mb-10 gap-4 p-4' : 'mb-6 gap-3 p-3'
              }`}>
                <div className="flex flex-col gap-1 items-center">
                  <span className={`font-bold text-slate-400 uppercase ${!isMobileView ? 'text-[10px]' : 'text-[9px]'}`}>რიცხვი 1</span>
                  <input 
                    type="number" 
                    placeholder="ჩაწერე..."
                    value={abacusCustomInput.n1}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAbacusCustomInput(prev => ({ ...prev, n1: val }));
                      setStep('initial');
                    }}
                    className={`rounded-xl border-2 border-slate-200 focus:border-[#00BFA5] outline-none text-center font-bold ${
                      !isMobileView ? 'w-48 p-2 text-base' : 'w-32 p-2 text-sm'
                    }`}
                  />
                </div>
                <span className={`font-bold text-slate-300 mt-4 ${!isMobileView ? 'text-2xl' : 'text-xl'}`}>+</span>
                <div className="flex flex-col gap-1 items-center">
                  <span className={`font-bold text-slate-400 uppercase ${!isMobileView ? 'text-[10px]' : 'text-[9px]'}`}>რიცხვი 2</span>
                  <input 
                    type="number" 
                    placeholder="ჩაწერე..."
                    value={abacusCustomInput.n2}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAbacusCustomInput(prev => ({ ...prev, n2: val }));
                      if (val && parseInt(val) > 0) {
                        setStep('transformation');
                      } else {
                        setStep('initial');
                      }
                    }}
                    className={`rounded-xl border-2 border-slate-200 focus:border-[#00BFA5] outline-none text-center font-bold ${
                      !isMobileView ? 'w-48 p-2 text-base' : 'w-32 p-2 text-sm'
                    }`}
                  />
                </div>
                <button 
                  onClick={applyAbacusProblem}
                  className={`bg-[#00BFA5] text-white rounded-xl font-bold hover:bg-[#00897B] transition-colors ${
                    !isMobileView ? 'mt-5 px-6 py-2 text-sm' : 'mt-2 px-4 py-2 text-xs'
                  }`}
                >
                  გამოთვლა
                </button>
              </div>

              <AbacusModel
                key={`abacus-only-${abacusCustomInput.n1}-${abacusCustomInput.n2}-${step}`}
                n1={parseInt(abacusCustomInput.n1) || 0}
                n2={parseInt(abacusCustomInput.n2) || 0}
                step={step}
                isMobileView={isMobileView}
              />
              <NavigationButtons mode="abacus" />
            </div>
          ) : (
            <>
              {/* Custom Input Controls */}
              {appMode === 'custom' && (
                <div className={`flex flex-wrap justify-center items-center bg-slate-50 rounded-2xl border-2 border-slate-100 ${
                  !isMobileView ? 'mb-16 gap-4 p-4' : 'mb-8 gap-3 p-3'
                }`}>
                  <div className="flex flex-col gap-1 items-center">
                    <span className={`font-bold text-slate-400 uppercase ${!isMobileView ? 'text-[10px]' : 'text-[9px]'}`}>რიცხვი 1</span>
                    <input 
                      type="number" 
                      value={customInput.n1}
                      onChange={(e) => setCustomInput(prev => ({ ...prev, n1: e.target.value }))}
                      className={`rounded-xl border-2 border-slate-200 focus:border-[#00BFA5] outline-none text-center font-bold ${
                        !isMobileView ? 'w-32 p-2 text-base' : 'w-24 p-2 text-sm'
                      }`}
                    />
                  </div>
                  <span className={`font-bold text-slate-300 mt-4 ${!isMobileView ? 'text-2xl' : 'text-xl'}`}>+</span>
                  <div className="flex flex-col gap-1 items-center">
                    <span className={`font-bold text-slate-400 uppercase ${!isMobileView ? 'text-[10px]' : 'text-[9px]'}`}>რიცხვი 2</span>
                    <input 
                      type="number" 
                      value={customInput.n2}
                      onChange={(e) => setCustomInput(prev => ({ ...prev, n2: e.target.value }))}
                      className={`rounded-xl border-2 border-slate-200 focus:border-[#00BFA5] outline-none text-center font-bold ${
                        !isMobileView ? 'w-32 p-2 text-base' : 'w-24 p-2 text-sm'
                      }`}
                    />
                  </div>
                  <button 
                    onClick={applyCustomProblem}
                    className={`bg-[#00BFA5] text-white rounded-xl font-bold hover:bg-[#00897B] transition-colors ${
                      !isMobileView ? 'mt-5 px-6 py-2 text-sm' : 'mt-2 px-4 py-2 text-xs'
                    }`}
                  >
                    ჩაწერეთ მაგალითი
                  </button>
                </div>
              )}

              {/* Math Layout */}
              <div className={`relative flex flex-col items-end origin-center ${
                !isMobileView ? 'gap-4 scale-100 mt-4' : 'gap-2 scale-75 sm:scale-90 mt-2'
              }`}>
                <span className={`absolute text-slate-300 font-black ${
                  !isMobileView ? 'left-[-55px] top-[75px] text-5xl' : 'left-[-30px] top-[55px] text-3xl'
                }`}>+</span>
                {/* Column Labels */}
                <div className={`flex font-bold tracking-tight uppercase ${!isMobileView ? 'gap-4 mb-14' : 'gap-2 mb-10'}`}>
                  {num1Digits.map((_, i) => {
                    const total = num1Digits.length;
                    const labels = ['ერთეული', 'ათეული', 'ასეული', 'ათასეული', 'ათიაათას.'];
                    const label = labels[total - 1 - i];
                    return (
                      <div key={`label-${i}`} className={`text-center ${!isMobileView ? 'w-12' : 'w-8'}`}>
                        <span className="text-[9px] sm:text-[10px] text-slate-500 block whitespace-nowrap overflow-visible">
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Top Number Row */}
                <div className={`flex font-black tracking-tighter ${!isMobileView ? 'gap-4 text-5xl' : 'gap-2 text-3xl'}`}>
                  {num1Digits.map((d, i) => (
                    <div key={`n1-${i}`} className={`text-center relative ${!isMobileView ? 'w-12' : 'w-8'}`}>
                      <motion.span
                        animate={{
                          color: d === null ? 'transparent' : getDigitColor(i, num1Digits.length),
                        }}
                      >
                        {d ?? ''}
                      </motion.span>
                      
                      {/* Carrying Helper Boxes */}
                      {(appMode === 'learn' ? step !== 'initial' : true) && carryRequired[i] && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`absolute left-0 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center bg-slate-50 overflow-hidden ${
                            !isMobileView ? '-top-10 w-full h-10 text-xl rounded-xl' : '-top-8 w-full h-7 text-base'
                          }`}
                        >
                          {appMode === 'learn' ? (
                            // In Learn mode, show 1 for carry
                            <span className="text-slate-400">1</span>
                          ) : (
                            // In Practice/Test mode, show an input
                            <input
                              type="text"
                              maxLength={1}
                              value={carryAnswers[i] || ''}
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9]/g, '');
                                setCarryAnswers(prev => ({ ...prev, [i]: val }));
                              }}
                              className="w-full h-full text-center bg-transparent outline-none text-[#00BFA5] font-bold"
                            />
                          )}
                        </motion.div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Bottom Number Row */}
                <div className={`flex font-black tracking-tighter ${!isMobileView ? 'gap-4 text-5xl' : 'gap-2 text-3xl'}`}>
                  {num2Digits.map((d, i) => (
                    <div key={`n2-${i}`} className={`text-center ${!isMobileView ? 'w-12' : 'w-8'}`}>
                      <span style={{ 
                        color: getDigitColor(i, num2Digits.length),
                        opacity: d === null ? 0 : 1
                      }}>
                        {d ?? '0'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Result Line */}
                <div className={`bg-[#2C3E50] rounded-full my-2 ${
                  !isMobileView ? 'w-[calc(100%+80px)] h-2' : 'w-[calc(100%+40px)] h-1.5'
                }`} />

                {/* Result Row */}
                <div className={`flex font-black tracking-tighter ${
                  !isMobileView ? 'gap-4 text-5xl min-h-[60px]' : 'gap-2 text-3xl min-h-[40px]'
                }`}>
                  {appMode === 'learn' ? (
                    <AnimatePresence>
                      {step === 'addition' && resultDigits.map((d, i) => (
                        <motion.div
                          key={`res-${i}`}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: (resultDigits.length - i) * 0.2 }}
                          className={`text-center ${!isMobileView ? 'w-12' : 'w-8'}`}
                          style={{ color: getDigitColor(i, resultDigits.length) }}
                        >
                          {d}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  ) : (
                    <div className={`flex ${!isMobileView ? 'gap-4' : 'gap-2'}`}>
                      {resultDigits.map((_, i) => (
                        <input
                          key={`input-${i}`}
                          type="text"
                          maxLength={1}
                          value={userAnswers[i] || ''}
                          onChange={(e) => {
                            const newAnswers = [...userAnswers];
                            newAnswers[i] = e.target.value.replace(/[^0-9]/g, '');
                            setUserAnswers(newAnswers);
                          }}
                          className={`text-center bg-slate-50 border-2 border-slate-200 focus:border-[#00BFA5] focus:bg-white outline-none transition-all font-black ${
                            !isMobileView ? 'w-12 h-14 rounded-2xl text-3xl' : 'w-8 h-10 rounded-xl text-xl'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Feedback Overlay */}
          <AnimatePresence>
            {showFeedback && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50"
              >
                <div className="text-center">
                  {showFeedback === 'correct' ? (
                    <>
                      <CheckCircle2 size={120} className="text-green-500 mx-auto mb-4" />
                      <div className="text-3xl font-black text-green-600">სწორია!</div>
                    </>
                  ) : (
                    <>
                      <XCircle size={120} className="text-red-500 mx-auto mb-4" />
                      <div className="text-3xl font-black text-red-600">სცადე თავიდან</div>
                    </>
                  )}
                  {appMode === 'practice' && (
                    <button
                      onClick={() => {
                        setShowFeedback(null);
                        if (showFeedback === 'correct') {
                          generateProblem(difficulty);
                        }
                      }}
                      className="mt-8 px-8 py-3 bg-slate-800 text-white rounded-full font-bold hover:bg-slate-700 transition-colors"
                    >
                      გაგრძელება
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Controls */}
          {(appMode === 'learn' || appMode === 'visual' || appMode === 'abacus') ? (
            <div className={`flex flex-col items-center ${appMode === 'practice' || appMode === 'test' ? 'hidden' : ''}`}>
               {(appMode === 'learn') && <NavigationButtons mode={appMode} />}
            </div>
          ) : (
            <div className={`flex items-center ${!isMobileView ? 'mt-10 gap-6' : 'mt-6 gap-4'}`}>
              <button
                onClick={checkAnswer}
                className={`rounded-full bg-[#00BFA5] text-white font-bold shadow-lg hover:scale-105 active:scale-95 transition-all ${
                  !isMobileView ? 'px-12 py-4 text-lg' : 'px-8 py-3 text-base'
                }`}
              >
                შემოწმება
              </button>
              
              <div className="flex flex-col items-center gap-1">
                <button
                  onClick={() => generateProblem(difficulty)}
                  className={`rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all shadow-sm hover:shadow-md active:scale-95 flex items-center justify-center ${
                    !isMobileView ? 'p-4' : 'p-3'
                  }`}
                  title="ახალი მაგალითი"
                >
                  <RotateCcw size={!isMobileView ? 24 : 20} />
                </button>
                <span className={`font-bold text-slate-400 uppercase tracking-wider ${!isMobileView ? 'text-[11px]' : 'text-[9px]'}`}>ახალი</span>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
