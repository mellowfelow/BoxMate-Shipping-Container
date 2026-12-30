'use client';

import { useRef, useState } from 'react';
import {
  RotateCw,
  Plus,
  Trash2,
  RotateCcw,
  Move,
  Layers,
  DoorOpen,
  Copy,
  Palette,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BLUEPRINT_H,
  BLUEPRINT_W,
  EXTERIOR_FINISH_PRESETS,
  HOME_ZONE_PRESETS,
  OFFICE_ZONE_PRESETS,
  OPENING_CATALOG,
  PX_PER_M,
  SNAP_PX,
  clampModulePosition,
  defaultWallOpenings,
  getModulePixelSize,
  makeOpening,
  type DeckPlacement,
  type OpeningPosition,
  type OpeningType,
  type PlanModule,
  type WallSide,
} from '@/lib/planTypes';

interface InteractiveFloorPlanProps {
  mode: 'home' | 'office';
  layout: string;
  effectiveHeight: number;
  planModules: PlanModule[];
  deckPlacement: DeckPlacement;
  selectedModuleId: string;
  selectedWall: WallSide;
  onSelectModuleWall: (moduleId: string, wall?: WallSide) => void;
  onChangeModules: (next: PlanModule[]) => void;
  onChangeDeck: (next: DeckPlacement) => void;
  onResetLayout: () => void;
  showInspector?: boolean;
  finishId?: string;
  onSelectFinish?: (finishId: string) => void;
  onSelectLayout?: (layout: string) => void;
}

const PLAIN_WALL_SIDES: { id: WallSide; label: string; hint: string }[] = [
  { id: 'south', label: 'Front Wall', hint: 'Main view' },
  { id: 'north', label: 'Back Wall', hint: 'Rear side' },
  { id: 'east', label: 'Right Side', hint: 'East end' },
  { id: 'west', label: 'Left Side', hint: 'West end' },
];

const SIMPLE_LAYOUT_CHOICES = [
  { id: 'Single Linear Module', label: 'Single Unit', desc: '1 straight container' },
  { id: 'Side-by-Side Joined', label: 'Double Wide', desc: '2 joined side-by-side' },
  { id: 'L-Shape Courtyard', label: 'L-Shape', desc: 'Corner courtyard feel' },
  { id: 'Expandable Triple-Wing', label: 'Expandable', desc: 'Fold-out triple width' },
  { id: 'Two-Storey Stacked', label: 'Two-Storey', desc: 'Upstairs + staircase' },
  { id: 'Multi-Module Linked', label: '3-Unit Linked', desc: 'Multi-wing pavilion' },
];

type EasyTab = 'shape' | 'openings' | 'move';

export function ModuleWallInspector({
  mode,
  layout,
  planModules,
  deckPlacement,
  selectedModuleId,
  selectedWall,
  onSelectModuleWall,
  onChangeModules,
  onChangeDeck,
  finishId = EXTERIOR_FINISH_PRESETS[0].id,
  onSelectFinish,
  onSelectLayout,
  onResetLayout,
  compact = false,
}: {
  mode: 'home' | 'office';
  layout: string;
  planModules: PlanModule[];
  deckPlacement: DeckPlacement;
  selectedModuleId: string;
  selectedWall: WallSide;
  onSelectModuleWall: (moduleId: string, wall?: WallSide) => void;
  onChangeModules: (next: PlanModule[]) => void;
  onChangeDeck: (next: DeckPlacement) => void;
  finishId?: string;
  onSelectFinish?: (finishId: string) => void;
  onSelectLayout?: (layout: string) => void;
  onResetLayout?: () => void;
  compact?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<EasyTab>('openings');

  const selectedModule =
    planModules.find((m) => m.id === selectedModuleId) || planModules[0] || null;
  if (!selectedModule) return null;

  const selectedIdx = Math.max(
    0,
    planModules.findIndex((m) => m.id === selectedModule.id)
  );
  const zonePresets = mode === 'home' ? HOME_ZONE_PRESETS : OFFICE_ZONE_PRESETS;
  const activeOpening = selectedModule.openings[selectedWall];
  const wallLenM =
    (selectedWall === 'north' || selectedWall === 'south') === (selectedModule.rotation === 0)
      ? selectedModule.lengthM
      : selectedModule.widthM;
  const activeOpenMeters = Math.max(
    0.9,
    Math.round(wallLenM * activeOpening.widthRatio * 10) / 10
  );

  const updateSelected = (updater: (m: PlanModule) => PlanModule) => {
    onChangeModules(
      planModules.map((m) => (m.id === selectedModule.id ? updater(m) : m))
    );
  };

  const handleNudge = (dx: number, dy: number) => {
    updateSelected((m) => {
      const { w, h } = getModulePixelSize(m);
      const clamped = clampModulePosition(m.x + dx, m.y + dy, w, h);
      return { ...m, x: clamped.x, y: clamped.y };
    });
  };

  const handleRotate = () => {
    updateSelected((m) => {
      const nextMod: PlanModule = { ...m, rotation: m.rotation === 0 ? 90 : 0 };
      const { w, h } = getModulePixelSize(nextMod);
      const clamped = clampModulePosition(m.x, m.y, w, h);
      return { ...nextMod, x: clamped.x, y: clamped.y };
    });
  };

  const handleToggleLevel = () => {
    updateSelected((m) => ({ ...m, level: m.level === 1 ? 2 : 1 }));
  };

  const handleSetLength = (nextLen: number) => {
    updateSelected((m) => {
      const nextMod: PlanModule = { ...m, lengthM: nextLen };
      const { w, h } = getModulePixelSize(nextMod);
      const clamped = clampModulePosition(m.x, m.y, w, h);
      return { ...nextMod, x: clamped.x, y: clamped.y };
    });
  };

  const handleAddModule = () => {
    if (planModules.length >= 6) return;
    const nextNum =
      planModules.reduce(
        (max, m) => Math.max(max, parseInt(m.id.replace(/\D/g, ''), 10) || 0),
        0
      ) + 1;
    const newId = `M${nextNum}`;
    const newMod: PlanModule = {
      id: newId,
      label: zonePresets[(nextNum - 1) % zonePresets.length],
      x: selectedModule.x + 18,
      y: selectedModule.y + 45,
      lengthM: 6.06,
      widthM: 2.44,
      rotation: 0,
      level: layout === 'Two-Storey Stacked' && nextNum % 2 === 0 ? 2 : 1,
      kind: 'container',
      openings: defaultWallOpenings({ south: 'sliding-glass', east: 'entry-door' }),
    };
    const { w, h } = getModulePixelSize(newMod);
    const clamped = clampModulePosition(newMod.x, newMod.y, w, h);
    onChangeModules([...planModules, { ...newMod, x: clamped.x, y: clamped.y }]);
    onSelectModuleWall(newId, 'south');
  };

  const handleDuplicate = () => {
    if (planModules.length >= 6) return;
    const nextNum =
      planModules.reduce(
        (max, m) => Math.max(max, parseInt(m.id.replace(/\D/g, ''), 10) || 0),
        0
      ) + 1;
    const newId = `M${nextNum}`;
    const clone: PlanModule = {
      ...selectedModule,
      id: newId,
      openings: {
        north: { ...selectedModule.openings.north },
        south: { ...selectedModule.openings.south },
        east: { ...selectedModule.openings.east },
        west: { ...selectedModule.openings.west },
      },
      x: selectedModule.x + 18,
      y: selectedModule.y + 45,
    };
    const { w, h } = getModulePixelSize(clone);
    const clamped = clampModulePosition(clone.x, clone.y, w, h);
    onChangeModules([...planModules, { ...clone, x: clamped.x, y: clamped.y }]);
    onSelectModuleWall(newId, selectedWall);
  };

  const handleRemove = () => {
    if (planModules.length <= 1) return;
    const remaining = planModules.filter((m) => m.id !== selectedModule.id);
    onChangeModules(remaining);
    if (remaining[0]) onSelectModuleWall(remaining[0].id, selectedWall);
  };

  const handleSetOpeningType = (nextType: OpeningType) => {
    const preset = makeOpening(nextType);
    updateSelected((m) => ({
      ...m,
      openings: {
        ...m.openings,
        [selectedWall]: {
          ...preset,
          position:
            nextType === 'none'
              ? 'center'
              : m.openings[selectedWall].type === 'none'
                ? preset.position
                : m.openings[selectedWall].position,
        },
      },
    }));
  };

  const handleSetOpeningPosition = (pos: OpeningPosition) => {
    updateSelected((m) => ({
      ...m,
      openings: {
        ...m.openings,
        [selectedWall]: {
          ...m.openings[selectedWall],
          position: pos,
          widthRatio: pos === 'full' ? 0.85 : m.openings[selectedWall].widthRatio,
        },
      },
    }));
  };

  const handleSetOpeningWidth = (ratio: number) => {
    updateSelected((m) => ({
      ...m,
      openings: {
        ...m.openings,
        [selectedWall]: {
          ...m.openings[selectedWall],
          widthRatio: ratio,
          position:
            ratio >= 0.82
              ? 'full'
              : m.openings[selectedWall].position === 'full'
                ? 'center'
                : m.openings[selectedWall].position,
        },
      },
    }));
  };

  const activeWallLabel =
    PLAIN_WALL_SIDES.find((w) => w.id === selectedWall)?.label || 'Front Wall';

  return (
    <div className="border border-white/15 bg-[#0F1613] text-[#F7F6F2]">
      {/* Clean 3-Tab Guided Controls Header (Large 44px+ Mobile Tap Targets) */}
      <div className="grid grid-cols-3 border-b border-white/15 bg-[#141C18]">
        {(
          [
            { id: 'shape', label: '1. Shape & Colour', shortLabel: '1. Shape', icon: Palette },
            { id: 'openings', label: '2. Doors & Windows', shortLabel: '2. Doors', icon: DoorOpen },
            { id: 'move', label: '3. Move & Rooms', shortLabel: '3. Move', icon: SlidersHorizontal },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[48px] px-2 sm:px-4 py-3 flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-semibold border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[#C89D6C] bg-[#0F1613] text-white'
                  : 'border-transparent text-[#A9A599] hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#C89D6C]' : ''}`} />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Container Picker Strip (only shown when there are 2+ containers, always clear plain English) */}
      {planModules.length > 1 && (
        <div className="px-4 sm:px-5 py-3 border-b border-white/10 bg-[#121A16] flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#A9A599] font-medium mr-1">Editing:</span>
          {planModules.map((m, idx) => {
            const active = m.id === selectedModule.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectModuleWall(m.id, selectedWall)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C89D6C] bg-[#C89D6C] text-[#141C18] font-semibold'
                    : 'border-white/15 bg-[#0F1613] text-[#D3CFC3] hover:border-white/40 hover:text-white'
                }`}
              >
                Unit {idx + 1} · {m.label.split('/')[0].trim()}
                {m.level === 2 ? ' (Upstairs)' : ''}
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 1: SHAPE, COLOUR & DECK */}
      {activeTab === 'shape' && (
        <div className={`${compact ? 'p-4' : 'p-5 sm:p-6'} space-y-6`}>
          {onSelectLayout && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C89D6C]">
                Choose Your Building Shape
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {SIMPLE_LAYOUT_CHOICES.map((opt) => {
                  const active = layout === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectLayout(opt.id)}
                      className={`min-h-[56px] p-3 text-left border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C89D6C] bg-[#C89D6C]/20 text-white'
                          : 'border-white/15 bg-[#141C18] text-[#D3CFC3] hover:border-white/35 hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-semibold text-white">{opt.label}</div>
                      <div className="text-[11px] text-[#A9A599] mt-0.5 leading-snug">
                        {opt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {onSelectFinish && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C89D6C]">
                Pick Exterior Colour / Cladding
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {EXTERIOR_FINISH_PRESETS.map((preset) => {
                  const active = finishId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectFinish(preset.id)}
                      className={`min-h-[46px] px-3 py-2.5 border flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C89D6C] bg-white/10 text-white font-semibold'
                          : 'border-white/15 bg-[#141C18] text-[#D3CFC3] hover:border-white/35'
                      }`}
                    >
                      <span
                        className="w-5 h-5 border border-white/35 shrink-0"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span className="text-xs leading-tight">{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C89D6C]">
              Add a Timber Deck / Verandah
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {(
                [
                  { id: 'none', label: 'No Deck' },
                  { id: 'south', label: 'Front' },
                  { id: 'north', label: 'Back' },
                  { id: 'east', label: 'Right Side' },
                  { id: 'west', label: 'Left Side' },
                  { id: 'courtyard', label: 'Courtyard' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeDeck(opt.id)}
                  className={`min-h-[42px] px-2.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                    deckPlacement === opt.id
                      ? 'border-[#C89D6C] bg-[#C89D6C] text-[#141C18] font-semibold'
                      : 'border-white/15 bg-[#141C18] text-[#D3CFC3] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EASY DOORS & WINDOWS (PLAIN ENGLISH STEP-BY-STEP) */}
      {activeTab === 'openings' && (
        <div className={`${compact ? 'p-4' : 'p-5 sm:p-6'} space-y-5`}>
          {/* Step A: Which Wall? */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C89D6C]">
                Step A · Tap Which Wall of Unit {selectedIdx + 1}
              </span>
              <span className="text-xs font-mono text-[#A9A599]">
                {wallLenM.toFixed(1)}m wide
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PLAIN_WALL_SIDES.map((w) => {
                const spec = selectedModule.openings[w.id];
                const meta = OPENING_CATALOG.find((c) => c.id === spec.type);
                const isSelected = selectedWall === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onSelectModuleWall(selectedModule.id, w.id)}
                    className={`min-h-[54px] px-3 py-2.5 border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#C89D6C] bg-[#C89D6C]/20 text-white'
                        : 'border-white/15 bg-[#141C18] text-[#A9A599] hover:border-white/35 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-semibold text-white">{w.label}</div>
                    <div className="text-[11px] text-[#C89D6C] mt-0.5 truncate">
                      {meta?.shortLabel || 'Solid Wall'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step B: What do you want on this wall? */}
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C89D6C]">
              Step B · Choose Door or Window for {activeWallLabel}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {OPENING_CATALOG.map((item) => {
                const active = activeOpening.type === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSetOpeningType(item.id)}
                    className={`min-h-[44px] px-2.5 py-2 border text-xs font-medium text-center transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C89D6C] bg-[#C89D6C] text-[#141C18] font-semibold'
                        : 'border-white/15 bg-[#141C18] text-[#D3CFC3] hover:border-[#C89D6C]/60 hover:text-white'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step C: Where along the wall & how wide? */}
          {activeOpening.type !== 'none' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#141C18] border border-white/10 p-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-white">
                  Where Along {activeWallLabel}?
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'left', label: 'Left' },
                      { id: 'center', label: 'Middle' },
                      { id: 'right', label: 'Right' },
                      { id: 'full', label: 'Full' },
                    ] as const
                  ).map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => handleSetOpeningPosition(pos.id)}
                      className={`min-h-[40px] px-2 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        activeOpening.position === pos.id
                          ? 'border-[#C89D6C] bg-[#C89D6C] text-[#141C18] font-semibold'
                          : 'border-white/15 text-[#D3CFC3] hover:text-white'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Opening Width</span>
                  <span className="font-mono text-[#C89D6C] font-semibold tabular-nums">
                    ~{activeOpenMeters.toFixed(1)} metres
                  </span>
                </div>
                <input
                  type="range"
                  min={0.24}
                  max={0.86}
                  step={0.04}
                  value={activeOpening.widthRatio}
                  onChange={(e) => handleSetOpeningWidth(parseFloat(e.target.value))}
                  aria-label="Adjust opening width"
                  className="w-full h-3 accent-[#C89D6C] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#A9A599]">
                  <span>Standard</span>
                  <span>Wide</span>
                  <span>Full Span</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: EASY MOVE, ROTATE, SIZE & ROOMS (TOUCH-FRIENDLY NUDGE PAD!) */}
      {activeTab === 'move' && (
        <div className={`${compact ? 'p-4' : 'p-5 sm:p-6'} space-y-5`}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Easy Tap-to-Move Directional Pad (Great for Mobile & Desktop!) */}
            <div className="md:col-span-4 bg-[#141C18] border border-white/10 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C89D6C] text-center">
                Move Unit {selectedIdx + 1} (Tap Arrows)
              </div>
              <div className="grid grid-cols-3 gap-1.5 max-w-[180px] mx-auto">
                <div />
                <button
                  type="button"
                  onClick={() => handleNudge(0, -SNAP_PX)}
                  aria-label="Move container up"
                  className="min-h-[44px] border border-white/20 bg-[#0F1613] hover:border-[#C89D6C] text-white flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <div />
                <button
                  type="button"
                  onClick={() => handleNudge(-SNAP_PX, 0)}
                  aria-label="Move container left"
                  className="min-h-[44px] border border-white/20 bg-[#0F1613] hover:border-[#C89D6C] text-white flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleRotate}
                  aria-label="Turn container 90 degrees"
                  title="Turn 90°"
                  className="min-h-[44px] border border-[#C89D6C] bg-[#C89D6C]/20 text-[#C89D6C] hover:bg-[#C89D6C] hover:text-[#141C18] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNudge(SNAP_PX, 0)}
                  aria-label="Move container right"
                  className="min-h-[44px] border border-white/20 bg-[#0F1613] hover:border-[#C89D6C] text-white flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div />
                <button
                  type="button"
                  onClick={() => handleNudge(0, SNAP_PX)}
                  aria-label="Move container down"
                  className="min-h-[44px] border border-white/20 bg-[#0F1613] hover:border-[#C89D6C] text-white flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <div />
              </div>
              <div className="text-[11px] text-[#A9A599] text-center">
                Center button turns 90° · Each tap shifts 0.5m
              </div>
            </div>

            {/* Size, Storey, Room Purpose & Add/Remove */}
            <div className="md:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#A9A599]">
                    Container Size (Unit {selectedIdx + 1})
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: '10ft', val: 3.0 },
                      { label: '20ft', val: 6.06 },
                      { label: '40ft', val: 12.19 },
                    ].map((opt) => {
                      const active = Math.abs(selectedModule.lengthM - opt.val) < 0.35;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => handleSetLength(opt.val)}
                          className={`min-h-[42px] px-2 font-mono text-xs border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#C89D6C] bg-[#C89D6C] text-[#141C18] font-semibold'
                              : 'border-white/15 bg-[#141C18] text-[#D3CFC3] hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#A9A599]">
                    What Is This Space For?
                  </label>
                  <select
                    value={zonePresets.includes(selectedModule.label) ? selectedModule.label : 'custom'}
                    onChange={(e) => {
                      if (e.target.value !== 'custom') {
                        updateSelected((m) => ({ ...m, label: e.target.value }));
                      }
                    }}
                    className="w-full min-h-[42px] border border-white/20 bg-[#141C18] text-white px-3 text-xs sm:text-sm focus:outline-none focus:border-[#C89D6C]"
                  >
                    {!zonePresets.includes(selectedModule.label) && (
                      <option value="custom">{selectedModule.label}</option>
                    )}
                    {zonePresets.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quick Actions Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleToggleLevel}
                  className="min-h-[44px] px-3 py-2 border border-white/20 bg-[#141C18] hover:border-[#C89D6C] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-[#C89D6C]" />
                  <span>{selectedModule.level === 1 ? 'Put Upstairs' : 'Put Ground'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddModule}
                  disabled={planModules.length >= 6}
                  className="min-h-[44px] px-3 py-2 border border-white/20 bg-[#141C18] hover:border-[#C89D6C] disabled:opacity-40 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C89D6C]" />
                  <span>Add Unit</span>
                </button>

                <button
                  type="button"
                  onClick={handleDuplicate}
                  disabled={planModules.length >= 6}
                  className="min-h-[44px] px-3 py-2 border border-white/20 bg-[#141C18] hover:border-[#C89D6C] disabled:opacity-40 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-[#C89D6C]" />
                  <span>Copy Unit</span>
                </button>

                {planModules.length > 1 ? (
                  <button
                    type="button"
                    onClick={handleRemove}
                    className="min-h-[44px] px-3 py-2 border border-red-400/40 bg-red-950/30 hover:border-red-400 text-red-200 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                ) : (
                  onResetLayout && (
                    <button
                      type="button"
                      onClick={onResetLayout}
                      className="min-h-[44px] px-3 py-2 border border-white/20 bg-[#141C18] hover:border-[#C89D6C] text-[#D3CFC3] hover:text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function InteractiveFloorPlan({
  mode,
  layout,
  effectiveHeight,
  planModules,
  deckPlacement,
  selectedModuleId,
  selectedWall,
  onSelectModuleWall,
  onChangeModules,
  onChangeDeck,
  onResetLayout,
  showInspector = true,
  finishId,
  onSelectFinish,
  onSelectLayout,
}: InteractiveFloorPlanProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragState, setDragState] = useState<{
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const selectedModule =
    planModules.find((m) => m.id === selectedModuleId) || planModules[0] || null;
  const activeId = selectedModule?.id || '';

  const metrics = (() => {
    if (planModules.length === 0) {
      return { minX: 80, minY: 80, maxX: 300, maxY: 160, spanLenM: 0, spanWidM: 0, totalArea: 0 };
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let totalArea = 0;

    for (const m of planModules) {
      const { w, h } = getModulePixelSize(m);
      minX = Math.min(minX, m.x);
      minY = Math.min(minY, m.y);
      maxX = Math.max(maxX, m.x + w);
      maxY = Math.max(maxY, m.y + h);
      totalArea += m.lengthM * m.widthM;
    }

    return {
      minX,
      minY,
      maxX,
      maxY,
      spanLenM: Math.round(((maxX - minX) / PX_PER_M) * 10) / 10,
      spanWidM: Math.round(((maxY - minY) / PX_PER_M) * 10) / 10,
      totalArea: Math.round(totalArea * 10) / 10,
    };
  })();

  const clientToSvgPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * BLUEPRINT_W,
      y: ((clientY - rect.top) / rect.height) * BLUEPRINT_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGGElement>, mod: PlanModule) => {
    e.stopPropagation();
    const pt = clientToSvgPoint(e.clientX, e.clientY);

    const { w, h } = getModulePixelSize(mod);
    const dNorth = Math.abs(pt.y - mod.y);
    const dSouth = Math.abs(pt.y - (mod.y + h));
    const dWest = Math.abs(pt.x - mod.x);
    const dEast = Math.abs(pt.x - (mod.x + w));
    const minEdgeDist = Math.min(dNorth, dSouth, dWest, dEast);
    let pickedWall: WallSide | undefined;
    if (minEdgeDist < 12) {
      if (minEdgeDist === dNorth) pickedWall = 'north';
      else if (minEdgeDist === dSouth) pickedWall = 'south';
      else if (minEdgeDist === dEast) pickedWall = 'east';
      else pickedWall = 'west';
    }

    onSelectModuleWall(mod.id, pickedWall);
    setDragState({
      id: mod.id,
      offsetX: pt.x - mod.x,
      offsetY: pt.y - mod.y,
    });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragState) return;
    const pt = clientToSvgPoint(e.clientX, e.clientY);
    onChangeModules(
      planModules.map((m) => {
        if (m.id !== dragState.id) return m;
        const { w, h } = getModulePixelSize(m);
        const clamped = clampModulePosition(pt.x - dragState.offsetX, pt.y - dragState.offsetY, w, h);
        return { ...m, x: clamped.x, y: clamped.y };
      })
    );
  };

  const handlePointerUp = () => {
    if (dragState) setDragState(null);
  };

  const renderOpening = (mod: PlanModule, side: WallSide, w: number, h: number) => {
    const spec = mod.openings[side];
    if (spec.type === 'none') return null;

    const isHorizontalEdge = side === 'north' || side === 'south';
    const edgeLen = isHorizontalEdge ? w : h;
    const minSpan = spec.type === 'entry-door' ? 16 : 22;
    const span =
      spec.position === 'full'
        ? Math.max(minSpan, edgeLen * 0.84)
        : Math.min(edgeLen * 0.84, Math.max(minSpan, edgeLen * spec.widthRatio));

    const maxShift = Math.max(0, (edgeLen - span) / 2 - 6);
    const shift =
      spec.position === 'left' ? -maxShift : spec.position === 'right' ? maxShift : 0;

    const cx = mod.x + w / 2 + (isHorizontalEdge ? shift : 0);
    const cy = mod.y + h / 2 + (isHorizontalEdge ? 0 : shift);

    if (spec.type === 'sliding-glass' || spec.type === 'bifold-glass') {
      const isBifold = spec.type === 'bifold-glass';
      if (isHorizontalEdge) {
        const y = side === 'north' ? mod.y : mod.y + h;
        const x1 = cx - span / 2;
        const x2 = cx + span / 2;
        return (
          <g key={`${mod.id}-${side}`} pointerEvents="none">
            <line x1={x1} y1={y} x2={x2} y2={y} stroke="#0B120F" strokeWidth="4.5" />
            <line x1={x1} y1={y - 1.5} x2={x2} y2={y - 1.5} stroke="#7DD3C0" strokeWidth="1.5" />
            <line x1={x1} y1={y + 1.5} x2={x2} y2={y + 1.5} stroke="#7DD3C0" strokeWidth="1.5" />
            {isBifold ? (
              <path
                d={`M ${x1 + 3} ${y} L ${x1 + span * 0.25} ${y + (side === 'north' ? -5 : 5)} L ${cx} ${y} L ${x1 + span * 0.75} ${y + (side === 'north' ? -5 : 5)} L ${x2 - 3} ${y}`}
                fill="none"
                stroke="#C89D6C"
                strokeWidth="0.9"
              />
            ) : (
              <line x1={cx} y1={y - 3.5} x2={cx} y2={y + 3.5} stroke="#C89D6C" strokeWidth="1.1" />
            )}
          </g>
        );
      }
      const x = side === 'west' ? mod.x : mod.x + w;
      const y1 = cy - span / 2;
      const y2 = cy + span / 2;
      return (
        <g key={`${mod.id}-${side}`} pointerEvents="none">
          <line x1={x} y1={y1} x2={x} y2={y2} stroke="#0B120F" strokeWidth="4.5" />
          <line x1={x - 1.5} y1={y1} x2={x - 1.5} y2={y2} stroke="#7DD3C0" strokeWidth="1.5" />
          <line x1={x + 1.5} y1={y1} x2={x + 1.5} y2={y2} stroke="#7DD3C0" strokeWidth="1.5" />
          {isBifold ? (
            <path
              d={`M ${x} ${y1 + 3} L ${x + (side === 'west' ? -5 : 5)} ${y1 + span * 0.25} L ${x} ${cy} L ${x + (side === 'west' ? -5 : 5)} ${y1 + span * 0.75} L ${x} ${y2 - 3}`}
              fill="none"
              stroke="#C89D6C"
              strokeWidth="0.9"
            />
          ) : (
            <line x1={x - 3.5} y1={cy} x2={x + 3.5} y2={cy} stroke="#C89D6C" strokeWidth="1.1" />
          )}
        </g>
      );
    }

    if (spec.type === 'picture-window' || spec.type === 'twin-windows' || spec.type === 'roller-door') {
      const strokeCol = spec.type === 'roller-door' ? '#C89D6C' : '#E8DFD1';
      const dash = spec.type === 'roller-door' ? '2 2' : '4 2';
      if (isHorizontalEdge) {
        const y = side === 'north' ? mod.y : mod.y + h;
        const x1 = cx - span / 2;
        const x2 = cx + span / 2;
        return (
          <g key={`${mod.id}-${side}`} pointerEvents="none">
            <line x1={x1} y1={y} x2={x2} y2={y} stroke="#0B120F" strokeWidth="4" />
            <line x1={x1} y1={y} x2={x2} y2={y} stroke={strokeCol} strokeWidth="2" strokeDasharray={dash} />
            {spec.type === 'twin-windows' && (
              <line x1={cx} y1={y - 3} x2={cx} y2={y + 3} stroke="#F7F6F2" strokeWidth="1.6" />
            )}
          </g>
        );
      }
      const x = side === 'west' ? mod.x : mod.x + w;
      const y1 = cy - span / 2;
      const y2 = cy + span / 2;
      return (
        <g key={`${mod.id}-${side}`} pointerEvents="none">
          <line x1={x} y1={y1} x2={x} y2={y2} stroke="#0B120F" strokeWidth="4" />
          <line x1={x} y1={y1} x2={x} y2={y2} stroke={strokeCol} strokeWidth="2" strokeDasharray={dash} />
          {spec.type === 'twin-windows' && (
            <line x1={x - 3} y1={cy} x2={x + 3} y2={cy} stroke="#F7F6F2" strokeWidth="1.6" />
          )}
        </g>
      );
    }

    // 90° Entry Door Swing Arc
    const r = 15;
    if (side === 'south') {
      const hingeX = cx - r / 2;
      const y = mod.y + h;
      return (
        <g key={`${mod.id}-${side}`} pointerEvents="none">
          <line x1={hingeX} y1={y} x2={hingeX + r} y2={y} stroke="#0B120F" strokeWidth="4" />
          <line x1={hingeX} y1={y} x2={hingeX} y2={y + r} stroke="#C89D6C" strokeWidth="1.5" />
          <path
            d={`M ${hingeX} ${y + r} A ${r} ${r} 0 0 0 ${hingeX + r} ${y}`}
            fill="none"
            stroke="#C89D6C"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
        </g>
      );
    }
    if (side === 'north') {
      const hingeX = cx - r / 2;
      const y = mod.y;
      return (
        <g key={`${mod.id}-${side}`} pointerEvents="none">
          <line x1={hingeX} y1={y} x2={hingeX + r} y2={y} stroke="#0B120F" strokeWidth="4" />
          <line x1={hingeX} y1={y} x2={hingeX} y2={y - r} stroke="#C89D6C" strokeWidth="1.5" />
          <path
            d={`M ${hingeX} ${y - r} A ${r} ${r} 0 0 1 ${hingeX + r} ${y}`}
            fill="none"
            stroke="#C89D6C"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
        </g>
      );
    }
    if (side === 'east') {
      const x = mod.x + w;
      const hingeY = cy - r / 2;
      return (
        <g key={`${mod.id}-${side}`} pointerEvents="none">
          <line x1={x} y1={hingeY} x2={x} y2={hingeY + r} stroke="#0B120F" strokeWidth="4" />
          <line x1={x} y1={hingeY} x2={x + r} y2={hingeY} stroke="#C89D6C" strokeWidth="1.5" />
          <path
            d={`M ${x + r} ${hingeY} A ${r} ${r} 0 0 1 ${x} ${hingeY + r}`}
            fill="none"
            stroke="#C89D6C"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
        </g>
      );
    }
    const x = mod.x;
    const hingeY = cy - r / 2;
    return (
      <g key={`${mod.id}-${side}`} pointerEvents="none">
        <line x1={x} y1={hingeY} x2={x} y2={hingeY + r} stroke="#0B120F" strokeWidth="4" />
        <line x1={x} y1={hingeY} x2={x - r} y2={hingeY} stroke="#C89D6C" strokeWidth="1.5" />
        <path
          d={`M ${x - r} ${hingeY} A ${r} ${r} 0 0 0 ${x} ${hingeY + r}`}
          fill="none"
          stroke="#C89D6C"
          strokeWidth="0.9"
          strokeDasharray="2 2"
        />
      </g>
    );
  };

  const renderActiveWallHighlight = (mod: PlanModule, w: number, h: number) => {
    if (mod.id !== activeId) return null;
    let x1 = mod.x;
    let y1 = mod.y;
    let x2 = mod.x + w;
    let y2 = mod.y;

    if (selectedWall === 'south') {
      y1 = mod.y + h;
      y2 = mod.y + h;
    } else if (selectedWall === 'east') {
      x1 = mod.x + w;
      x2 = mod.x + w;
      y2 = mod.y + h;
    } else if (selectedWall === 'west') {
      x2 = mod.x;
      y2 = mod.y + h;
    }

    return (
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="#F4C78D"
        strokeWidth="3.5"
        strokeOpacity="0.9"
        pointerEvents="none"
      />
    );
  };

  const deckRect = (() => {
    if (deckPlacement === 'none' || planModules.length === 0) return null;
    const spanW = Math.max(72, metrics.maxX - metrics.minX);
    const spanH = Math.max(54, metrics.maxY - metrics.minY);
    if (deckPlacement === 'south') {
      return {
        x: metrics.minX,
        y: Math.min(BLUEPRINT_H - 36, metrics.maxY + 2),
        w: spanW,
        h: 28,
        label: 'FRONT DECK',
      };
    }
    if (deckPlacement === 'north') {
      return {
        x: metrics.minX,
        y: Math.max(18, metrics.minY - 30),
        w: spanW,
        h: 28,
        label: 'BACK DECK',
      };
    }
    if (deckPlacement === 'east') {
      return {
        x: Math.min(BLUEPRINT_W - 34, metrics.maxX + 2),
        y: metrics.minY,
        w: 28,
        h: spanH,
        label: 'DECK',
      };
    }
    if (deckPlacement === 'west') {
      return {
        x: Math.max(18, metrics.minX - 30),
        y: metrics.minY,
        w: 28,
        h: spanH,
        label: 'DECK',
      };
    }
    const innerW = Math.max(64, metrics.maxX - metrics.minX - 54);
    const innerH = Math.max(54, metrics.maxY - metrics.minY - 54);
    return {
      x: Math.min(BLUEPRINT_W - innerW - 18, metrics.minX + 48),
      y: Math.min(BLUEPRINT_H - innerH - 18, metrics.minY + 48),
      w: innerW,
      h: innerH,
      label: 'COURTYARD DECK',
    };
  })();

  const sortedModules = [...planModules].sort((a, b) => {
    if (a.level !== b.level) return a.level - b.level;
    if (a.id === activeId) return 1;
    if (b.id === activeId) return -1;
    return 0;
  });

  const hasUpperLevel = planModules.some((m) => m.level === 2);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-1.5 text-[#D7B184] font-medium">
          <Move className="w-3.5 h-3.5 shrink-0" />
          <span>Drag units or tap any wall edge</span>
        </div>
        <button
          type="button"
          onClick={onResetLayout}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-white/20 hover:border-[#C89D6C] text-[#D3CFC3] hover:text-white text-xs transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* 2D Floor Plan Canvas with Plain-English BACK / FRONT / LEFT / RIGHT Edge Labels */}
      <div className="border border-white/15 bg-[#0B120F] relative select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${BLUEPRINT_W} ${BLUEPRINT_H}`}
          className="w-full h-auto block touch-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="application"
          aria-label={`Interactive ${layout} 2D floor plan`}
        >
          <defs>
            <pattern id="archGridMinor2d" width="9" height="9" patternUnits="userSpaceOnUse">
              <path d="M 9 0 L 0 0 0 9" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="0.6" />
            </pattern>
            <pattern id="archGridMajor2d" width="36" height="36" patternUnits="userSpaceOnUse">
              <rect width="36" height="36" fill="url(#archGridMinor2d)" />
              <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />
            </pattern>
            <pattern id="deckSlats2d" width="6" height="6" patternUnits="userSpaceOnUse">
              <line x1="0" y1="3" x2="6" y2="3" stroke="rgba(200,157,108,0.28)" strokeWidth="0.9" />
            </pattern>
          </defs>

          <rect width={BLUEPRINT_W} height={BLUEPRINT_H} fill="url(#archGridMajor2d)" />

          {/* Plain-English Orientation Labels so anyone knows Front / Back / Left / Right */}
          <text x={BLUEPRINT_W / 2} y="15" textAnchor="middle" fill="#8C948F" fontSize="8" fontFamily="monospace" letterSpacing="1.5">
            BACK WALL
          </text>
          <text x={BLUEPRINT_W / 2} y={BLUEPRINT_H - 22} textAnchor="middle" fill="#C89D6C" fontSize="8" fontFamily="monospace" letterSpacing="1.5">
            FRONT VIEW
          </text>
          <text x="10" y={BLUEPRINT_H / 2} textAnchor="middle" fill="#8C948F" fontSize="7.5" fontFamily="monospace" transform={`rotate(-90 10 ${BLUEPRINT_H / 2})`}>
            LEFT
          </text>
          <text x={BLUEPRINT_W - 10} y={BLUEPRINT_H / 2} textAnchor="middle" fill="#8C948F" fontSize="7.5" fontFamily="monospace" transform={`rotate(90 ${BLUEPRINT_W - 10} ${BLUEPRINT_H / 2})`}>
            RIGHT
          </text>

          {deckRect && (
            <g pointerEvents="none">
              <rect
                x={deckRect.x}
                y={deckRect.y}
                width={deckRect.w}
                height={deckRect.h}
                fill="url(#deckSlats2d)"
                stroke="rgba(200,157,108,0.5)"
                strokeDasharray="3 2"
                strokeWidth="1"
              />
              <text
                x={deckRect.x + deckRect.w / 2}
                y={deckRect.y + deckRect.h / 2 + 3}
                textAnchor="middle"
                fill="#C89D6C"
                fontSize="7.5"
                fontFamily="monospace"
              >
                {deckRect.label}
              </text>
            </g>
          )}

          {hasUpperLevel && (
            <g
              transform={`translate(${Math.max(20, metrics.minX - 24)}, ${Math.min(
                BLUEPRINT_H - 64,
                metrics.minY + 12
              )})`}
              pointerEvents="none"
            >
              <rect width="18" height="36" fill="rgba(200,157,108,0.12)" stroke="#C89D6C" strokeWidth="0.9" />
              {[6, 12, 18, 24, 30].map((sy) => (
                <line key={sy} x1="0" y1={sy} x2="18" y2={sy} stroke="#C89D6C" strokeWidth="0.7" />
              ))}
              <text x="9" y="45" textAnchor="middle" fill="#C89D6C" fontSize="6.5" fontFamily="monospace">
                STAIRS
              </text>
            </g>
          )}

          {planModules.length > 0 && (
            <g pointerEvents="none">
              <line
                x1={metrics.minX}
                y1={Math.max(26, metrics.minY - 10)}
                x2={metrics.maxX}
                y2={Math.max(26, metrics.minY - 10)}
                stroke="#C89D6C"
                strokeWidth="0.9"
              />
              <text
                x={(metrics.minX + metrics.maxX) / 2}
                y={Math.max(23, metrics.minY - 14)}
                textAnchor="middle"
                fill="#E8DFD1"
                fontSize="8.5"
                fontFamily="monospace"
              >
                {metrics.spanLenM.toFixed(1)}m × {metrics.spanWidM.toFixed(1)}m
              </text>
            </g>
          )}

          {sortedModules.map((mod) => {
            const { w, h } = getModulePixelSize(mod);
            const isSelected = mod.id === activeId;
            const isWing = mod.kind === 'wing';
            const isUpper = mod.level === 2;
            const modIndex = planModules.findIndex((p) => p.id === mod.id) + 1;

            return (
              <g
                key={mod.id}
                onPointerDown={(e) => handlePointerDown(e, mod)}
                className="cursor-grab active:cursor-grabbing"
              >
                {isUpper && (
                  <rect x={mod.x + 4} y={mod.y + 4} width={w} height={h} fill="rgba(0,0,0,0.45)" />
                )}

                <rect
                  x={mod.x}
                  y={mod.y}
                  width={w}
                  height={h}
                  fill={
                    isWing
                      ? 'rgba(125, 211, 192, 0.09)'
                      : isUpper
                        ? 'rgba(200, 157, 108, 0.24)'
                        : 'rgba(166, 124, 82, 0.16)'
                  }
                  stroke={isSelected ? '#C89D6C' : isWing ? '#7DD3C0' : '#F7F6F2'}
                  strokeWidth={isSelected ? 1.8 : 1.3}
                  strokeDasharray={isWing ? '5 3' : isUpper ? '6 2' : undefined}
                />

                {renderActiveWallHighlight(mod, w, h)}

                <rect x={mod.x} y={mod.y} width="4" height="4" fill={isSelected ? '#C89D6C' : '#F7F6F2'} />
                <rect x={mod.x + w - 4} y={mod.y} width="4" height="4" fill={isSelected ? '#C89D6C' : '#F7F6F2'} />
                <rect x={mod.x} y={mod.y + h - 4} width="4" height="4" fill={isSelected ? '#C89D6C' : '#F7F6F2'} />
                <rect x={mod.x + w - 4} y={mod.y + h - 4} width="4" height="4" fill={isSelected ? '#C89D6C' : '#F7F6F2'} />

                {(['north', 'south', 'east', 'west'] as WallSide[]).map((side) =>
                  renderOpening(mod, side, w, h)
                )}

                <g pointerEvents="none">
                  <text
                    x={mod.x + w / 2}
                    y={mod.y + h / 2 - 4}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={w < 68 ? '7.5' : '9'}
                    fontWeight="600"
                    fontFamily="sans-serif"
                  >
                    Unit {modIndex}
                    {isUpper ? ' (Up)' : ''}
                  </text>
                  {w >= 72 && h >= 36 && (
                    <text
                      x={mod.x + w / 2}
                      y={mod.y + h / 2 + 6}
                      textAnchor="middle"
                      fill="#E8DFD1"
                      fontSize="7.5"
                      fontFamily="sans-serif"
                    >
                      {mod.label.length > 20 ? `${mod.label.slice(0, 18)}…` : mod.label}
                    </text>
                  )}
                  <text
                    x={mod.x + w / 2}
                    y={mod.y + h / 2 + (w >= 72 && h >= 36 ? 15 : 8)}
                    textAnchor="middle"
                    fill="#C89D6C"
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {mod.lengthM.toFixed(1)}×{mod.widthM.toFixed(1)}m · H {effectiveHeight.toFixed(1)}m
                  </text>
                </g>
              </g>
            );
          })}

          {/* Simple Bottom Legend */}
          <g transform={`translate(14, ${BLUEPRINT_H - 8})`} pointerEvents="none">
            <line x1="0" y1="-3" x2="12" y2="-3" stroke="#7DD3C0" strokeWidth="2.2" />
            <text x="16" y="0" fill="#A9A599" fontSize="7" fontFamily="monospace">
              GLASS
            </text>
            <line x1="60" y1="-3" x2="72" y2="-3" stroke="#C89D6C" strokeWidth="1.6" />
            <text x="76" y="0" fill="#A9A599" fontSize="7" fontFamily="monospace">
              DOOR
            </text>
            <line x1="118" y1="-3" x2="130" y2="-3" stroke="#E8DFD1" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="134" y="0" fill="#A9A599" fontSize="7" fontFamily="monospace">
              WINDOW
            </text>
            <text x={BLUEPRINT_W - 28} y="0" textAnchor="end" fill="#D7B184" fontSize="7.5" fontFamily="monospace" fontWeight="600">
              TOTAL: {metrics.totalArea} m²
            </text>
          </g>
        </svg>
      </div>

      {showInspector && (
        <ModuleWallInspector
          mode={mode}
          layout={layout}
          planModules={planModules}
          deckPlacement={deckPlacement}
          selectedModuleId={selectedModuleId}
          selectedWall={selectedWall}
          onSelectModuleWall={onSelectModuleWall}
          onChangeModules={onChangeModules}
          onChangeDeck={onChangeDeck}
          finishId={finishId}
          onSelectFinish={onSelectFinish}
          onSelectLayout={onSelectLayout}
          onResetLayout={onResetLayout}
          compact
        />
      )}
    </div>
  );
}
