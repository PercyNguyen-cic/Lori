import { useState, useCallback, useEffect } from 'react';
import ClockWarp from '@/components/ClockWarp';
import { preloadAllAssets } from '@/game/assets';
import IdleReset from '@/components/IdleReset';
import Stage from '@/components/Stage';
import { cameraFocus } from '@/game/camera';
import { LoadingScreen } from '@/game/phases/LoadingScreen';
import { Greeting, Select } from '@/game/phases/Phase1';
import { Forage } from '@/game/phases/Phase2';
import { Assemble } from '@/game/phases/Phase3';
import { Reveal } from '@/game/phases/Phase4';
import { Sound, Music } from '@/game/sound';
import type { Phase, ToolSpec, ResolvedTool } from '@/game/types';

/** shortest time the loading clock shows on first load */
const BOOT_MIN_MS = 1800;
/** length of the time-travel clock after pressing Play */
const WARP_MS = 2300;

export default function App() {
  const [phase, setPhase] = useState<Phase>('boot');

  /* Boot: show the clock while the art loads (at least BOOT_MIN_MS) */
  useEffect(() => {
    const minWait = new Promise((r) => setTimeout(r, BOOT_MIN_MS));
    Promise.all([preloadAllAssets(), minWait]).then(() => setPhase('loading'));
    // music from the moment the site opens (see Music.start for the autoplay rule)
    Music.start();
  }, []);
  // "follow the action" view: the title screens look at the middle, then follow Lori
  useEffect(() => {
    cameraFocus(phase === 'boot' || phase === 'loading' || phase === 'warp' ? 'center' : null);
  }, [phase]);
  const [selectedTool, setSelectedTool] = useState<ToolSpec | null>(null);
  const [resolvedTool, setResolvedTool] = useState<ResolvedTool | null>(null);
  const [paintPng, setPaintPng] = useState<string | null>(null);

  /* Loading → Greeting */
  const handleLoadingStart = useCallback(() => {
    Sound.unlock();
    Music.start();
    setPhase('warp');
    setTimeout(() => setPhase('greeting'), WARP_MS);
  }, []);

  /* Greeting → Select */
  const handleGreetingComplete = useCallback(() => {
    setPhase('select');
  }, []);

  /* Select → Forage (selection happens in-world during foraging) */
  const handleSelect = useCallback((tool: ToolSpec) => {
    setSelectedTool(tool);
    setPhase('forage');
  }, []);

  /* Forage → Assemble (provides the resolved tool with chosen variants) */
  const handleForageComplete = useCallback((resolved: ResolvedTool) => {
    setResolvedTool(resolved);
    setPhase('assemble');
  }, []);

  /* Assemble → Reveal */
  const handleAssembleComplete = useCallback((png: string | null) => {
    setPaintPng(png);
    setPhase('reveal');
  }, []);

  /* Reveal → Select (make another) */
  const handleMakeAnother = useCallback(() => {
    setSelectedTool(null);
    setResolvedTool(null);
    setPaintPng(null);
    setPhase('select');
  }, []);

  /* Reveal → Loading (all done) */
  const handleAllDone = useCallback(() => {
    setSelectedTool(null);
    setResolvedTool(null);
    setPaintPng(null);
    setPhase('loading');
  }, []);

  return (
    <Stage>
      {phase === 'boot' && <ClockWarp label="Loading" />}
      {phase === 'loading' && <LoadingScreen onStart={handleLoadingStart} />}
      {phase === 'warp' && <ClockWarp label="Time travelling" ticking />}
      {phase === 'greeting' && <Greeting onComplete={handleGreetingComplete} />}
      {phase === 'select' && <Select onSelect={handleSelect} />}
      {phase === 'forage' && selectedTool && (
        <Forage tool={selectedTool} onComplete={handleForageComplete} />
      )}
      {phase === 'assemble' && resolvedTool && (
        <Assemble tool={resolvedTool} onComplete={handleAssembleComplete} />
      )}
      {phase === 'reveal' && resolvedTool && (
        <Reveal
          tool={resolvedTool}
          paintPng={paintPng}
          onMakeAnother={handleMakeAnother}
          onAllDone={handleAllDone}
        />
      )}
      {/* the museum screen has its own 2-minute timer */}
      {!['boot', 'loading', 'warp', 'reveal'].includes(phase) && <IdleReset key={phase} onReset={handleAllDone} />}
    </Stage>
  );
}
