export type WallSide = 'north' | 'south' | 'east' | 'west';

export type OpeningType =
  | 'none'
  | 'sliding-glass'
  | 'bifold-glass'
  | 'entry-door'
  | 'picture-window'
  | 'twin-windows'
  | 'roller-door';

export type OpeningPosition = 'left' | 'center' | 'right' | 'full';

export interface WallOpeningSpec {
  type: OpeningType;
  position: OpeningPosition;
  /** Fraction of wall length (0.28 - 0.85) */
  widthRatio: number;
}

export type DeckPlacement = 'none' | 'south' | 'north' | 'east' | 'west' | 'courtyard';

export interface PlanModule {
  id: string;
  label: string;
  /** Top-left X in SVG blueprint coordinates (viewBox 420x290, 18px = 1m) */
  x: number;
  /** Top-left Y in SVG blueprint coordinates */
  y: number;
  lengthM: number;
  widthM: number;
  rotation: 0 | 90;
  level: 1 | 2;
  kind?: 'container' | 'wing';
  openings: Record<WallSide, WallOpeningSpec>;
}

export interface ExteriorFinishPreset {
  id: string;
  label: string;
  hex: string;
  trimHex: string;
  metalness: number;
  roughness: number;
  isTimberClad?: boolean;
}

export const EXTERIOR_FINISH_PRESETS: ExteriorFinishPreset[] = [
  {
    id: 'monument',
    label: 'Monument Charcoal',
    hex: '#2C3135',
    trimHex: '#181C1E',
    metalness: 0.42,
    roughness: 0.48,
  },
  {
    id: 'eucalyptus',
    label: 'Matte Eucalyptus',
    hex: '#384A3F',
    trimHex: '#1F2A24',
    metalness: 0.35,
    roughness: 0.52,
  },
  {
    id: 'surfmist',
    label: 'Surfmist Ivory',
    hex: '#E4E0D6',
    trimHex: '#2B3033',
    metalness: 0.25,
    roughness: 0.42,
  },
  {
    id: 'timber-clad',
    label: 'Spotted Gum Timber Clad',
    hex: '#8C623E',
    trimHex: '#202427',
    metalness: 0.12,
    roughness: 0.68,
    isTimberClad: true,
  },
  {
    id: 'corten',
    label: 'Architectural Corten',
    hex: '#7A462F',
    trimHex: '#23201E',
    metalness: 0.48,
    roughness: 0.64,
  },
];

export interface OpeningCatalogItem {
  id: OpeningType;
  label: string;
  shortLabel: string;
  defaultWidthRatio: number;
  defaultPosition: OpeningPosition;
}

export const OPENING_CATALOG: OpeningCatalogItem[] = [
  { id: 'none', label: 'Solid Steel Wall', shortLabel: 'Solid', defaultWidthRatio: 0.5, defaultPosition: 'center' },
  { id: 'sliding-glass', label: 'Sliding Glass Wall', shortLabel: 'Sliding Glass', defaultWidthRatio: 0.68, defaultPosition: 'center' },
  { id: 'bifold-glass', label: 'Bi-Fold Glass Doors', shortLabel: 'Bi-Fold', defaultWidthRatio: 0.72, defaultPosition: 'center' },
  { id: 'entry-door', label: 'Architectural Entry Door', shortLabel: 'Entry Door', defaultWidthRatio: 0.26, defaultPosition: 'center' },
  { id: 'picture-window', label: 'Panoramic Window', shortLabel: 'Panorama Win', defaultWidthRatio: 0.54, defaultPosition: 'center' },
  { id: 'twin-windows', label: 'Dual Casement Windows', shortLabel: 'Twin Windows', defaultWidthRatio: 0.62, defaultPosition: 'center' },
  { id: 'roller-door', label: 'Roller / Cargo Access', shortLabel: 'Roller Door', defaultWidthRatio: 0.6, defaultPosition: 'center' },
];

export const BLUEPRINT_W = 420;
export const BLUEPRINT_H = 290;
export const PX_PER_M = 18;
export const SNAP_PX = 9; // 0.5m snap grid

export const HOME_ZONE_PRESETS = [
  'Living / Kitchen',
  'Master Suite',
  'Bedroom 2 / Bath',
  'Studio / Lounge',
  'Ensuite / Utility',
  'Guest Retreat',
];

export const OFFICE_ZONE_PRESETS = [
  'Open Workstations',
  'Executive Office',
  'Boardroom',
  'Reception / Entry',
  'Lunchroom / WC',
  'Site Control Room',
];

export function snapPx(val: number): number {
  return Math.round(val / SNAP_PX) * SNAP_PX;
}

export function getModulePixelSize(mod: PlanModule): { w: number; h: number } {
  const rawW = Math.max(36, Math.round(mod.lengthM * PX_PER_M));
  const rawH = Math.max(32, Math.round(mod.widthM * PX_PER_M));
  return mod.rotation === 0 ? { w: rawW, h: rawH } : { w: rawH, h: rawW };
}

export function clampModulePosition(
  x: number,
  y: number,
  w: number,
  h: number
): { x: number; y: number } {
  const minX = 18;
  const minY = 27;
  const maxX = Math.max(minX, BLUEPRINT_W - w - 18);
  const maxY = Math.max(minY, BLUEPRINT_H - h - 18);
  return {
    x: snapPx(Math.min(maxX, Math.max(minX, x))),
    y: snapPx(Math.min(maxY, Math.max(minY, y))),
  };
}

export function makeOpening(
  type: OpeningType = 'none',
  position?: OpeningPosition,
  widthRatio?: number
): WallOpeningSpec {
  const meta = OPENING_CATALOG.find((c) => c.id === type) || OPENING_CATALOG[0];
  return {
    type,
    position: position || meta.defaultPosition,
    widthRatio: widthRatio ?? meta.defaultWidthRatio,
  };
}

export function defaultWallOpenings(
  overrides: Partial<Record<WallSide, OpeningType | WallOpeningSpec>> = {}
): Record<WallSide, WallOpeningSpec> {
  const resolve = (val?: OpeningType | WallOpeningSpec): WallOpeningSpec => {
    if (!val) return makeOpening('none');
    if (typeof val === 'string') return makeOpening(val);
    return val;
  };
  return {
    north: resolve(overrides.north),
    south: resolve(overrides.south),
    east: resolve(overrides.east),
    west: resolve(overrides.west),
  };
}

/**
 * Generates authentic, distinct multi-module architectural arrangements
 * for each Layout Configuration.
 */
export function buildLayoutPresetModules(params: {
  layout: string;
  modules: number;
  lengthM: number;
  widthM: number;
  mode: 'home' | 'office';
}): { modules: PlanModule[]; recommendedDeck: DeckPlacement } {
  const { layout, modules, lengthM, widthM, mode } = params;
  const zones = mode === 'home' ? HOME_ZONE_PRESETS : OFFICE_ZONE_PRESETS;
  const baseLen = Math.min(12.19, Math.max(3.0, lengthM <= 8 ? lengthM : 12.19));
  const baseWid = 2.44;
  const count = Math.max(1, Math.min(6, modules));

  const cx = BLUEPRINT_W / 2;
  const cy = BLUEPRINT_H / 2;

  if (layout === 'Expandable Triple-Wing') {
    const expLen = Math.min(11.8, Math.max(5.9, lengthM));
    const coreW = 2.2;
    const wingW = Math.max(1.8, Math.min(2.2, (Math.max(5.8, widthM) - coreW) / 2));
    const pxW = Math.round(expLen * PX_PER_M);
    const coreH = Math.round(coreW * PX_PER_M);
    const wingH = Math.round(wingW * PX_PER_M);
    const startX = snapPx(cx - pxW / 2);
    const coreY = snapPx(cy - coreH / 2);

    return {
      recommendedDeck: 'south',
      modules: [
        {
          id: 'M1',
          label: mode === 'home' ? 'Central Core / Bath & Kitchen' : 'Central Core / Utility',
          x: startX,
          y: coreY,
          lengthM: expLen,
          widthM: coreW,
          rotation: 0,
          level: 1,
          kind: 'container',
          openings: defaultWallOpenings({ east: 'entry-door' }),
        },
        {
          id: 'M2',
          label: mode === 'home' ? 'North Wing · Bedrooms' : 'North Wing · Private Offices',
          x: startX,
          y: snapPx(coreY - wingH),
          lengthM: expLen,
          widthM: wingW,
          rotation: 0,
          level: 1,
          kind: 'wing',
          openings: defaultWallOpenings({ north: 'twin-windows', west: 'picture-window' }),
        },
        {
          id: 'M3',
          label: mode === 'home' ? 'South Wing · Open Living' : 'South Wing · Workstations',
          x: startX,
          y: snapPx(coreY + coreH),
          lengthM: expLen,
          widthM: wingW,
          rotation: 0,
          level: 1,
          kind: 'wing',
          openings: defaultWallOpenings({ south: 'bifold-glass', east: 'picture-window' }),
        },
      ],
    };
  }

  if (layout === 'L-Shape Courtyard') {
    const mainLen = Math.min(12.19, Math.max(6.06, lengthM));
    const wingLen = Math.min(9.0, Math.max(6.06, Math.round(mainLen * 0.65 * 100) / 100));
    const m1W = Math.round(mainLen * PX_PER_M);
    const m1H = Math.round(baseWid * PX_PER_M);
    const m2H = Math.round(wingLen * PX_PER_M);
    const startX = snapPx(cx - m1W / 2);
    const startY = snapPx(cy - (m1H + m2H) / 2);

    const list: PlanModule[] = [
      {
        id: 'M1',
        label: zones[0],
        x: startX,
        y: startY,
        lengthM: mainLen,
        widthM: baseWid,
        rotation: 0,
        level: 1,
        kind: 'container',
        openings: defaultWallOpenings({
          south: makeOpening('bifold-glass', 'right', 0.62),
          north: 'twin-windows',
          east: 'entry-door',
        }),
      },
      {
        id: 'M2',
        label: zones[1],
        x: startX,
        y: snapPx(startY + m1H),
        lengthM: wingLen,
        widthM: baseWid,
        rotation: 90,
        level: 1,
        kind: 'container',
        openings: defaultWallOpenings({
          east: 'sliding-glass',
          south: 'picture-window',
        }),
      },
    ];

    if (count >= 3) {
      list.push({
        id: 'M3',
        label: zones[2],
        x: snapPx(startX + m1W - m1H),
        y: snapPx(startY + m1H),
        lengthM: Math.min(6.06, wingLen),
        widthM: baseWid,
        rotation: 90,
        level: 1,
        kind: 'container',
        openings: defaultWallOpenings({ west: 'sliding-glass', south: 'picture-window' }),
      });
    }

    for (let i = list.length; i < count; i++) {
      list.push({
        id: `M${i + 1}`,
        label: zones[i % zones.length],
        x: snapPx(startX + i * 27),
        y: snapPx(Math.min(BLUEPRINT_H - 64, startY + m1H + 72)),
        lengthM: 6.06,
        widthM: baseWid,
        rotation: 0,
        level: 1,
        kind: 'container',
        openings: defaultWallOpenings({ south: 'picture-window' }),
      });
    }

    return { recommendedDeck: 'courtyard', modules: list };
  }

  if (layout === 'Two-Storey Stacked') {
    const unitLen = Math.min(12.19, Math.max(6.06, lengthM));
    const pxW = Math.round(unitLen * PX_PER_M);
    const pxH = Math.round(baseWid * PX_PER_M);
    const gX = snapPx(cx - pxW / 2 - 18);
    const gY = snapPx(cy - pxH / 2 + 18);
    const total = Math.max(2, count);
    const list: PlanModule[] = [];

    for (let i = 0; i < total; i++) {
      const isUpper = i >= Math.ceil(total / 2);
      const idxInLevel = isUpper ? i - Math.ceil(total / 2) : i;
      const pos = clampModulePosition(
        gX + (isUpper ? 36 : 0),
        gY + idxInLevel * pxH - (isUpper ? 45 : 0),
        pxW,
        pxH
      );
      list.push({
        id: `M${i + 1}`,
        label: isUpper
          ? mode === 'home'
            ? 'Upper Suite / Retreat'
            : 'Upper Executive Floor'
          : zones[i % zones.length],
        x: pos.x,
        y: pos.y,
        lengthM: unitLen,
        widthM: baseWid,
        rotation: 0,
        level: isUpper ? 2 : 1,
        kind: 'container',
        openings: defaultWallOpenings(
          isUpper
            ? { south: 'sliding-glass', north: 'twin-windows', west: 'picture-window' }
            : { south: 'bifold-glass', east: 'entry-door', north: 'picture-window' }
        ),
      });
    }

    return { recommendedDeck: 'south', modules: list };
  }

  if (layout === 'Multi-Module Linked') {
    const total = Math.max(3, count);
    const unitLen = Math.min(12.19, Math.max(6.06, lengthM > 9 ? 9.5 : lengthM));
    const pxW = Math.round(unitLen * PX_PER_M);
    const pxH = Math.round(baseWid * PX_PER_M);
    const topX = snapPx(cx - pxW / 2 - 18);
    const topY = snapPx(cy - pxH - 27);

    const list: PlanModule[] = [
      {
        id: 'M1',
        label: zones[0],
        x: topX,
        y: topY,
        lengthM: unitLen,
        widthM: baseWid,
        rotation: 0,
        level: 1,
        kind: 'container',
        openings: defaultWallOpenings({ south: 'bifold-glass', east: 'entry-door', north: 'twin-windows' }),
      },
      {
        id: 'M2',
        label: zones[1],
        x: snapPx(topX + 36),
        y: snapPx(topY + pxH + 36),
        lengthM: unitLen,
        widthM: baseWid,
        rotation: 0,
        level: 1,
        kind: 'container',
        openings: defaultWallOpenings({ north: 'sliding-glass', south: 'picture-window' }),
      },
      {
        id: 'M3',
        label: zones[2],
        x: snapPx(topX),
        y: snapPx(topY + pxH),
        lengthM: 6.06,
        widthM: baseWid,
        rotation: 90,
        level: 1,
        kind: 'container',
        openings: defaultWallOpenings({ east: 'entry-door', west: 'picture-window' }),
      },
    ];

    for (let i = 3; i < total; i++) {
      const pos = clampModulePosition(
        topX + pxW - pxH,
        topY + pxH + (i - 3) * 18,
        pxH,
        Math.round(6.06 * PX_PER_M)
      );
      list.push({
        id: `M${i + 1}`,
        label: zones[i % zones.length],
        x: pos.x,
        y: pos.y,
        lengthM: 6.06,
        widthM: baseWid,
        rotation: 90,
        level: 1,
        kind: 'container',
        openings: defaultWallOpenings({ west: 'picture-window' }),
      });
    }

    return { recommendedDeck: 'courtyard', modules: list };
  }

  if (layout === 'Side-by-Side Joined') {
    const total = Math.max(2, count);
    const unitLen = Math.min(12.19, Math.max(6.06, lengthM));
    const pxW = Math.round(unitLen * PX_PER_M);
    const pxH = Math.round(baseWid * PX_PER_M);
    const stackH = total * pxH;
    const startX = snapPx(cx - pxW / 2);
    const startY = snapPx(Math.max(36, cy - stackH / 2));

    const list: PlanModule[] = Array.from({ length: total }).map((_, idx) => ({
      id: `M${idx + 1}`,
      label: zones[idx % zones.length],
      x: startX,
      y: snapPx(startY + idx * pxH),
      lengthM: unitLen,
      widthM: baseWid,
      rotation: 0,
      level: 1,
      kind: 'container',
      openings: defaultWallOpenings(
        idx === 0
          ? { north: 'twin-windows', east: 'entry-door' }
          : idx === total - 1
            ? { south: 'bifold-glass', west: 'picture-window' }
            : { east: 'picture-window' }
      ),
    }));

    return { recommendedDeck: 'south', modules: list };
  }

  // Single Linear Module
  const unitLen = Math.min(12.19, Math.max(3.0, baseLen));
  const pxW = Math.round(unitLen * PX_PER_M);
  const pxH = Math.round(baseWid * PX_PER_M);
  const startX = snapPx(cx - pxW / 2);
  const startY = snapPx(cy - (count * pxH) / 2);

  return {
    recommendedDeck: 'south',
    modules: Array.from({ length: count }).map((_, idx) => ({
      id: `M${idx + 1}`,
      label: zones[idx % zones.length],
      x: startX,
      y: snapPx(startY + idx * pxH),
      lengthM: unitLen,
      widthM: baseWid,
      rotation: 0,
      level: 1,
      kind: 'container',
      openings: defaultWallOpenings({
        south: 'sliding-glass',
        east: 'entry-door',
        north: 'twin-windows',
      }),
    })),
  };
}

export function serializeInteractivePlan(
  modules: PlanModule[],
  layout: string,
  deckPlacement: DeckPlacement,
  finishLabel?: string
): string {
  if (modules.length === 0) return 'No modules placed.';
  const lines = [
    `Layout Configuration: ${layout} (${modules.length} architectural block${modules.length === 1 ? '' : 's'})`,
    `Verandah / Deck Zone: ${deckPlacement === 'none' ? 'None' : deckPlacement.toUpperCase()}`,
    finishLabel ? `3D Architectural Finish: ${finishLabel}` : '',
  ].filter(Boolean);

  modules.forEach((m) => {
    const openingParts = (Object.entries(m.openings) as [WallSide, WallOpeningSpec][])
      .filter(([, spec]) => spec.type !== 'none')
      .map(([side, spec]) => {
        const meta = OPENING_CATALOG.find((c) => c.id === spec.type);
        const wallLenM =
          (side === 'north' || side === 'south') === (m.rotation === 0) ? m.lengthM : m.widthM;
        const openMeters = Math.max(0.9, Math.round(wallLenM * spec.widthRatio * 10) / 10);
        return `${side.toUpperCase()}: ${meta?.label || spec.type} (${spec.position}, ~${openMeters.toFixed(1)}m)`;
      });

    const posX = (m.x / PX_PER_M).toFixed(1);
    const posY = (m.y / PX_PER_M).toFixed(1);
    const orient = m.rotation === 0 ? 'Horizontal' : 'Vertical (90°)';
    const tag = m.kind === 'wing' ? 'Expandable Wing' : `Level ${m.level}`;

    lines.push(
      `- ${m.id} [${m.label}] (${tag}): ${m.lengthM.toFixed(2)}m × ${m.widthM.toFixed(2)}m, ${orient}, Grid(${posX}m, ${posY}m)` +
        (openingParts.length > 0 ? ` | Wall Openings: ${openingParts.join('; ')}` : ' | All Solid Steel Walls')
    );
  });

  return lines.join('\n');
}
