import React, { useEffect, useRef, useState } from 'react';
import { PuzzleDefinition, PuzzleObject } from '../types/game';
import { PuzzleArtwork } from './PuzzleArtwork';
import { soundEngine } from '../utils/sound';
import { Minus, Plus, Delete } from 'lucide-react';

interface PuzzleRendererProps {
  puzzle: PuzzleDefinition;
  langSubmitLabel: string;
  onSolve: () => void;
  onMistake: (msg?: string) => void;
  /** Passed from GameScreen so lateral puzzles can hook HUD bulb tap or question drag */
  externalTrigger?: number;
}

interface ObjPos {
  x: number;
  y: number;
}

export const PuzzleRenderer: React.FC<PuzzleRendererProps> = ({
  puzzle,
  langSubmitLabel,
  onSolve,
  onMistake,
  externalTrigger = 0,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);

  // Interactive object positions (%)
  const [positions, setPositions] = useState<Record<string, ObjPos>>({});
  // Variants override (e.g., fridge open, egg cracked, candle lit, owl awake)
  const [variants, setVariants] = useState<Record<string, string>>({});
  const [hiddenIds, setHiddenIds] = useState<Record<string, boolean>>({});
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [solvedLock, setSolvedLock] = useState(false);

  // Interaction-specific states
  const [countVal, setCountVal] = useState<number>(0);
  const [numInput, setNumInput] = useState<string>('');
  const [seqPicked, setSeqPicked] = useState<string[]>([]);
  const [foundTargets, setFoundTargets] = useState<string[]>([]);
  const [switches, setSwitches] = useState<Record<string, boolean>>({
    A: false,
    B: false,
    C: false,
    D: false,
  });
  const [clockTime, setClockTime] = useState<{ hour: number; minute: number }>({
    hour: 12,
    minute: 0,
  });

  // Multi-step sub-states
  const [fridgeOpen, setFridgeOpen] = useState(false);
  const [eggTaps, setEggTaps] = useState(0);
  const [litCandles, setLitCandles] = useState<Record<string, boolean>>({});
  const [balloonStep, setBalloonStep] = useState(0);
  const [smudgeAlpha, setSmudgeAlpha] = useState(1);

  // Dragging state
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const latestPositionsRef = useRef<Record<string, ObjPos>>({});
  const onSolveRef = useRef(onSolve);
  onSolveRef.current = onSolve;
  const solveTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const clearPendingTimers = () => {
    if (solveTimerRef.current !== null) {
      window.clearTimeout(solveTimerRef.current);
      solveTimerRef.current = null;
    }
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
  };

  // Reset all state when puzzle changes
  useEffect(() => {
    clearPendingTimers();
    const initPos: Record<string, ObjPos> = {};
    const initVar: Record<string, string> = {};
    const initHid: Record<string, boolean> = {};
    puzzle.objects.forEach((o) => {
      initPos[o.id] = { x: o.x, y: o.y };
      if (o.variant) initVar[o.id] = o.variant;
      if (o.hidden) initHid[o.id] = true;
    });
    latestPositionsRef.current = initPos;
    setPositions(initPos);
    setVariants(initVar);
    setHiddenIds(initHid);
    setShakeId(null);
    setSolvedLock(false);
    setCountVal(puzzle.config.initialCount ?? 0);
    setNumInput('');
    setSeqPicked([]);
    setFoundTargets([]);
    const targetKeys = Object.keys(puzzle.config.targetSwitches || { A: false, B: false, C: false, D: false });
    const resetSw: Record<string, boolean> = {};
    targetKeys.forEach((k) => {
      resetSw[k] = false;
    });
    setSwitches(resetSw);
    setClockTime(puzzle.config.initialTime ?? { hour: 12, minute: 0 });
    setFridgeOpen(false);
    setEggTaps(0);
    setLitCandles({});
    setBalloonStep(0);
    setSmudgeAlpha(1);
    dragRef.current = null;
    return () => {
      clearPendingTimers();
    };
  }, [puzzle.id]);

  // Triggered when player interacts with special lateral element outside canvas (e.g. HUD bulb / question word)
  useEffect(() => {
    if (externalTrigger > 0 && !solvedLock) {
      setSolvedLock(true);
      onSolveRef.current();
    }
  }, [externalTrigger, solvedLock]);

  const triggerMistake = (id?: string, msg?: string) => {
    if (id) {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      setShakeId(id);
      shakeTimerRef.current = window.setTimeout(() => {
        shakeTimerRef.current = null;
        setShakeId(null);
      }, 400);
    }
    onMistake(msg || puzzle.failureResponse);
  };

  const triggerSolve = () => {
    if (solvedLock) return;
    clearPendingTimers();
    setSolvedLock(true);
    onSolveRef.current();
  };

  const scheduleSolve = (delayMs: number) => {
    if (solvedLock || solveTimerRef.current !== null) return;
    solveTimerRef.current = window.setTimeout(() => {
      solveTimerRef.current = null;
      triggerSolve();
    }, delayMs);
  };

  const distPct = (a: ObjPos, b: ObjPos) => {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // Track completed pieces for multi-piece dragGoal.alsoDrag puzzles
  const [placedDrags, setPlacedDrags] = useState<Record<string, boolean>>({});
  const latestPlacedRef = useRef<Record<string, boolean>>({});

  // Reset placedDrags whenever puzzle changes (synced via effect below)
  useEffect(() => {
    latestPlacedRef.current = {};
    setPlacedDrags({});
  }, [puzzle.id]);

  // Evaluate drag completion after pointer up or move
  const checkDragOutcome = (dragId: string, curPositions: Record<string, ObjPos>) => {
    if (solvedLock) return;

    if (puzzle.interactionType === 'drag_drop' && puzzle.config.dragGoal) {
      const { dragId: goalDragId, targetId, radius = 22, moveAway, obstacleId, alsoDrag } = puzzle.config.dragGoal;
      const targetPos = curPositions[targetId];
      if (!targetPos) return;

      const checkObstacle = () => {
        if (obstacleId && curPositions[obstacleId]) {
          const dObsTarget = distPct(curPositions[obstacleId], targetPos);
          if (dObsTarget < 18) {
            triggerMistake(obstacleId, 'Something is blocking the way! Move the obstacle first.');
            return true;
          }
        }
        return false;
      };

      if (dragId === goalDragId) {
        if (checkObstacle()) return;
        const d = distPct(curPositions[dragId], targetPos);
        const satisfied = moveAway ? d >= radius : d <= radius;
        if (satisfied) {
          if (!moveAway) {
            setPositions((p) => ({ ...p, [dragId]: { ...targetPos } }));
          }
          if (alsoDrag) {
            const nextPlaced = { ...latestPlacedRef.current, [dragId]: true };
            latestPlacedRef.current = nextPlaced;
            setPlacedDrags(nextPlaced);
            soundEngine.playPop();
            if (nextPlaced[alsoDrag.dragId]) {
              scheduleSolve(260);
            }
          } else {
            triggerSolve();
          }
        }
        return;
      }

      if (alsoDrag && dragId === alsoDrag.dragId) {
        const alsoTarget = curPositions[alsoDrag.targetId];
        if (!alsoTarget) return;
        const d = distPct(curPositions[dragId], alsoTarget);
        if (d <= radius) {
          setPositions((p) => ({ ...p, [dragId]: { ...alsoTarget } }));
          const nextPlaced = { ...latestPlacedRef.current, [dragId]: true };
          latestPlacedRef.current = nextPlaced;
          setPlacedDrags(nextPlaced);
          soundEngine.playPop();
          if (nextPlaced[goalDragId]) {
            scheduleSolve(260);
          }
        }
      }
      return;
    }

    if (puzzle.interactionType === 'multi_step') {
      const mode = puzzle.config.multiStepMode;
      if (mode === 'blossom_flower' && dragId === 'cloud') {
        const d = distPct(curPositions['cloud'], curPositions['sun']);
        if (d > 22) {
          setVariants((v) => ({ ...v, flower: 'bloom' }));
          // Swap wilted to bloom visually via art override handled below
          scheduleSolve(350);
        }
      } else if (mode === 'wake_owl' && dragId === 'sun') {
        const sunInit = puzzle.objects.find((o) => o.id === 'sun') ?? puzzle.objects[0];
        const d = distPct(curPositions['sun'], { x: sunInit.x, y: sunInit.y });
        if (d > 24 || curPositions['sun'].x < 14 || curPositions['sun'].x > 86 || curPositions['sun'].y > 82) {
          setVariants((v) => ({ ...v, owl: 'awake' }));
          setHiddenIds((h) => ({ ...h, sun: true }));
          scheduleSolve(350);
        }
      } else if (mode === 'fridge_elephant' && dragId === 'elephant') {
        const d = distPct(curPositions['elephant'], curPositions['fridge']);
        if (d < 20) {
          if (!fridgeOpen) {
            triggerMistake('fridge', 'The fridge door is still closed! Tap it first.');
          } else {
            setHiddenIds((h) => ({ ...h, elephant: true }));
            if (solveTimerRef.current === null) {
              solveTimerRef.current = window.setTimeout(() => {
                solveTimerRef.current = null;
                setFridgeOpen(false);
                setVariants((v) => ({ ...v, fridge: 'closed' }));
                triggerSolve();
              }, 300);
            }
          }
        }
      } else if (mode === 'melt_ice_key' && dragId === 'fire') {
        const d = distPct(curPositions['fire'], curPositions['ice']);
        if (d < 20) {
          setHiddenIds((h) => ({ ...h, ice: true }));
          scheduleSolve(350);
        }
      } else if (mode === 'open_chest_with_key' && dragId === 'key') {
        const d = distPct(curPositions['key'], curPositions['chest']);
        if (d < 20) {
          setVariants((v) => ({ ...v, chest: 'open' }));
          setHiddenIds((h) => ({ ...h, key: true }));
          scheduleSolve(350);
        }
      } else if (mode === 'feed_cat_fish' && dragId === 'fish') {
        const d = distPct(curPositions['fish'], curPositions['cat']);
        if (d < 22) {
          setHiddenIds((h) => ({ ...h, fish: true }));
          scheduleSolve(250);
        }
      } else if (mode === 'combine_battery_bulb' && dragId === 'battery') {
        const d = distPct(curPositions['battery'], curPositions['bulb']);
        if (d < 22) {
          setVariants((v) => ({ ...v, bulb: 'lit' }));
          scheduleSolve(300);
        }
      } else if (mode === 'catch_butterfly' && dragId === 'butterfly') {
        const d = distPct(curPositions['butterfly'], curPositions['flower']);
        if (d < 22) {
          setPositions((p) => ({ ...p, butterfly: { ...curPositions['flower'], y: curPositions['flower'].y - 8 } }));
          scheduleSolve(300);
        }
      } else if (mode === 'light_all_candles' && dragId === 'fire') {
        const updated = { ...litCandles };
        ['c1', 'c2', 'c3'].forEach((cid) => {
          if (distPct(curPositions['fire'], curPositions[cid]) < 19) {
            if (!updated[cid]) soundEngine.playPop();
            updated[cid] = true;
            setVariants((v) => ({ ...v, [cid]: 'lit' }));
          }
        });
        setLitCandles(updated);
        if (updated.c1 && updated.c2 && updated.c3) {
          scheduleSolve(320);
        }
      }
    }
  };

  // Handle tap on an object
  const handleObjectTap = (obj: PuzzleObject) => {
    if (solvedLock) return;
    soundEngine.playTap();

    if (puzzle.interactionType === 'tap_choice') {
      const ok = puzzle.config.correctIds?.includes(obj.id);
      if (ok) {
        triggerSolve();
      } else {
        triggerMistake(obj.id);
      }
      return;
    }

    if (puzzle.interactionType === 'lateral_canvas') {
      if (puzzle.config.lateralMode === 'tap_word_in_question' || puzzle.config.lateralMode === 'tap_hud_bulb') {
        triggerMistake(obj.id);
      }
      return;
    }

    if (puzzle.interactionType === 'sequence') {
      const order = puzzle.config.correctOrder || [];
      if (seqPicked.includes(obj.id)) return;
      const expectedId = order[seqPicked.length];
      if (obj.id === expectedId) {
        const next = [...seqPicked, obj.id];
        setSeqPicked(next);
        soundEngine.playPop();
        if (next.length === order.length) {
          scheduleSolve(260);
        }
      } else {
        setSeqPicked([]);
        triggerMistake(obj.id);
      }
      return;
    }

    if (puzzle.interactionType === 'hidden_object') {
      const targets = puzzle.config.targetIds || [];
      if (targets.includes(obj.id)) {
        if (!foundTargets.includes(obj.id)) {
          const next = [...foundTargets, obj.id];
          setFoundTargets(next);
          soundEngine.playCoin();
          if (next.length === targets.length) {
            scheduleSolve(300);
          }
        }
      }
      return;
    }

    if (puzzle.interactionType === 'multi_step') {
      const mode = puzzle.config.multiStepMode;
      if (mode === 'fridge_elephant' && obj.id === 'fridge') {
        const nextOpen = !fridgeOpen;
        setFridgeOpen(nextOpen);
        setVariants((v) => ({ ...v, fridge: nextOpen ? 'open' : 'closed' }));
        soundEngine.playPop();
      } else if (mode === 'crack_egg' && obj.id === 'egg') {
        const nextTaps = eggTaps + 1;
        setEggTaps(nextTaps);
        soundEngine.playPop();
        if (nextTaps === 1) setVariants((v) => ({ ...v, egg: 'cracked1' }));
        if (nextTaps === 2) setVariants((v) => ({ ...v, egg: 'cracked2' }));
        if (nextTaps >= 3) {
          setVariants((v) => ({ ...v, egg: 'hatched' }));
          scheduleSolve(350);
        }
      } else if (mode === 'pop_balloons_order') {
        const order = ['b_red', 'b_blue', 'b_yellow'];
        if (obj.id === order[balloonStep]) {
          soundEngine.playPop();
          setHiddenIds((h) => ({ ...h, [obj.id]: true }));
          if (balloonStep + 1 >= order.length) {
            scheduleSolve(250);
          } else {
            setBalloonStep(balloonStep + 1);
          }
        } else {
          triggerMistake(obj.id, 'Pop them in the order: Red, Blue, Yellow!');
        }
      }
    }
  };

  // Pointer drag handlers
  const handlePointerDown = (e: React.PointerEvent, obj: PuzzleObject) => {
    if (!obj.draggable || solvedLock) return;
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const cur = positions[obj.id] || { x: obj.x, y: obj.y };
    dragRef.current = {
      id: obj.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: cur.x,
      origY: cur.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent, obj: PuzzleObject) => {
    if (!dragRef.current || dragRef.current.id !== obj.id || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - dragRef.current.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragRef.current.startY) / rect.height) * 100;
    if (Math.abs(dxPct) > 1.5 || Math.abs(dyPct) > 1.5) {
      dragRef.current.moved = true;
    }
    const nx = Math.max(8, Math.min(92, dragRef.current.origX + dxPct));
    const ny = Math.max(10, Math.min(90, dragRef.current.origY + dyPct));
    const nextPositions = { ...latestPositionsRef.current, [obj.id]: { x: nx, y: ny } };
    latestPositionsRef.current = nextPositions;
    setPositions(nextPositions);

    if (puzzle.config.multiStepMode === 'light_all_candles' && obj.id === 'fire') {
      checkDragOutcome(obj.id, nextPositions);
    }
  };

  const handlePointerUp = (e: React.PointerEvent, obj: PuzzleObject) => {
    if (!dragRef.current || dragRef.current.id !== obj.id) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (!wasMoved && obj.clickable) {
      handleObjectTap(obj);
      return;
    }
    checkDragOutcome(obj.id, latestPositionsRef.current);
  };

  // Render optional visual diagrams (pyramids, nested triangles, cube stack, scale, parking, clocks)
  const renderDiagram = () => {
    const { diagram, diagramData } = puzzle.config;
    if (!diagram) return null;

    if (diagram === 'nested_triangles') {
      return (
        <div className="flex items-center justify-center my-2">
          <svg width="210" height="150" viewBox="0 0 210 150" className="drop-shadow-sm">
            <polygon points="105,12 18,136 192,136" fill="#FEF9C3" stroke="#1E1B18" strokeWidth="4" strokeLinejoin="round" />
            <line x1="105" y1="12" x2="78" y2="136" stroke="#1E1B18" strokeWidth="3.5" />
            <line x1="105" y1="12" x2="136" y2="136" stroke="#1E1B18" strokeWidth="3.5" />
          </svg>
        </div>
      );
    }

    if (diagram === 'cube_stack') {
      return (
        <div className="flex items-center justify-center my-1">
          <svg width="200" height="145" viewBox="0 0 200 145">
            {/* Simple isometric 3-2-1 triangular prism stack of 10 cubes (bottom 6, mid 3, top 1) */}
            {[
              // bottom row (front 3)
              { x: 40, y: 100 }, { x: 80, y: 100 }, { x: 120, y: 100 },
              // mid row (2)
              { x: 60, y: 68 }, { x: 100, y: 68 },
              // top cube (1)
              { x: 80, y: 36 },
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.x}, ${c.y})`}>
                <polygon points="20,0 40,10 20,20 0,10" fill="#93C5FD" stroke="#1E1B18" strokeWidth="2.5" />
                <polygon points="0,10 20,20 20,40 0,30" fill="#60A5FA" stroke="#1E1B18" strokeWidth="2.5" />
                <polygon points="40,10 20,20 20,40 40,30" fill="#3B82F6" stroke="#1E1B18" strokeWidth="2.5" />
              </g>
            ))}
            <text x="100" y="14" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#475569">
              3D Corner Stack (3 + 2 + 1 layers deep)
            </text>
          </svg>
        </div>
      );
    }

    if (diagram === 'number_pyramid') {
      if (Array.isArray(diagramData?.bottom4)) {
        const b4 = diagramData.bottom4 as (number | string)[];
        const peakVal = diagramData.topValue !== undefined ? String(diagramData.topValue) : '?';
        return (
          <div className="flex flex-col items-center gap-1 my-1">
            <div className={`w-14 h-9 rounded-xl border-[2.5px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-lg ${peakVal === '?' ? 'bg-[#FDE047]' : 'bg-[#BAE6FD]'}`}>
              {peakVal}
            </div>
            <div className="flex gap-1.5">
              {[0, 1].map((i) => (
                <div key={i} className="w-14 h-9 rounded-xl bg-[#E0F2FE] border-[2.5px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-xs text-slate-500">
                  sum
                </div>
              ))}
            </div>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="w-14 h-9 rounded-xl bg-[#E0F2FE] border-[2.5px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-xs text-slate-500">
                  {b4[i] !== '?' && b4[i + 1] !== '?' ? `${Number(b4[i]) + Number(b4[i + 1])}` : 'sum'}
                </div>
              ))}
            </div>
            <div className="flex gap-1.5">
              {b4.map((n, i) => (
                <div
                  key={i}
                  className={`w-14 h-9 rounded-xl border-[2.5px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-lg ${
                    n === '?' ? 'bg-[#FDE047]' : 'bg-white'
                  }`}
                >
                  {n}
                </div>
              ))}
            </div>
          </div>
        );
      }

      const bottom = (diagramData?.bottom as (number | string)[]) || [3, 5, 7];
      const peakVal = diagramData?.topValue !== undefined ? String(diagramData.topValue) : '?';
      return (
        <div className="flex flex-col items-center gap-1.5 my-2">
          <div className={`w-16 h-11 rounded-xl border-[3px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-xl ${peakVal === '?' ? 'bg-[#FDE047]' : 'bg-[#BAE6FD]'}`}>
            {peakVal}
          </div>
          <div className="flex gap-2">
            <div className="w-16 h-11 rounded-xl bg-[#E0F2FE] border-[3px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-base text-slate-600">
              {bottom[0] !== '?' && bottom[1] !== '?' ? `${bottom[0]}+${bottom[1]}` : 'sum'}
            </div>
            <div className="w-16 h-11 rounded-xl bg-[#E0F2FE] border-[3px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-base text-slate-600">
              {bottom[1] !== '?' && bottom[2] !== '?' ? `${bottom[1]}+${bottom[2]}` : 'sum'}
            </div>
          </div>
          <div className="flex gap-2">
            {bottom.map((n, i) => (
              <div
                key={i}
                className={`w-16 h-11 rounded-xl border-[3px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-xl ${
                  n === '?' ? 'bg-[#FDE047]' : 'bg-white'
                }`}
              >
                {n}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (diagram === 'pattern_grid') {
      const seq = (diagramData?.sequence as string[]) || ['2', '4', '8', '16', '?'];
      return (
        <div className="flex flex-wrap items-center justify-center gap-2 my-3 px-2">
          {seq.map((val, idx) => (
            <div
              key={idx}
              className={`min-w-[46px] h-12 px-2 rounded-xl border-[3px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-xl shadow-[0_3px_0_#1E1B18] ${
                val === '?' ? 'bg-[#FDE047]' : 'bg-white'
              }`}
            >
              {val}
            </div>
          ))}
        </div>
      );
    }

    if (diagram === 'balance_scale') {
      const left = String(diagramData?.left || '1 Melon');
      const right = String(diagramData?.right || '4 Apples');
      return (
        <div className="flex flex-col items-center my-2">
          <div className="flex items-center justify-between w-64 px-3 py-2 rounded-2xl bg-[#FEF3C7] border-[3px] border-[#1E1B18] shadow-[0_3px_0_#1E1B18]">
            <span className="font-display font-bold text-sm">{left}</span>
            <span className="font-display font-bold text-lg">=</span>
            <span className="font-display font-bold text-sm">{right}</span>
          </div>
          <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-b-[16px] border-l-transparent border-r-transparent border-b-[#1E1B18]" />
        </div>
      );
    }

    if (diagram === 'parking_spots') {
      const spots = ['16', '06', '68', '88', '🚗', '98'];
      return (
        <div className="flex items-center justify-center gap-1.5 my-4 px-2">
          {spots.map((sp, i) => (
            <div
              key={i}
              className="w-12 h-16 rounded-lg bg-slate-100 border-[2.5px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-lg"
            >
              {sp === '🚗' ? <span className="text-2xl">🚗</span> : sp}
            </div>
          ))}
        </div>
      );
    }

    if (diagram === 'path_forks') {
      return (
        <div className="flex justify-center mb-1">
          <svg width="240" height="72" viewBox="0 0 240 72">
            <path d="M 120 4 L 120 26 L 60 26 L 60 66" fill="none" stroke="#3B82F6" strokeWidth="6" strokeLinecap="round" />
            <path d="M 120 26 L 180 26 L 180 66" fill="none" stroke="#3B82F6" strokeWidth="6" strokeLinecap="round" />
            {/* Blockage bar on left pipe */}
            <line x1="48" y1="45" x2="72" y2="45" stroke="#EF4444" strokeWidth="7" strokeLinecap="round" />
            <text x="120" y="16" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E40AF">💧 WATER</text>
          </svg>
        </div>
      );
    }

    if (diagram === 'mirror_clock') {
      const shownHour =
        typeof diagramData?.shownHour === 'number' ? diagramData.shownHour : 9;
      const shownMinute =
        typeof diagramData?.shownMinute === 'number' ? diagramData.shownMinute : 0;
      const shownLabel = `${shownHour}:${String(shownMinute).padStart(2, '0')}`;
      return (
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="px-3 py-1 rounded-xl bg-sky-100 border-2 border-[#1E1B18] font-display text-sm font-bold">
            Mirror shows: {shownLabel} 🪞
          </div>
        </div>
      );
    }

    return null;
  };

  // Interactive Analog Clock Renderer
  const renderClockUI = () => {
    const hrAngle = (clockTime.hour % 12) * 30 + (clockTime.minute / 60) * 30;
    const minAngle = clockTime.minute * 6;
    const target = puzzle.config.targetTime || { hour: 3, minute: 15 };

    const handleClockSubmit = () => {
      soundEngine.playTap();
      if (
        (clockTime.hour % 12) === (target.hour % 12) &&
        clockTime.minute === target.minute
      ) {
        triggerSolve();
      } else {
        triggerMistake(undefined, 'Check the hour and minute hands!');
      }
    };

    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 py-2">
        {renderDiagram()}
        <svg width="168" height="168" viewBox="0 0 160 160" className="drop-shadow-sm">
          <circle cx="80" cy="80" r="70" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="4.5" />
          {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
            const rad = ((idx * 30 - 90) * Math.PI) / 180;
            const nx = 80 + Math.cos(rad) * 53;
            const ny = 80 + Math.sin(rad) * 53 + 5;
            return (
              <text key={num} x={nx} y={ny} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1E1B18">
                {num}
              </text>
            );
          })}
          {/* Hour hand */}
          <line
            x1="80"
            y1="80"
            x2={80 + Math.cos(((hrAngle - 90) * Math.PI) / 180) * 34}
            y2={80 + Math.sin(((hrAngle - 90) * Math.PI) / 180) * 34}
            stroke="#1E1B18"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Minute hand */}
          <line
            x1="80"
            y1="80"
            x2={80 + Math.cos(((minAngle - 90) * Math.PI) / 180) * 48}
            y2={80 + Math.sin(((minAngle - 90) * Math.PI) / 180) * 48}
            stroke="#EF4444"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="80" cy="80" r="5" fill="#1E1B18" />
        </svg>

        <div className="font-display font-bold text-2xl bg-white px-4 py-1 rounded-xl border-[2.5px] border-[#1E1B18] tabular-nums">
          {clockTime.hour}:{String(clockTime.minute).padStart(2, '0')}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setClockTime((t) => ({ ...t, hour: (t.hour % 12) + 1 }));
            }}
            className="sketch-btn bg-[#BAE6FD] px-4 py-2 rounded-xl font-display font-bold text-sm"
          >
            +1 Hour
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setClockTime((t) => ({ ...t, minute: (t.minute + 5) % 60 }));
            }}
            className="sketch-btn bg-[#FDE047] px-4 py-2 rounded-xl font-display font-bold text-sm"
          >
            +5 Min
          </button>
          <button
            type="button"
            onClick={handleClockSubmit}
            className="sketch-btn bg-[#4ADE80] px-5 py-2 rounded-xl font-display font-bold text-sm"
          >
            {langSubmitLabel}
          </button>
        </div>
      </div>
    );
  };

  // Interactive Switch Board Renderer (supports 4 or 6 switches)
  const renderSwitchesUI = () => {
    const target = puzzle.config.targetSwitches || { A: true, B: false, C: true, D: false };
    const keys = Object.keys(target);
    const isSix = keys.length > 4;

    const handleCheckSwitches = () => {
      soundEngine.playTap();
      const match = keys.every(
        (k) => Boolean(switches[k]) === Boolean(target[k])
      );
      if (match) {
        triggerSolve();
      } else {
        triggerMistake(undefined, puzzle.failureResponse);
      }
    };

    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className={`grid gap-3 ${isSix ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {keys.map((k) => {
            const isOn = Boolean(switches[k]);
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setSwitches((prev) => ({ ...prev, [k]: !prev[k] }));
                }}
                className={`sketch-btn ${isSix ? 'w-22 h-22' : 'w-28 h-24'} rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors ${
                  isOn ? 'bg-[#4ADE80]' : 'bg-slate-200'
                }`}
              >
                <span className="font-display font-bold text-2xl">{k}</span>
                <span className="font-display font-bold text-xs px-2 py-0.5 rounded bg-white/80 border-2 border-[#1E1B18]">
                  {isOn ? 'ON' : 'OFF'}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={handleCheckSwitches}
          className="sketch-btn bg-[#FACC15] px-8 py-2.5 rounded-2xl font-display font-bold text-lg"
        >
          {langSubmitLabel}
        </button>
      </div>
    );
  };

  // Matchstick / Equation Repair Renderer
  const renderMatchstickUI = () => {
    const opts = puzzle.config.equationOptions || [];
    return (
      <div className="flex flex-col items-center justify-center h-full gap-5 px-4">
        <div className="px-6 py-4 rounded-2xl bg-[#FEF3C7] border-[3px] border-[#1E1B18] shadow-[0_4px_0_#1E1B18] font-display font-bold text-3xl tracking-wider">
          {puzzle.config.equationDisplay}
        </div>
        <div className="grid grid-cols-2 gap-3 w-full max-w-[320px]">
          {opts.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => {
                soundEngine.playTap();
                if (o.isCorrect) {
                  triggerSolve();
                } else {
                  triggerMistake(o.id);
                }
              }}
              className={`sketch-btn py-3.5 px-3 rounded-2xl bg-white font-display font-bold text-xl ${
                shakeId === o.id ? 'animate-wiggle-shake bg-red-100' : ''
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    );
  };

  // Counting / Number Entry Controls
  const renderBottomInputBar = () => {
    if (puzzle.interactionType === 'counting') {
      return (
        <div className="shrink-0 flex items-center justify-center gap-3 pt-2 pb-1">
          <button
            type="button"
            aria-label="Decrease count"
            onClick={() => {
              soundEngine.playTap();
              setCountVal((c) => Math.max(0, c - 1));
            }}
            className="sketch-btn w-12 h-12 rounded-2xl bg-[#FDA4AF] flex items-center justify-center"
          >
            <Minus className="w-6 h-6 stroke-[3]" />
          </button>
          <div className="w-16 h-12 rounded-2xl bg-white border-[3px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-2xl tabular-nums">
            {countVal}
          </div>
          <button
            type="button"
            aria-label="Increase count"
            onClick={() => {
              soundEngine.playTap();
              setCountVal((c) => c + 1);
            }}
            className="sketch-btn w-12 h-12 rounded-2xl bg-[#BAE6FD] flex items-center justify-center"
          >
            <Plus className="w-6 h-6 stroke-[3]" />
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              if (countVal === puzzle.config.correctNumber) {
                triggerSolve();
              } else {
                triggerMistake();
              }
            }}
            className="sketch-btn h-12 px-5 rounded-2xl bg-[#4ADE80] font-display font-bold text-lg"
          >
            {langSubmitLabel}
          </button>
        </div>
      );
    }

    if (puzzle.interactionType === 'number_entry') {
      return (
        <div className="shrink-0 flex flex-col items-center gap-2 pt-1">
          <div className="flex items-center gap-2">
            <div className="min-w-[110px] h-11 px-4 rounded-xl bg-white border-[3px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-2xl tabular-nums">
              {numInput || '?'}
            </div>
            <button
              type="button"
              aria-label="Backspace"
              onClick={() => {
                soundEngine.playTap();
                setNumInput((v) => v.slice(0, -1));
              }}
              className="sketch-btn h-11 px-3 rounded-xl bg-slate-200 flex items-center justify-center"
            >
              <Delete className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                if (numInput !== '' && Number(numInput) === puzzle.config.correctNumber) {
                  triggerSolve();
                } else {
                  triggerMistake();
                }
              }}
              className="sketch-btn h-11 px-5 rounded-xl bg-[#4ADE80] font-display font-bold text-base"
            >
              {langSubmitLabel}
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  if (numInput.length < 5) setNumInput((v) => v + digit);
                }}
                className="sketch-btn w-12 h-10 rounded-xl bg-white font-display font-bold text-lg"
              >
                {digit}
              </button>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  // Special Toggle / Clock / Matchstick full-area renders
  if (puzzle.interactionType === 'toggle_switch') {
    return (
      <div className="flex-1 flex flex-col justify-center overflow-hidden">
        {puzzle.config.toggleMode === 'clock' ? renderClockUI() : renderSwitchesUI()}
      </div>
    );
  }

  if (puzzle.interactionType === 'matchstick_equation') {
    return (
      <div className="flex-1 flex flex-col justify-center overflow-hidden">
        {renderMatchstickUI()}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Main interactive stage */}
      <div
        ref={canvasRef}
        className="relative flex-1 w-full overflow-hidden touch-none select-none"
      >
        {/* Night sky overlay when owl wakes */}
        {puzzle.config.multiStepMode === 'wake_owl' && variants['owl'] === 'awake' && (
          <div className="absolute inset-0 bg-indigo-950/80 transition-opacity duration-500 rounded-xl mx-2 my-1 flex items-start justify-end p-4 pointer-events-none">
            <PuzzleArtwork art="moon" size={64} />
          </div>
        )}

        {/* Diagram if any */}
        {renderDiagram()}

        {/* Interactive objects */}
        {puzzle.objects.map((obj) => {
          if (hiddenIds[obj.id]) return null;
          const pos = positions[obj.id] || { x: obj.x, y: obj.y };
          const currentVariant = variants[obj.id] ?? obj.variant;
          // Special dynamic art swap for flower blossom / lit bulb
          let renderArt = obj.art;
          if (obj.id === 'flower' && currentVariant === 'bloom') {
            renderArt = 'flower_bloom';
          }
          if (obj.id === 'bulb' && currentVariant === 'lit') {
            renderArt = 'bulb_on';
          }

          const seqIndex = seqPicked.indexOf(obj.id);
          const isTargetFound = foundTargets.includes(obj.id);
          const isInteractive = obj.clickable || obj.draggable;

          return (
            <div
              key={obj.id}
              onPointerDown={(e) => {
                if (obj.draggable) {
                  handlePointerDown(e, obj);
                } else if (obj.clickable) {
                  e.stopPropagation();
                  handleObjectTap(obj);
                }
              }}
              onPointerMove={(e) => obj.draggable && handlePointerMove(e, obj)}
              onPointerUp={(e) => obj.draggable && handlePointerUp(e, obj)}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                zIndex: obj.zIndex ?? 2,
                transform: `translate(-50%, -50%) scale(${obj.scale ?? 1}) rotate(${obj.rotation ?? 0}deg)`,
              }}
              className={`absolute flex flex-col items-center justify-center transition-transform duration-100 ${
                isInteractive ? 'cursor-pointer active:scale-95' : ''
              } ${shakeId === obj.id ? 'animate-wiggle-shake' : ''}`}
            >
              <div
                className={`relative rounded-2xl p-1 ${
                  isTargetFound || placedDrags[obj.id] ? 'ring-4 ring-emerald-500 bg-emerald-100/70' : ''
                } ${seqIndex >= 0 ? 'ring-4 ring-amber-400 bg-amber-100/60' : ''}`}
              >
                <PuzzleArtwork
                  art={renderArt}
                  variant={currentVariant}
                  color={obj.color}
                  text={obj.text}
                />
                {seqIndex >= 0 && (
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#FACC15] border-2 border-[#1E1B18] font-display font-bold text-xs flex items-center justify-center">
                    {seqIndex + 1}
                  </span>
                )}
              </div>
              {obj.label && (
                <span className="mt-0.5 px-2 py-0.5 rounded-lg bg-white/90 border-[2px] border-[#1E1B18] font-display font-bold text-xs whitespace-nowrap">
                  {obj.label}
                </span>
              )}
            </div>
          );
        })}

        {/* Rubbing smudge overlay for lateral rub_smudge level */}
        {puzzle.config.lateralMode === 'rub_smudge' && smudgeAlpha > 0.12 && (
          <div
            onPointerMove={(e) => {
              if (e.buttons > 0 || e.pointerType === 'touch') {
                setSmudgeAlpha((prev) => {
                  const next = Math.max(0, prev - 0.06);
                  if (next <= 0.12 && !solvedLock) {
                    soundEngine.playPop();
                    scheduleSolve(260);
                  }
                  return next;
                });
              }
            }}
            onClick={() => {
              setSmudgeAlpha((prev) => {
                const next = Math.max(0, prev - 0.25);
                if (next <= 0.12 && !solvedLock) {
                  soundEngine.playPop();
                  scheduleSolve(260);
                }
                return next;
              });
            }}
            style={{ opacity: smudgeAlpha }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-40 rounded-3xl bg-slate-600 border-4 border-dashed border-slate-800 flex items-center justify-center cursor-grab z-20"
          >
            <span className="font-display font-bold text-white text-sm text-center px-3">
              Swipe / Rub Here!
            </span>
          </div>
        )}

        {/* Hidden object counter badge */}
        {puzzle.interactionType === 'hidden_object' && (
          <div className="absolute bottom-1 right-3 px-3 py-1 rounded-xl bg-[#FEF08A] border-[2.5px] border-[#1E1B18] font-display font-bold text-xs">
            Found: {foundTargets.length} / {puzzle.config.targetIds?.length ?? 0}
          </div>
        )}
      </div>

      {/* Bottom counter / keypad input bar for counting & number_entry */}
      {renderBottomInputBar()}
    </div>
  );
};
