'use client';

import { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  Compass,
  Upload,
  FileText,
  X,
  CheckCircle2,
  Loader2,
  Send,
  Plus,
  Minus,
  MapPin,
  Link2,
  Box,
  LayoutGrid,
  Columns2,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react';
import { SHIPPING_ZONES } from '@/config/site';
import { detectZoneFromPostcode } from '@/lib/shipping';
import {
  EXTERIOR_FINISH_PRESETS,
  buildLayoutPresetModules,
  serializeInteractivePlan,
  type DeckPlacement,
  type PlanModule,
  type WallSide,
} from '@/lib/planTypes';
import InteractiveFloorPlan, { ModuleWallInspector } from './InteractiveFloorPlan';
import Architectural3DViewer from './Architectural3DViewer';

export type PlanMode = 'home' | 'office';
export type StudioVariant = 'embedded' | 'studio';
type ViewportMode = 'split' | '3d' | '2d';

interface FootprintPreset {
  id: string;
  label: string;
  lengthM: string;
  widthM: string;
  heightM: '2.59' | '2.90';
  modules: number;
  layout: string;
}

const HOME_PRESETS: FootprintPreset[] = [
  {
    id: '20ft-studio',
    label: '20ft Studio',
    lengthM: '6.06',
    widthM: '2.44',
    heightM: '2.90',
    modules: 1,
    layout: 'Single Linear Module',
  },
  {
    id: '40ft-hc-home',
    label: '40ft High Cube 1-Bed',
    lengthM: '12.19',
    widthM: '2.44',
    heightM: '2.90',
    modules: 1,
    layout: 'Single Linear Module',
  },
  {
    id: '20ft-expandable',
    label: '20ft Expandable (37m²)',
    lengthM: '5.90',
    widthM: '6.30',
    heightM: '2.59',
    modules: 1,
    layout: 'Expandable Triple-Wing',
  },
  {
    id: 'twin-40ft',
    label: 'Twin 40ft Residence (60m²)',
    lengthM: '12.19',
    widthM: '4.88',
    heightM: '2.90',
    modules: 2,
    layout: 'Side-by-Side Joined',
  },
  {
    id: '40ft-expandable',
    label: '40ft Expandable (74m²)',
    lengthM: '11.80',
    widthM: '6.30',
    heightM: '2.90',
    modules: 1,
    layout: 'Expandable Triple-Wing',
  },
  {
    id: 'custom-home',
    label: 'L-Shape Courtyard (75m²+)',
    lengthM: '12.19',
    widthM: '7.32',
    heightM: '2.90',
    modules: 3,
    layout: 'L-Shape Courtyard',
  },
];

const OFFICE_PRESETS: FootprintPreset[] = [
  {
    id: '20ft-office',
    label: '20ft Site Office',
    lengthM: '6.06',
    widthM: '2.44',
    heightM: '2.59',
    modules: 1,
    layout: 'Single Linear Module',
  },
  {
    id: '40ft-hc-office',
    label: '40ft HC Executive Office',
    lengthM: '12.19',
    widthM: '2.44',
    heightM: '2.90',
    modules: 1,
    layout: 'Single Linear Module',
  },
  {
    id: 'twin-20ft-studio',
    label: 'Twin 20ft Studio (30m²)',
    lengthM: '6.06',
    widthM: '4.88',
    heightM: '2.90',
    modules: 2,
    layout: 'Side-by-Side Joined',
  },
  {
    id: 'twin-40ft-complex',
    label: 'Twin 40ft Boardroom Complex',
    lengthM: '12.19',
    widthM: '4.88',
    heightM: '2.90',
    modules: 2,
    layout: 'Side-by-Side Joined',
  },
  {
    id: 'custom-office',
    label: 'Multi-Module Commercial',
    lengthM: '12.19',
    widthM: '7.32',
    heightM: '2.90',
    modules: 3,
    layout: 'Multi-Module Linked',
  },
];

const LAYOUT_OPTIONS = [
  'Single Linear Module',
  'Side-by-Side Joined',
  'L-Shape Courtyard',
  'Expandable Triple-Wing',
  'Two-Storey Stacked',
  'Multi-Module Linked',
];

const HOME_UPGRADES = [
  'Commercial Double-Glazed Sliding & Bi-Fold Glass Doors',
  '75mm EPS / PIR Thermal Insulation (NCC Climate Spec)',
  'AS/NZS 3000 240V Electrical, Switchboard & LED Downlights',
  'Split-System Reverse-Cycle Air Conditioning',
  'Full Kitchenette / Stone Benchtop & Plumbing Rough-In',
  'Architectural Ensuite Bathroom (Shower, Vanity, WC)',
  'Off-Grid Solar, Lithium Battery & Rainwater Prep',
  'Exterior Architectural Cladding (Spotted Gum Timber / Colorbond)',
  'BAL Bushfire-Rated Window & Mesh Package',
];

const OFFICE_UPGRADES = [
  'Commercial Black Aluminium Sliding Entry & Glass Frontage',
  '50mm / 75mm EPS Insulated Wall & Ceiling Lining',
  'AS/NZS 3000 240V Power, Data Conduits & Commercial LED Lighting',
  'Split-System Reverse-Cycle Air Conditioning',
  'Acoustic Internal Partition Walls (Private Offices / Boardroom)',
  'Staff Kitchenette & Lunchroom Cabinetry',
  'Compliant Accessible WC / Site Amenity Block',
  'Steel Roller Shutters & Heavy-Duty Lockboxes',
  'Marine 2-Pack Corporate Exterior Repaint (Colorbond)',
];

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
];
const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4MB

interface AttachedPlan {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
}

interface CustomPlanStudioProps {
  defaultMode?: PlanMode;
  sectionId?: string;
  variant?: StudioVariant;
}

export default function CustomPlanStudio({
  defaultMode = 'home',
  sectionId = 'custom-plan-studio',
  variant = 'embedded',
}: CustomPlanStudioProps) {
  const isStudioPage = variant === 'studio';
  const [mode, setMode] = useState<PlanMode>(defaultMode);
  const initialPreset = defaultMode === 'home' ? HOME_PRESETS[3] : OFFICE_PRESETS[1];

  const [activePresetId, setActivePresetId] = useState<string>(initialPreset.id);
  const [lengthM, setLengthM] = useState<string>(initialPreset.lengthM);
  const [widthM, setWidthM] = useState<string>(initialPreset.widthM);
  const [heightType, setHeightType] = useState<'2.59' | '2.90' | 'custom'>(initialPreset.heightM);
  const [customHeightM, setCustomHeightM] = useState<string>('3.10');
  const [modules, setModules] = useState<number>(initialPreset.modules);
  const [layout, setLayout] = useState<string>(initialPreset.layout);

  const initialDiagram = buildLayoutPresetModules({
    layout: initialPreset.layout,
    modules: initialPreset.modules,
    lengthM: parseFloat(initialPreset.lengthM),
    widthM: parseFloat(initialPreset.widthM),
    mode: defaultMode,
  });
  const [planModules, setPlanModules] = useState<PlanModule[]>(initialDiagram.modules);
  const [deckPlacement, setDeckPlacement] = useState<DeckPlacement>(initialDiagram.recommendedDeck);
  const [selectedModuleId, setSelectedModuleId] = useState<string>(
    initialDiagram.modules[0]?.id || 'M1'
  );
  const [selectedWall, setSelectedWall] = useState<WallSide>('south');
  const [finishId, setFinishId] = useState<string>(EXTERIOR_FINISH_PRESETS[0].id);
  const [viewportMode, setViewportMode] = useState<ViewportMode>(
    isStudioPage ? 'split' : '3d'
  );
  const [showAdvancedSpecs, setShowAdvancedSpecs] = useState<boolean>(!isStudioPage);

  const [shellCondition, setShellCondition] = useState<'Brand New (Single Trip)' | 'Used (Cargo Worthy)'>(
    'Brand New (Single Trip)'
  );

  // Home room breakdown
  const [bedrooms, setBedrooms] = useState<number>(2);
  const [bathrooms, setBathrooms] = useState<number>(1);
  const [kitchenType, setKitchenType] = useState<string>('Full Galley Kitchen');
  const [deckOption, setDeckOption] = useState<string>('2.4m Covered Timber Deck');

  // Office room breakdown
  const [privateOffices, setPrivateOffices] = useState<number>(2);
  const [workstations, setWorkstations] = useState<number>(6);
  const [boardroom, setBoardroom] = useState<string>('6-Seat Meeting Room');
  const [amenityBlock, setAmenityBlock] = useState<string>('Kitchenette + Single WC');

  // Upgrades
  const [selectedUpgrades, setSelectedUpgrades] = useState<string[]>(
    defaultMode === 'home'
      ? [HOME_UPGRADES[0], HOME_UPGRADES[1], HOME_UPGRADES[2], HOME_UPGRADES[3]]
      : [OFFICE_UPGRADES[0], OFFICE_UPGRADES[1], OFFICE_UPGRADES[2], OFFICE_UPGRADES[3]]
  );

  // Plan file upload & link
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [attachedPlan, setAttachedPlan] = useState<AttachedPlan | null>(null);
  const [planLink, setPlanLink] = useState<string>('');
  const [fileError, setFileError] = useState<string>('');

  // Finish, site & contact
  const [exteriorFinish, setExteriorFinish] = useState<string>(EXTERIOR_FINISH_PRESETS[0].label);
  const [postcode, setPostcode] = useState<string>('4121');
  const [state, setState] = useState<string>('QLD');
  const [budgetRange, setBudgetRange] = useState<string>('$45,000 – $85,000 AUD');
  const [timeline, setTimeline] = useState<string>('Within 1–3 Months');
  const [architecturalNotes, setArchitecturalNotes] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [company, setCompany] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const presets = mode === 'home' ? HOME_PRESETS : OFFICE_PRESETS;
  const upgradePool = mode === 'home' ? HOME_UPGRADES : OFFICE_UPGRADES;

  const numericLength = Math.max(2, Math.min(40, parseFloat(lengthM) || 0));
  const numericWidth = Math.max(2, Math.min(25, parseFloat(widthM) || 0));
  const effectiveHeight =
    heightType === 'custom'
      ? Math.max(2.2, Math.min(6, parseFloat(customHeightM) || 2.9))
      : parseFloat(heightType);
  const floorAreaSqm = Math.round(numericLength * numericWidth * 10) / 10;

  const detectedZone = useMemo(
    () => detectZoneFromPostcode(postcode, state) || SHIPPING_ZONES[0],
    [postcode, state]
  );

  const interactivePlanArea = useMemo(
    () =>
      Math.round(
        planModules.reduce((sum, m) => sum + m.lengthM * m.widthM, 0) * 10
      ) / 10,
    [planModules]
  );

  const syncDiagramToConfig = (next: {
    layout: string;
    modules: number;
    lengthM: number;
    widthM: number;
    mode: PlanMode;
  }) => {
    const built = buildLayoutPresetModules(next);
    setPlanModules(built.modules);
    setDeckPlacement(built.recommendedDeck);
    setSelectedModuleId(built.modules[0]?.id || 'M1');
  };

  const handleSelectModuleWall = (modId: string, wall?: WallSide) => {
    setSelectedModuleId(modId);
    if (wall) setSelectedWall(wall);
  };

  const handleSelectFinish = (presetId: string) => {
    const found = EXTERIOR_FINISH_PRESETS.find((f) => f.id === presetId);
    if (!found) return;
    setFinishId(found.id);
    setExteriorFinish(found.label);
  };

  const handleModeSwitch = (nextMode: PlanMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    const nextPreset = nextMode === 'home' ? HOME_PRESETS[3] : OFFICE_PRESETS[1];
    setActivePresetId(nextPreset.id);
    setLengthM(nextPreset.lengthM);
    setWidthM(nextPreset.widthM);
    setHeightType(nextPreset.heightM);
    setModules(nextPreset.modules);
    setLayout(nextPreset.layout);
    setSelectedUpgrades(
      nextMode === 'home'
        ? [HOME_UPGRADES[0], HOME_UPGRADES[1], HOME_UPGRADES[2], HOME_UPGRADES[3]]
        : [OFFICE_UPGRADES[0], OFFICE_UPGRADES[1], OFFICE_UPGRADES[2], OFFICE_UPGRADES[3]]
    );
    syncDiagramToConfig({
      layout: nextPreset.layout,
      modules: nextPreset.modules,
      lengthM: parseFloat(nextPreset.lengthM),
      widthM: parseFloat(nextPreset.widthM),
      mode: nextMode,
    });
  };

  const applyPreset = (preset: FootprintPreset) => {
    setActivePresetId(preset.id);
    setLengthM(preset.lengthM);
    setWidthM(preset.widthM);
    setHeightType(preset.heightM);
    setModules(preset.modules);
    setLayout(preset.layout);
    syncDiagramToConfig({
      layout: preset.layout,
      modules: preset.modules,
      lengthM: parseFloat(preset.lengthM),
      widthM: parseFloat(preset.widthM),
      mode,
    });
  };

  const handleLayoutChange = (nextLayout: string) => {
    let nextModules = modules;
    let nextWidth = numericWidth;

    if (nextLayout === 'Single Linear Module') {
      nextModules = 1;
      nextWidth = 2.44;
    } else if (nextLayout === 'Side-by-Side Joined') {
      nextModules = Math.max(2, modules);
      nextWidth = Math.round(nextModules * 2.44 * 100) / 100;
    } else if (nextLayout === 'L-Shape Courtyard') {
      nextModules = Math.max(2, modules);
      nextWidth = Math.max(6.06, numericWidth);
    } else if (nextLayout === 'Expandable Triple-Wing') {
      nextModules = 1;
      nextWidth = 6.3;
    } else if (nextLayout === 'Two-Storey Stacked') {
      nextModules = Math.max(2, modules);
    } else if (nextLayout === 'Multi-Module Linked') {
      nextModules = Math.max(3, modules);
      nextWidth = Math.max(7.32, numericWidth);
    }

    setLayout(nextLayout);
    setModules(nextModules);
    setWidthM(nextWidth.toFixed(2));
    syncDiagramToConfig({
      layout: nextLayout,
      modules: nextModules,
      lengthM: numericLength,
      widthM: nextWidth,
      mode,
    });
  };

  const handleModulesChange = (nextCount: number) => {
    const clamped = Math.max(1, Math.min(6, nextCount));
    setModules(clamped);
    syncDiagramToConfig({
      layout,
      modules: clamped,
      lengthM: numericLength,
      widthM: numericWidth,
      mode,
    });
  };

  const handlePlanModulesEdit = (next: PlanModule[]) => {
    setPlanModules(next);
    if (layout !== 'Expandable Triple-Wing') {
      setModules(next.length);
    }
  };

  const handleResetDiagram = () => {
    syncDiagramToConfig({
      layout,
      modules,
      lengthM: numericLength,
      widthM: numericWidth,
      mode,
    });
  };

  const toggleUpgrade = (item: string) => {
    setSelectedUpgrades((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setFileError('Please upload a PDF, PNG, JPG, or WebP floor plan or sketch.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError('File exceeds 4 MB limit. Please compress or paste a cloud link below.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachedPlan({
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          dataUrl: reader.result,
        });
      }
    };
    reader.onerror = () => {
      setFileError('Could not read the selected file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !email.trim()) {
      setErrorMsg('Please enter your name and email address so we can send your engineered quote.');
      return;
    }

    setSubmitting(true);
    try {
      const spaceSchedule =
        mode === 'home'
          ? [
              `Project Category: Custom Shipping Container Home / Residence`,
              `Bedrooms: ${bedrooms} · Bathrooms/Ensuites: ${bathrooms}`,
              `Kitchen Specification: ${kitchenType}`,
              `Verandah / Decking: ${deckOption}`,
            ]
          : [
              `Project Category: Custom Container Site Office / Commercial Studio`,
              `Private Offices: ${privateOffices} · Open Workstations: ${workstations}`,
              `Meeting / Boardroom: ${boardroom}`,
              `Amenities: ${amenityBlock}`,
            ];

      const structuredBrief = [
        `ARCHITECTURAL PLAN & DIMENSIONS SPECIFICATION`,
        ...spaceSchedule,
        ``,
        `DIMENSIONS & STRUCTURE`,
        `External Footprint: ${numericLength.toFixed(2)}m (L) × ${numericWidth.toFixed(2)}m (W) × ${effectiveHeight.toFixed(2)}m (H)`,
        `Calculated Floor Area: ~${interactivePlanArea || floorAreaSqm} m²`,
        `Container Modules: ${modules} unit(s) · Layout: ${layout}`,
        `Base Shell Condition: ${shellCondition}`,
        `Exterior Finish / Colorbond: ${exteriorFinish}`,
        ``,
        `INTERACTIVE 2D/3D FLOOR PLAN GEOMETRY & WALL OPENINGS`,
        serializeInteractivePlan(planModules, layout, deckPlacement, exteriorFinish),
        ``,
        `SELECTED ARCHITECTURAL UPGRADES`,
        selectedUpgrades.length > 0
          ? selectedUpgrades.map((u) => `- ${u}`).join('\n')
          : '- Standard shell only',
        ``,
        `SITE & DELIVERY LOGISTICS`,
        `Delivery Location: ${state} ${postcode || 'TBC'} (${detectedZone.name})`,
        `Indicative Budget: ${budgetRange} · Target Timeline: ${timeline}`,
        attachedPlan
          ? `Attached Floor Plan File: ${attachedPlan.fileName} (${Math.round(attachedPlan.sizeBytes / 1024)} KB)`
          : '',
        planLink.trim() ? `External CAD / Plan Link: ${planLink.trim()}` : '',
        ``,
        `CLIENT ARCHITECTURAL NOTES & ROOM DIMENSIONS`,
        architecturalNotes.trim() || 'No additional notes provided.',
      ]
        .filter(Boolean)
        .join('\n');

      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formName: 'contact',
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          company: company.trim(),
          subject: `Custom ${mode === 'home' ? 'Container Home' : 'Container Office'} 3D Plan (${layout} · ${interactivePlanArea || floorAreaSqm}m²)`,
          message: structuredBrief,
          planAttachment: attachedPlan || undefined,
          planLink: planLink.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || 'Unable to submit your custom plan right now.');
        return;
      }

      setSubmittedRef(data.enquiryId);
    } catch {
      setErrorMsg('Network error submitting your custom architectural brief. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <section
        id={sectionId}
        className="bg-white border border-[#E4E0D6] p-8 sm:p-14 text-center space-y-5"
      >
        <CheckCircle2 className="w-11 h-11 text-[#2E593F] mx-auto" />
        <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
          Custom Architectural Brief Logged · #{submittedRef}
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141C18]">
          Your Custom {mode === 'home' ? 'Container Home' : 'Container Office'} Plan Is With Our
          Brisbane Team
        </h2>
        <p className="text-sm sm:text-base text-[#4A544F] max-w-2xl mx-auto leading-relaxed">
          We have recorded your <strong className="font-mono">{layout} ({interactivePlanArea || floorAreaSqm} m²)</strong>{' '}
          3D layout, wall openings, and {shellCondition.toLowerCase()} specification
          {attachedPlan ? ` along with your attached plan (${attachedPlan.fileName})` : ''} under
          reference <strong className="font-mono">#{submittedRef}</strong>. Our Brisbane QLD 4121
          drafting and fabrication specialists will email an itemised GST-inclusive build and
          delivery proposal for {state} {postcode}.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef(null);
            setArchitecturalNotes('');
            setAttachedPlan(null);
            setPlanLink('');
          }}
          className="inline-flex items-center gap-2 border border-[#141C18] text-[#141C18] hover:bg-[#141C18] hover:text-white text-xs font-semibold uppercase tracking-[0.15em] px-7 py-3.5 transition-colors cursor-pointer"
        >
          Specify Another Custom Plan
        </button>
      </section>
    );
  }

  return (
    <section id={sectionId} className="bg-white border border-[#E4E0D6]">
      {/* Top Studio Header Bar */}
      <div className="border-b border-[#E4E0D6] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A67C52]">
            <Compass className="w-3.5 h-3.5" />
            <span>Brisbane QLD 4121 · 2D &amp; 3D Architectural Specification Studio</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141C18] leading-tight">
            {isStudioPage
              ? 'Design Your Custom Container Plan in Live 2D & 3D'
              : 'Submit Your Own Plans & Custom Dimensions'}
          </h2>
          <p className="text-sm text-[#4A544F] leading-relaxed">
            Configure your exact layout, drag modules into position, choose windows, sliding glass
            or doors on any wall (North, South, East or West), preview in real-time 3D, or upload
            your own CAD sketch for a GST-inclusive Australian quote.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start lg:self-end">
          {!isStudioPage && (
            <Link
              href="/custom-plans/"
              className="inline-flex items-center gap-1.5 border border-[#A67C52] text-[#A67C52] hover:bg-[#A67C52] hover:text-white px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
            >
              <span>Full 3D Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}

          {/* Clean Segmented Mode Switcher */}
          <div className="inline-grid grid-cols-2 border border-[#141C18] bg-[#FAF9F5] shrink-0">
            <button
              type="button"
              onClick={() => handleModeSwitch('home')}
              className={`px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
                mode === 'home'
                  ? 'bg-[#141C18] text-white'
                  : 'text-[#4A544F] hover:text-[#141C18]'
              }`}
            >
              Container Home
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('office')}
              className={`px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
                mode === 'office'
                  ? 'bg-[#141C18] text-white'
                  : 'text-[#4A544F] hover:text-[#141C18]'
              }`}
            >
              Site Office / Studio
            </button>
          </div>
        </div>
      </div>

      {/* FULL-WIDTH EASY 2D + 3D STUDIO (Dedicated /custom-plans/ Mode) */}
      {isStudioPage && (
        <div className="bg-[#141C18] text-[#F7F6F2] p-4 sm:p-7 lg:p-9 border-b border-[#E4E0D6] space-y-5">
          {/* Clean, Uncluttered Single Top Bar: Live Summary + View Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm">
              <span className="font-mono font-semibold text-[#C89D6C] tabular-nums">
                {interactivePlanArea || floorAreaSqm} m²
              </span>
              <span className="text-white/25">·</span>
              <span className="text-white font-medium">{layout}</span>
              <span className="text-white/25">·</span>
              <span className="text-[#A9A599]">{exteriorFinish}</span>
            </div>

            {/* Clean Mobile-Friendly View Switcher */}
            <div className="inline-grid grid-cols-2 lg:flex border border-white/20 bg-[#0F1613] w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setViewportMode('3d')}
                className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  viewportMode === '3d' || viewportMode === 'split'
                    ? 'bg-[#C89D6C] text-[#141C18] lg:bg-transparent lg:text-[#D3CFC3] lg:hover:text-white'
                    : 'text-[#D3CFC3] hover:text-white'
                } ${viewportMode === '3d' ? 'lg:!bg-[#C89D6C] lg:!text-[#141C18]' : ''}`}
              >
                <Box className="w-4 h-4" />
                <span>3D View</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('2d')}
                className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  viewportMode === '2d'
                    ? 'bg-[#C89D6C] text-[#141C18]'
                    : 'text-[#D3CFC3] hover:text-white'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                <span>2D Floor Plan</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('split')}
                className={`hidden lg:inline-flex min-h-[42px] items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  viewportMode === 'split'
                    ? 'bg-[#C89D6C] text-[#141C18]'
                    : 'text-[#D3CFC3] hover:text-white'
                }`}
              >
                <Columns2 className="w-4 h-4" />
                <span>Side-by-Side</span>
              </button>
            </div>
          </div>

          {/* Live 3D / 2D Stage — Never Double-Stacks Two Canvases on Mobile! */}
          <div
            className={`grid grid-cols-1 ${
              viewportMode === 'split' ? 'lg:grid-cols-12' : ''
            } gap-5 items-start`}
          >
            {(viewportMode === 'split' || viewportMode === '3d') && (
              <div className={viewportMode === 'split' ? 'lg:col-span-7' : 'w-full'}>
                <Architectural3DViewer
                  planModules={planModules}
                  effectiveHeight={effectiveHeight}
                  deckPlacement={deckPlacement}
                  finishId={finishId}
                  selectedModuleId={selectedModuleId}
                  selectedWall={selectedWall}
                  onSelectModuleWall={handleSelectModuleWall}
                  heightClass={
                    viewportMode === '3d'
                      ? 'h-[340px] sm:h-[460px] lg:h-[520px]'
                      : 'h-[320px] sm:h-[400px] lg:h-[440px]'
                  }
                />
              </div>
            )}

            {(viewportMode === 'split' || viewportMode === '2d') && (
              <div
                className={
                  viewportMode === 'split'
                    ? 'hidden lg:block lg:col-span-5'
                    : 'w-full max-w-3xl mx-auto'
                }
              >
                <InteractiveFloorPlan
                  mode={mode}
                  layout={layout}
                  effectiveHeight={effectiveHeight}
                  planModules={planModules}
                  deckPlacement={deckPlacement}
                  selectedModuleId={selectedModuleId}
                  selectedWall={selectedWall}
                  onSelectModuleWall={handleSelectModuleWall}
                  onChangeModules={handlePlanModulesEdit}
                  onChangeDeck={setDeckPlacement}
                  onResetLayout={handleResetDiagram}
                  showInspector={false}
                />
              </div>
            )}
          </div>

          {/* Easy 3-Tab Guided Customizer (1. Shape & Colour · 2. Doors & Windows · 3. Move & Rooms) */}
          <ModuleWallInspector
            mode={mode}
            layout={layout}
            planModules={planModules}
            deckPlacement={deckPlacement}
            selectedModuleId={selectedModuleId}
            selectedWall={selectedWall}
            onSelectModuleWall={handleSelectModuleWall}
            onChangeModules={handlePlanModulesEdit}
            onChangeDeck={setDeckPlacement}
            finishId={finishId}
            onSelectFinish={handleSelectFinish}
            onSelectLayout={handleLayoutChange}
            onResetLayout={handleResetDiagram}
          />
        </div>
      )}

      {/* Main 2-Column Quote & Specification Form + Summary / Embedded Visual Panel */}
      <form id="quote-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left 7 Columns: Structured Client Specification Inputs */}
        <div className="lg:col-span-7 p-5 sm:p-10 space-y-8 border-b lg:border-b-0 lg:border-r border-[#E4E0D6]">
          {/* Clean Collapsible Wrapper for Detailed Dimensions, Rooms & Upgrades on Dedicated Studio Page */}
          {isStudioPage && (
            <button
              type="button"
              onClick={() => setShowAdvancedSpecs((prev) => !prev)}
              className="w-full border border-[#D8D3C6] bg-[#FAF9F5] hover:border-[#141C18] px-5 py-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
            >
              <div>
                <div className="text-sm font-semibold text-[#141C18]">
                  Optional: Fine-Tune Exact Metres, Room Counts &amp; Upgrades
                </div>
                <div className="text-xs text-[#5E6762] mt-0.5">
                  Already happy with your 3D design above? Skip straight to upload or request your
                  quote below.
                </div>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-[#A67C52] shrink-0 transition-transform ${
                  showAdvancedSpecs ? 'rotate-180' : ''
                }`}
              />
            </button>
          )}

          {showAdvancedSpecs && (
            <div className="space-y-10">
          {/* 01. Footprint & Exact Dimensions */}
          <div className="space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#EFECE4] pb-2.5">
              <h3 className="font-display text-2xl font-semibold text-[#141C18]">
                01. Dimensions &amp; Module Footprint
              </h3>
              <span className="text-xs font-mono text-[#787F7A]">Metric (m)</span>
            </div>

            {/* Quick Starting Presets */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762]">
                Start From Standard Footprint or Enter Custom Metres
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {presets.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`px-3 py-2.5 text-left text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#141C18] bg-[#141C18] text-white'
                          : 'border-[#E4E0D6] bg-[#FAF9F5] text-[#141C18] hover:border-[#141C18]/50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Exact Length / Width / Height Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Total Length (m) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="2"
                  max="40"
                  required
                  value={lengthM}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLengthM(val);
                    setActivePresetId(mode === 'home' ? 'custom-home' : 'custom-office');
                    const parsed = parseFloat(val);
                    if (!Number.isNaN(parsed) && parsed >= 2 && parsed <= 40) {
                      syncDiagramToConfig({
                        layout,
                        modules,
                        lengthM: parsed,
                        widthM: numericWidth,
                        mode,
                      });
                    }
                  }}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#141C18]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Total Width (m) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="2"
                  max="25"
                  required
                  value={widthM}
                  onChange={(e) => {
                    const val = e.target.value;
                    setWidthM(val);
                    setActivePresetId(mode === 'home' ? 'custom-home' : 'custom-office');
                    const parsed = parseFloat(val);
                    if (!Number.isNaN(parsed) && parsed >= 2 && parsed <= 25) {
                      syncDiagramToConfig({
                        layout,
                        modules,
                        lengthM: numericLength,
                        widthM: parsed,
                        mode,
                      });
                    }
                  }}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#141C18]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  External Height
                </label>
                <select
                  value={heightType}
                  onChange={(e) => setHeightType(e.target.value as '2.59' | '2.90' | 'custom')}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                >
                  <option value="2.90">2.90m High Cube (Recommended)</option>
                  <option value="2.59">2.59m Standard Height</option>
                  <option value="custom">Custom Height (m)</option>
                </select>
              </div>
            </div>

            {heightType === 'custom' && (
              <div className="max-w-xs">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Specify Custom External Height (m)
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="2.2"
                  max="6.0"
                  value={customHeightM}
                  onChange={(e) => setCustomHeightM(e.target.value)}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-[#141C18]"
                />
              </div>
            )}

            {/* Module Count, Layout Configuration & Shell Condition */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Layout Configuration
                </label>
                <select
                  value={layout}
                  onChange={(e) => handleLayoutChange(e.target.value)}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                >
                  {LAYOUT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Container Modules Joined
                </label>
                <div className="flex items-center border border-[#D8D3C6] bg-[#FAF9F5] h-[42px]">
                  <button
                    type="button"
                    onClick={() => handleModulesChange(modules - 1)}
                    className="px-3.5 h-full hover:bg-[#EFECE4] cursor-pointer"
                    aria-label="Decrease modules"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="flex-1 text-center font-mono text-sm font-semibold tabular-nums">
                    {modules} Module{modules === 1 ? '' : 's'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleModulesChange(modules + 1)}
                    className="px-3.5 h-full hover:bg-[#EFECE4] cursor-pointer"
                    aria-label="Increase modules"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Universal Base Shell Condition */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762]">
                Base Container Shell Condition
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(['Brand New (Single Trip)', 'Used (Cargo Worthy)'] as const).map((cond) => {
                  const active = shellCondition === cond;
                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => setShellCondition(cond)}
                      className={`px-4 py-3 text-left border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#141C18] bg-[#141C18] text-white'
                          : 'border-[#E4E0D6] bg-[#FAF9F5] text-[#141C18] hover:border-[#141C18]/50'
                      }`}
                    >
                      <div className="text-xs font-semibold uppercase tracking-[0.12em]">{cond}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-[#C9C5B9]' : 'text-[#5E6762]'
                        }`}
                      >
                        {cond.startsWith('Brand New')
                          ? 'Pristine architectural shell for residences & executive offices'
                          : 'Inspected wind & watertight steel shell for value-engineered builds'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 02. Room Schedule / Spatial Program */}
          <div className="space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#EFECE4] pb-2.5">
              <h3 className="font-display text-2xl font-semibold text-[#141C18]">
                02. {mode === 'home' ? 'Interior Rooms & Decking' : 'Workspace & Amenity Schedule'}
              </h3>
              <span className="text-xs text-[#787F7A]">
                {mode === 'home' ? 'Residential Program' : 'Commercial Program'}
              </span>
            </div>

            {mode === 'home' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Bedrooms
                  </label>
                  <div className="flex items-center border border-[#D8D3C6] bg-[#FAF9F5] h-[42px]">
                    <button
                      type="button"
                      onClick={() => setBedrooms((b) => Math.max(0, b - 1))}
                      className="px-3.5 h-full hover:bg-[#EFECE4] cursor-pointer"
                      aria-label="Decrease bedrooms"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="flex-1 text-center font-mono text-sm font-semibold tabular-nums">
                      {bedrooms === 0 ? 'Studio (Open)' : `${bedrooms} Bedroom${bedrooms > 1 ? 's' : ''}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBedrooms((b) => Math.min(5, b + 1))}
                      className="px-3.5 h-full hover:bg-[#EFECE4] cursor-pointer"
                      aria-label="Increase bedrooms"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Bathrooms / Ensuites
                  </label>
                  <div className="flex items-center border border-[#D8D3C6] bg-[#FAF9F5] h-[42px]">
                    <button
                      type="button"
                      onClick={() => setBathrooms((b) => Math.max(0, b - 1))}
                      className="px-3.5 h-full hover:bg-[#EFECE4] cursor-pointer"
                      aria-label="Decrease bathrooms"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="flex-1 text-center font-mono text-sm font-semibold tabular-nums">
                      {bathrooms} Bathroom{bathrooms === 1 ? '' : 's'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBathrooms((b) => Math.min(3, b + 1))}
                      className="px-3.5 h-full hover:bg-[#EFECE4] cursor-pointer"
                      aria-label="Increase bathrooms"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Kitchen Layout
                  </label>
                  <select
                    value={kitchenType}
                    onChange={(e) => setKitchenType(e.target.value)}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                  >
                    <option value="Compact Kitchenette">Compact Kitchenette</option>
                    <option value="Full Galley Kitchen">Full Galley Kitchen</option>
                    <option value="Entertainer Island Kitchen">Entertainer Island Kitchen</option>
                    <option value="None / Shell Only">None / Plumbing Rough-In Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Verandah / Decking Addition
                  </label>
                  <select
                    value={deckOption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDeckOption(val);
                      if (val === 'None') setDeckPlacement('none');
                      else if (val.includes('Courtyard')) setDeckPlacement('courtyard');
                      else setDeckPlacement('south');
                    }}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                  >
                    <option value="None">No External Deck</option>
                    <option value="1.8m Fold-Down Steel Verandah">1.8m Fold-Down Steel Verandah</option>
                    <option value="2.4m Covered Timber Deck">2.4m Covered Timber Deck</option>
                    <option value="3.0m Wrap-Around Courtyard Deck">3.0m Wrap-Around Courtyard Deck</option>
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Partitioned Private Offices
                  </label>
                  <div className="flex items-center border border-[#D8D3C6] bg-[#FAF9F5] h-[42px]">
                    <button
                      type="button"
                      onClick={() => setPrivateOffices((o) => Math.max(0, o - 1))}
                      className="px-3.5 h-full hover:bg-[#EFECE4] cursor-pointer"
                      aria-label="Decrease private offices"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="flex-1 text-center font-mono text-sm font-semibold tabular-nums">
                      {privateOffices === 0 ? 'Open Plan Only' : `${privateOffices} Office${privateOffices > 1 ? 's' : ''}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPrivateOffices((o) => Math.min(8, o + 1))}
                      className="px-3.5 h-full hover:bg-[#EFECE4] cursor-pointer"
                      aria-label="Increase private offices"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Staff Workstations / Desks
                  </label>
                  <div className="flex items-center border border-[#D8D3C6] bg-[#FAF9F5] h-[42px]">
                    <button
                      type="button"
                      onClick={() => setWorkstations((w) => Math.max(1, w - 1))}
                      className="px-3.5 h-full hover:bg-[#EFECE4] cursor-pointer"
                      aria-label="Decrease workstations"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="flex-1 text-center font-mono text-sm font-semibold tabular-nums">
                      {workstations} Desk{workstations === 1 ? '' : 's'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setWorkstations((w) => Math.min(30, w + 1))}
                      className="px-3.5 h-full hover:bg-[#EFECE4] cursor-pointer"
                      aria-label="Increase workstations"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Meeting / Boardroom Space
                  </label>
                  <select
                    value={boardroom}
                    onChange={(e) => setBoardroom(e.target.value)}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                  >
                    <option value="None">No Dedicated Boardroom</option>
                    <option value="6-Seat Meeting Room">6-Seat Meeting Room</option>
                    <option value="10+ Seat Executive Boardroom">10+ Seat Executive Boardroom</option>
                    <option value="Client Reception & Showroom">Client Reception &amp; Showroom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                    Amenities &amp; Lunchroom
                  </label>
                  <select
                    value={amenityBlock}
                    onChange={(e) => setAmenityBlock(e.target.value)}
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                  >
                    <option value="None">Workspace Only</option>
                    <option value="Staff Kitchenette Only">Staff Kitchenette Only</option>
                    <option value="Kitchenette + Single WC">Kitchenette + Single WC</option>
                    <option value="Full Lunchroom + Accessible WC & Shower">
                      Full Lunchroom + Accessible WC &amp; Shower
                    </option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* 03. Architectural Specifications & Upgrades */}
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#EFECE4] pb-2.5">
              <h3 className="font-display text-2xl font-semibold text-[#141C18]">
                03. Envelope, Glazing &amp; Trade Services
              </h3>
              <span className="text-xs font-mono text-[#A67C52]">
                {selectedUpgrades.length} Selected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {upgradePool.map((item) => {
                const active = selectedUpgrades.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleUpgrade(item)}
                    className={`text-left px-3.5 py-2.5 text-xs sm:text-[13px] border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#A67C52] bg-[#FAF8F3] text-[#141C18] font-medium'
                        : 'border-[#E4E0D6] bg-white text-[#4A544F] hover:border-[#141C18]/40'
                    }`}
                  >
                    <span className="leading-snug">{item}</span>
                    <span
                      className={`w-4 h-4 shrink-0 border flex items-center justify-center text-[10px] ${
                        active
                          ? 'border-[#A67C52] bg-[#A67C52] text-white'
                          : 'border-[#C8C3B6]'
                      }`}
                    >
                      {active ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
            </div>
          )}

          {/* Floor Plan Upload & Custom Specification Notes */}
          <div className="space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#EFECE4] pb-2.5">
              <h3 className="font-display text-2xl font-semibold text-[#141C18]">
                {isStudioPage ? 'Upload a Sketch or Add Notes (Optional)' : '04. Upload Floor Plan & Custom Notes'}
              </h3>
              <span className="text-xs text-[#787F7A]">PDF, PNG, JPG · Max 4MB</span>
            </div>

            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />

              {attachedPlan ? (
                <div className="border border-[#141C18] bg-[#FAF9F5] p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-5 h-5 text-[#A67C52] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#141C18] truncate">
                        {attachedPlan.fileName}
                      </div>
                      <div className="text-xs font-mono text-[#5E6762]">
                        {Math.max(1, Math.round(attachedPlan.sizeBytes / 1024))} KB · Ready to attach
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachedPlan(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="p-1.5 text-[#5E6762] hover:text-red-700 cursor-pointer"
                    aria-label="Remove attached plan"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border border-dashed border-[#B8B2A4] hover:border-[#141C18] bg-[#FAF9F5] p-6 text-center transition-colors cursor-pointer space-y-1.5"
                >
                  <Upload className="w-5 h-5 text-[#A67C52] mx-auto" />
                  <div className="text-sm font-medium text-[#141C18]">
                    Upload Your Floor Plan, Hand Sketch or Architectural PDF
                  </div>
                  <div className="text-xs text-[#6B736E]">
                    Click to select a PDF, PNG, JPG, or WebP drawing (up to 4 MB)
                  </div>
                </button>
              )}

              {fileError && <div className="text-xs text-red-700 font-medium">{fileError}</div>}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Or Paste Cloud CAD / Floor Plan Link (Optional)
                </label>
                <div className="relative">
                  <Link2 className="w-4 h-4 text-[#787F7A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={planLink}
                    onChange={(e) => setPlanLink(e.target.value)}
                    placeholder="https://drive.google.com/... or Dropbox / OneDrive link"
                    className="w-full border border-[#D8D3C6] bg-[#FAF9F5] pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Exterior Paint / Cladding Finish
                </label>
                <input
                  type="text"
                  value={exteriorFinish}
                  onChange={(e) => setExteriorFinish(e.target.value)}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Target Budget Range (AUD Inc. GST)
                </label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                >
                  <option value="$20,000 – $45,000 AUD">$20,000 – $45,000 AUD</option>
                  <option value="$45,000 – $85,000 AUD">$45,000 – $85,000 AUD</option>
                  <option value="$85,000 – $140,000 AUD">$85,000 – $140,000 AUD</option>
                  <option value="$140,000+ AUD (Multi-Module)">$140,000+ AUD (Multi-Module)</option>
                  <option value="Please Advise Best Option">Please Advise Best Option</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                Detailed Room Dimensions, Window Positions &amp; Site Notes
              </label>
              <textarea
                rows={4}
                value={architecturalNotes}
                onChange={(e) => setArchitecturalNotes(e.target.value)}
                placeholder={
                  mode === 'home'
                    ? 'Specify room dimensions (e.g. 3.2m master bedroom, 2.4m bathroom, 3.6m bi-fold doors facing north), council / BAL bushfire rating, sloped block piers, or off-grid goals...'
                    : 'Specify reception counter width, acoustic partition locations, mine-site / cyclone wind rating, data outlets, or delivery access restrictions...'
                }
                className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-3 text-sm focus:outline-none focus:border-[#141C18]"
              />
            </div>
          </div>

          {/* 05. Site Delivery & Contact Details */}
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#EFECE4] pb-2.5">
              <h3 className="font-display text-2xl font-semibold text-[#141C18]">
                05. Site Location &amp; Contact Details
              </h3>
              <span className="text-xs text-[#787F7A]">Dispatched from Brisbane QLD 4121</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Site Postcode *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-[#141C18]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  State
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                >
                  <option value="QLD">QLD</option>
                  <option value="NSW">NSW</option>
                  <option value="ACT">ACT</option>
                  <option value="VIC">VIC</option>
                  <option value="SA">SA</option>
                  <option value="WA">WA</option>
                  <option value="NT">NT</option>
                  <option value="TAS">TAS</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Target Timeline
                </label>
                <select
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                >
                  <option value="Immediate / As Soon As Possible">Immediate / ASAP</option>
                  <option value="Within 1–3 Months">Within 1–3 Months</option>
                  <option value="Within 3–6 Months">Within 3–6 Months</option>
                  <option value="Planning & Council Feasibility">Planning / Feasibility</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Lachlan Murray"
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com.au"
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="04XX XXX XXX"
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E6762] mb-1.5">
                  Company / Project Name (Optional)
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={mode === 'home' ? 'e.g. Byron Hinterland Studio' : 'e.g. Coastal Civil Pty Ltd'}
                  className="w-full border border-[#D8D3C6] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#141C18]"
                />
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#141C18] hover:bg-[#A67C52] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.16em] px-8 py-4 transition-colors cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Submit Custom 2D/3D Plan &amp; Dimensions Brief</span>
          </button>
        </div>

        {/* Right 5 Columns: Sticky Interactive Blueprint/3D (Embedded) OR Engineering Schedule (Studio) */}
        <div className="lg:col-span-5 bg-[#141C18] text-[#F7F6F2] p-6 sm:p-10">
          <div className="lg:sticky lg:top-28 space-y-6">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C89D6C]">
                {isStudioPage ? 'Live Engineering Schedule' : 'Interactive 2D / 3D Studio'}
              </div>
              <h3 className="mt-1 font-display text-3xl font-semibold text-white">
                {mode === 'home' ? 'Custom Container Home' : 'Custom Site Office'}
              </h3>
              <p className="mt-1 text-xs text-[#A9A599]">
                {isStudioPage
                  ? 'Every module position, storey level, exterior finish, and wall opening configured above is automatically attached to your quote request.'
                  : 'Switch between live 3D architectural render and interactive 2D plan—or open the full-width 3D studio.'}
              </p>
            </div>

            {/* Embedded Compact 2D / 3D Switcher (on Category Pages) */}
            {!isStudioPage && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex border border-white/20 bg-[#0F1613]">
                    <button
                      type="button"
                      onClick={() => setViewportMode('3d')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer ${
                        viewportMode === '3d'
                          ? 'bg-[#C89D6C] text-[#141C18]'
                          : 'text-[#D3CFC3] hover:text-white'
                      }`}
                    >
                      <Box className="w-3.5 h-3.5" />
                      <span>3D View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewportMode('2d')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer ${
                        viewportMode !== '3d'
                          ? 'bg-[#C89D6C] text-[#141C18]'
                          : 'text-[#D3CFC3] hover:text-white'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>2D Plan</span>
                    </button>
                  </div>

                  {/* Mini Exterior Swatches */}
                  <div className="flex items-center gap-1.5">
                    {EXTERIOR_FINISH_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectFinish(preset.id)}
                        title={preset.label}
                        className={`w-5 h-5 border cursor-pointer transition-transform ${
                          finishId === preset.id
                            ? 'border-[#C89D6C] scale-110'
                            : 'border-white/25 hover:border-white/60'
                        }`}
                        style={{ backgroundColor: preset.hex }}
                        aria-label={`Select ${preset.label} exterior finish`}
                      />
                    ))}
                  </div>
                </div>

                {viewportMode === '3d' ? (
                  <div className="space-y-4">
                    <Architectural3DViewer
                      planModules={planModules}
                      effectiveHeight={effectiveHeight}
                      deckPlacement={deckPlacement}
                      finishId={finishId}
                      selectedModuleId={selectedModuleId}
                      selectedWall={selectedWall}
                      onSelectModuleWall={handleSelectModuleWall}
                      heightClass="h-[310px]"
                    />
                    <ModuleWallInspector
                      mode={mode}
                      layout={layout}
                      planModules={planModules}
                      deckPlacement={deckPlacement}
                      selectedModuleId={selectedModuleId}
                      selectedWall={selectedWall}
                      onSelectModuleWall={handleSelectModuleWall}
                      onChangeModules={handlePlanModulesEdit}
                      onChangeDeck={setDeckPlacement}
                      finishId={finishId}
                      onSelectFinish={handleSelectFinish}
                      onSelectLayout={handleLayoutChange}
                      onResetLayout={handleResetDiagram}
                      compact
                    />
                  </div>
                ) : (
                  <InteractiveFloorPlan
                    mode={mode}
                    layout={layout}
                    effectiveHeight={effectiveHeight}
                    planModules={planModules}
                    deckPlacement={deckPlacement}
                    selectedModuleId={selectedModuleId}
                    selectedWall={selectedWall}
                    onSelectModuleWall={handleSelectModuleWall}
                    onChangeModules={handlePlanModulesEdit}
                    onChangeDeck={setDeckPlacement}
                    onResetLayout={handleResetDiagram}
                    finishId={finishId}
                    onSelectFinish={handleSelectFinish}
                    onSelectLayout={handleLayoutChange}
                    showInspector
                  />
                )}
              </div>
            )}

            {/* Key Metric Spec Sheet */}
            <div className="space-y-2.5 text-sm border-t border-white/10 pt-5">
              <div className="flex justify-between gap-4">
                <span className="text-[#A9A599]">Footprint (L × W × H)</span>
                <span className="font-mono text-white tabular-nums">
                  {numericLength.toFixed(2)} × {numericWidth.toFixed(2)} × {effectiveHeight.toFixed(2)}m
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#A9A599]">Drawn Plan Area</span>
                <span className="font-mono text-[#D7B184] font-semibold tabular-nums">
                  {interactivePlanArea || floorAreaSqm} m²
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#A9A599]">Layout &amp; Modules</span>
                <span className="text-right text-white">
                  {modules}× · {layout}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#A9A599]">Exterior Finish</span>
                <span className="text-right text-white">{exteriorFinish}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#A9A599]">Shell Condition</span>
                <span className="text-right text-white">{shellCondition}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#A9A599]">
                  {mode === 'home' ? 'Rooms' : 'Capacity'}
                </span>
                <span className="text-right text-white font-mono">
                  {mode === 'home'
                    ? `${bedrooms === 0 ? 'Studio' : `${bedrooms} Bed`} · ${bathrooms} Bath`
                    : `${privateOffices} Office · ${workstations} Desks`}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#A9A599]">Floor Plan Attachment</span>
                <span className="text-right text-[#D7B184] truncate max-w-[180px]">
                  {attachedPlan ? attachedPlan.fileName : planLink.trim() ? 'Cloud Link Added' : '2D/3D Studio Spec'}
                </span>
              </div>
            </div>

            {/* Live Module & Wall Openings Breakdown on Studio Page */}
            {isStudioPage && (
              <div className="border-t border-white/10 pt-5 space-y-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C89D6C]">
                  Configured Modules &amp; Openings
                </div>
                <div className="space-y-2">
                  {planModules.map((m) => {
                    const activeOpenings = (Object.entries(m.openings) as [WallSide, { type: string; position: string }][])
                      .filter(([, s]) => s.type !== 'none')
                      .map(([side, s]) => `${side[0].toUpperCase()}: ${s.type.replace('-', ' ')}`);
                    return (
                      <div
                        key={m.id}
                        className="border border-white/10 bg-[#0F1613] px-3 py-2 text-xs space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[#C89D6C] font-semibold">
                            {m.id} · {m.label}
                          </span>
                          <span className="font-mono text-[11px] text-[#A9A599]">
                            {m.lengthM.toFixed(1)}×{m.widthM.toFixed(1)}m · L{m.level}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#D3CFC3]">
                          {activeOpenings.length > 0 ? activeOpenings.join(' · ') : 'Solid corrugated steel walls'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Live Brisbane Delivery Corridor Readout */}
            <div className="border-t border-white/10 pt-5 flex items-start gap-2.5 text-xs">
              <MapPin className="w-4 h-4 text-[#C89D6C] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-white">
                  Delivery Corridor: {detectedZone.regionLabel}
                </div>
                <div className="text-[#A9A599] mt-0.5 leading-relaxed">
                  {detectedZone.name} · Est. transit {detectedZone.transitDays}. Exact multi-module
                  crane &amp; transport costs are itemised Inc. 10% GST in your formal build
                  proposal.
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
