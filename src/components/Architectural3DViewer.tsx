'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Sun,
  Moon,
  RotateCw,
  ChevronDown,
  ChevronUp,
  Layers,
  DoorOpen,
  Compass,
} from 'lucide-react';
import {
  EXTERIOR_FINISH_PRESETS,
  PX_PER_M,
  getModulePixelSize,
  type DeckPlacement,
  type ExteriorFinishPreset,
  type PlanModule,
  type WallSide,
} from '@/lib/planTypes';

type CameraPreset = 'hero' | 'front' | 'aerial' | 'side';
type LightingMood = 'day' | 'dusk';

interface Architectural3DViewerProps {
  planModules: PlanModule[];
  effectiveHeight: number;
  deckPlacement: DeckPlacement;
  finishId: string;
  selectedModuleId: string;
  selectedWall: WallSide;
  onSelectModuleWall?: (moduleId: string, wall?: WallSide) => void;
  heightClass?: string;
}

// Reusable math scratch objects outside render loop (zero GC churn)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createCorrugatedBumpTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const ribs = 32;
    const ribW = canvas.width / ribs;
    for (let i = 0; i < ribs; i++) {
      const x = i * ribW;
      const grad = ctx.createLinearGradient(x, 0, x + ribW, 0);
      grad.addColorStop(0.0, '#626262');
      grad.addColorStop(0.18, '#dcdcdc');
      grad.addColorStop(0.5, '#f2f2f2');
      grad.addColorStop(0.75, '#727272');
      grad.addColorStop(1.0, '#5a5a5a');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, ribW + 1, canvas.height);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

function createTimberTexture(
  baseHex: string,
  grainHex: string,
  horizontal: boolean,
  maxAniso: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    const slats = 16;
    const step = 512 / slats;
    for (let i = 0; i < slats; i++) {
      const shade = i % 3 === 0 ? 'rgba(0,0,0,0.06)' : i % 2 === 0 ? 'rgba(255,235,205,0.05)' : 'rgba(0,0,0,0.02)';
      ctx.fillStyle = shade;
      if (horizontal) {
        ctx.fillRect(0, i * step, 512, step - 3);
        ctx.fillStyle = grainHex;
        ctx.fillRect(0, i * step + step - 3, 512, 3);
      } else {
        ctx.fillRect(i * step, 0, step - 3, 512);
        ctx.fillStyle = grainHex;
        ctx.fillRect(i * step + step - 3, 0, 3, 512);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAniso;
  return tex;
}

function createGroundGridTexture(isDusk: boolean, maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isDusk ? '#121815' : '#E7E3D8';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = isDusk ? 'rgba(200,157,108,0.12)' : 'rgba(20,28,24,0.07)';
    ctx.lineWidth = 1.5;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAniso;
  return tex;
}

function disposeGroup(group: THREE.Object3D) {
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
  while (group.children.length > 0) {
    group.remove(group.children[0]);
  }
}

export default function Architectural3DViewer({
  planModules,
  effectiveHeight,
  deckPlacement,
  finishId,
  selectedModuleId,
  selectedWall,
  onSelectModuleWall,
  heightClass = 'h-[400px] sm:h-[460px]',
}: Architectural3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mood, setMood] = useState<LightingMood>('day');
  const [roofLifted, setRoofLifted] = useState<boolean>(false);
  const [doorsOpen, setDoorsOpen] = useState<boolean>(false);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(true);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [activeCamPreset, setActiveCamPreset] = useState<CameraPreset>('hero');
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  // Refs shared with the persistent Three.js scene loop
  const onSelectRef = useRef(onSelectModuleWall);
  useEffect(() => {
    onSelectRef.current = onSelectModuleWall;
  }, [onSelectModuleWall]);

  const animFlagsRef = useRef({
    roofLifted: false,
    doorsOpen: false,
    autoOrbit: true,
    mood: 'day' as LightingMood,
    cameraPresetPending: null as CameraPreset | null,
    roofProgress: 0,
    doorProgress: 0,
  });

  const sceneApiRef = useRef<{
    rebuildModel: (params: {
      modules: PlanModule[];
      heightM: number;
      deck: DeckPlacement;
      finish: ExteriorFinishPreset;
      selectedId: string;
      selectedWall: WallSide;
      mood: LightingMood;
    }) => void;
    applyMood: (nextMood: LightingMood) => void;
    triggerCameraPreset: (preset: CameraPreset) => void;
    requestRender: () => void;
  } | null>(null);

  const finishPreset =
    EXTERIOR_FINISH_PRESETS.find((f) => f.id === finishId) || EXTERIOR_FINISH_PRESETS[0];

  // Mount WebGL scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      requestAnimationFrame(() => setWebglUnavailable(true));
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFECE4');
    scene.fog = new THREE.Fog('#EFECE4', 28, 76);

    // Studio RoomEnvironment reflection map on every device
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 160);
    camera.position.set(14, 10.5, 16);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 5;
    controls.maxDistance = 42;
    controls.target.set(0, 1.6, 0);
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 0.65;

    // 3-Point Architectural Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#DCE8F2', '#9C8F7E', 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF3DC', 2.1);
    keyLight.position.set(16, 22, 14);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 65;
    keyLight.shadow.camera.left = -18;
    keyLight.shadow.camera.right = 18;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -18;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#C8DCF0', 0.65);
    rimLight.position.set(-14, 10, -14);
    scene.add(rimLight);

    // Procedural Textures (shared & disposed on unmount)
    const corrugatedBump = createCorrugatedBumpTexture(maxAniso);
    const timberCladTex = createTimberTexture('#8C623E', '#4F341D', false, maxAniso);
    const deckTimberTex = createTimberTexture('#9E7047', '#4A311C', true, maxAniso);
    const floorOakTex = createTimberTexture('#C7A67B', '#9E7F57', true, maxAniso);
    const dayGroundTex = createGroundGridTexture(false, maxAniso);
    const duskGroundTex = createGroundGridTexture(true, maxAniso);

    // Architectural Ground Plinth
    const groundGeo = new THREE.CircleGeometry(65, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      map: dayGroundTex,
      roughness: 0.92,
      metalness: 0.02,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    const buildingRoot = new THREE.Group();
    scene.add(buildingRoot);

    // Track animated sub-assemblies & raycast targets
    let roofAssemblies: { group: THREE.Group; baseY: number }[] = [];
    let slidingPanels: { mesh: THREE.Object3D; basePos: number; slideAxis: 'x' | 'z'; slideDist: number }[] = [];
    let bifoldPanels: { pivot: THREE.Group; openAngle: number }[] = [];
    let clickableMeshes: THREE.Object3D[] = [];
    let modelRadius = 10;

    const rebuildModel = (params: {
      modules: PlanModule[];
      heightM: number;
      deck: DeckPlacement;
      finish: ExteriorFinishPreset;
      selectedId: string;
      selectedWall: WallSide;
      mood: LightingMood;
    }) => {
      disposeGroup(buildingRoot);
      roofAssemblies = [];
      slidingPanels = [];
      bifoldPanels = [];
      clickableMeshes = [];

      const { modules, heightM, deck, finish, selectedId, selectedWall: activeWall, mood: currentMood } = params;
      if (modules.length === 0) return;

      // Center bounding box around world origin (0, 0, 0)
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;

      const worldSpecs = modules.map((m) => {
        const { w, h } = getModulePixelSize(m);
        const wM = w / PX_PER_M;
        const dM = h / PX_PER_M;
        const cx = (m.x + w / 2) / PX_PER_M;
        const cz = (m.y + h / 2) / PX_PER_M;
        minX = Math.min(minX, cx - wM / 2);
        maxX = Math.max(maxX, cx + wM / 2);
        minZ = Math.min(minZ, cz - dM / 2);
        maxZ = Math.max(maxZ, cz + dM / 2);
        return { mod: m, wM, dM, cx, cz };
      });

      const offsetX = (minX + maxX) / 2;
      const offsetZ = (minZ + maxZ) / 2;
      const spanX = maxX - minX;
      const spanZ = maxZ - minZ;
      modelRadius = Math.max(6.5, Math.hypot(spanX, spanZ) * 0.72);

      const isDusk = currentMood === 'dusk';

      // Build each architectural container module as a composite 3D Group
      worldSpecs.forEach(({ mod, wM, dM, cx, cz }) => {
        const modGroup = new THREE.Group();
        const wx = cx - offsetX;
        const wz = cz - offsetZ;
        const baseY = mod.level === 2 ? heightM + 0.06 : 0.08;
        modGroup.position.set(wx, baseY, wz);

        const isSelected = mod.id === selectedId;
        const isWing = mod.kind === 'wing';

        // Materials per module (cloned cleanly so disposeGroup stays safe)
        const hullMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(isWing ? '#DFDCD2' : finish.hex),
          map: finish.isTimberClad && !isWing ? timberCladTex : null,
          bumpMap: finish.isTimberClad ? null : corrugatedBump,
          bumpScale: isWing ? 0.015 : 0.045,
          metalness: isWing ? 0.25 : finish.metalness,
          roughness: isWing ? 0.5 : finish.roughness,
        });

        const frameMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(finish.trimHex),
          metalness: 0.72,
          roughness: 0.28,
        });

        const brassMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#C89D6C'),
          metalness: 0.85,
          roughness: 0.24,
        });

        const interiorWallMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#F3EFE6'),
          roughness: 0.88,
          metalness: 0.02,
          emissive: new THREE.Color(isDusk ? '#FFCC88' : '#FFF4E0'),
          emissiveIntensity: isDusk ? 0.38 : 0.06,
        });

        const interiorFloorMat = new THREE.MeshStandardMaterial({
          map: floorOakTex,
          roughness: 0.65,
          metalness: 0.05,
        });

        const glassMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(isDusk ? '#FFE2B5' : '#9EC3CE'),
          emissive: new THREE.Color(isDusk ? '#FFBB66' : '#263B42'),
          emissiveIntensity: isDusk ? 0.45 : 0.08,
          metalness: 0.12,
          roughness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
          transparent: true,
          opacity: isDusk ? 0.62 : 0.52,
          depthWrite: false,
        });

        const darkAlumMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#141917'),
          metalness: 0.78,
          roughness: 0.25,
        });

        // 1. Foundation concrete/steel footing piers (Ground level only)
        if (mod.level === 1) {
          const pierMat = new THREE.MeshStandardMaterial({ color: '#4B504D', roughness: 0.9, metalness: 0.1 });
          const pierGeo = new THREE.BoxGeometry(0.28, 0.08, 0.28);
          const pxOff = wM / 2 - 0.18;
          const pzOff = dM / 2 - 0.18;
          [
            [-pxOff, -pzOff],
            [pxOff, -pzOff],
            [-pxOff, pzOff],
            [pxOff, pzOff],
          ].forEach(([px, pz]) => {
            const pier = new THREE.Mesh(pierGeo.clone(), pierMat.clone());
            pier.position.set(px, -0.04, pz);
            pier.receiveShadow = true;
            modGroup.add(pier);
          });
          pierGeo.dispose();
          pierMat.dispose();
        }

        // 2. Floor slab (Steel base + Engineered Australian Oak interior surface)
        const floorBase = new THREE.Mesh(new THREE.BoxGeometry(wM, 0.14, dM), frameMat.clone());
        floorBase.position.y = 0.07;
        floorBase.castShadow = true;
        floorBase.receiveShadow = true;
        floorBase.userData = { moduleId: mod.id };
        clickableMeshes.push(floorBase);
        modGroup.add(floorBase);

        const oakFloor = new THREE.Mesh(
          new THREE.BoxGeometry(Math.max(0.4, wM - 0.22), 0.03, Math.max(0.4, dM - 0.22)),
          interiorFloorMat
        );
        oakFloor.position.y = 0.155;
        oakFloor.receiveShadow = true;
        modGroup.add(oakFloor);

        // 3. Structural ISO Corner Posts & Bottom/Top Rails
        const postGeo = new THREE.BoxGeometry(0.14, heightM, 0.14);
        [
          [-wM / 2 + 0.07, -dM / 2 + 0.07],
          [wM / 2 - 0.07, -dM / 2 + 0.07],
          [-wM / 2 + 0.07, dM / 2 - 0.07],
          [wM / 2 - 0.07, dM / 2 - 0.07],
        ].forEach(([px, pz]) => {
          const post = new THREE.Mesh(postGeo.clone(), frameMat.clone());
          post.position.set(px, heightM / 2, pz);
          post.castShadow = true;
          post.receiveShadow = true;
          modGroup.add(post);
        });
        postGeo.dispose();

        // Selection perimeter brass highlight rail on floor
        if (isSelected) {
          const selBorder = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(wM + 0.16, 0.06, dM + 0.16)),
            new THREE.LineBasicMaterial({ color: '#C89D6C' })
          );
          selBorder.position.y = 0.04;
          modGroup.add(selBorder);
        }

        // 4. Furnished Architectural Interior Silhouettes (visible when roof lifted or via glass)
        const furnMat = new THREE.MeshStandardMaterial({ color: '#D8CEBE', roughness: 0.82, metalness: 0.04 });
        const woodFurnMat = new THREE.MeshStandardMaterial({ color: '#6E4F33', roughness: 0.62, metalness: 0.08 });
        const lowerLabel = mod.label.toLowerCase();

        if (lowerLabel.includes('master') || lowerLabel.includes('bed') || lowerLabel.includes('retreat')) {
          // Architectural bed frame & mattress
          const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.24, 1.6), woodFurnMat.clone());
          bedBase.position.set(-wM * 0.18, 0.28, 0);
          modGroup.add(bedBase);
          const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.22, 1.52), furnMat.clone());
          mattress.position.set(-wM * 0.18, 0.5, 0);
          modGroup.add(mattress);
        } else if (lowerLabel.includes('office') || lowerLabel.includes('work') || lowerLabel.includes('board')) {
          // Commercial architectural desk / boardroom table
          const tableW = Math.min(wM * 0.45, 3.2);
          const table = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.07, 1.05), woodFurnMat.clone());
          table.position.set(0, 0.86, 0);
          modGroup.add(table);
          const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.9), darkAlumMat.clone());
          legL.position.set(-tableW / 2 + 0.16, 0.5, 0);
          const legR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.9), darkAlumMat.clone());
          legR.position.set(tableW / 2 - 0.16, 0.5, 0);
          modGroup.add(legL, legR);
        } else {
          // Galley kitchenette stone island + lounge sofa
          const benchW = Math.min(wM * 0.34, 2.6);
          const bench = new THREE.Mesh(new THREE.BoxGeometry(benchW, 0.88, 0.65), furnMat.clone());
          bench.position.set(-wM * 0.22, 0.59, -dM * 0.22);
          modGroup.add(bench);

          const sofaW = Math.min(wM * 0.28, 2.1);
          const sofa = new THREE.Mesh(new THREE.BoxGeometry(sofaW, 0.46, 0.82), woodFurnMat.clone());
          sofa.position.set(wM * 0.2, 0.39, 0.1);
          modGroup.add(sofa);
        }
        furnMat.dispose();
        woodFurnMat.dispose();

        // 5. Four Independent Architectural Walls (North = -Z, South = +Z, East = +X, West = -X)
        const wallH = heightM - 0.28;
        const wallCenterY = 0.14 + wallH / 2;
        const wallThickness = 0.11;

        const buildWallSide = (side: WallSide) => {
          const isHoriz = side === 'north' || side === 'south';
          const wallLen = isHoriz ? wM - 0.24 : dM - 0.24;
          const spec = mod.openings[side];
          const isActiveWallHighlight = isSelected && activeWall === side;

          const wallGroup = new THREE.Group();
          if (side === 'north') {
            wallGroup.position.set(0, 0, -dM / 2 + wallThickness / 2);
            wallGroup.rotation.y = Math.PI;
          } else if (side === 'south') {
            wallGroup.position.set(0, 0, dM / 2 - wallThickness / 2);
          } else if (side === 'east') {
            wallGroup.position.set(wM / 2 - wallThickness / 2, 0, 0);
            wallGroup.rotation.y = Math.PI / 2;
          } else {
            wallGroup.position.set(-wM / 2 + wallThickness / 2, 0, 0);
            wallGroup.rotation.y = -Math.PI / 2;
          }

          // Subtle brass sill highlight if this exact wall is currently selected for editing
          if (isActiveWallHighlight) {
            const wallAccent = new THREE.Mesh(
              new THREE.BoxGeometry(wallLen + 0.08, 0.06, 0.16),
              brassMat.clone()
            );
            wallAccent.position.set(0, 0.04, 0.05);
            wallGroup.add(wallAccent);
          }

          if (spec.type === 'none') {
            // Solid corrugated exterior wall + warm lined interior face
            const extWall = new THREE.Mesh(
              new THREE.BoxGeometry(wallLen, wallH, wallThickness),
              hullMat.clone()
            );
            extWall.position.set(0, wallCenterY, 0);
            extWall.castShadow = true;
            extWall.receiveShadow = true;
            extWall.userData = { moduleId: mod.id, wallSide: side };
            clickableMeshes.push(extWall);
            wallGroup.add(extWall);

            const intWall = new THREE.Mesh(
              new THREE.PlaneGeometry(wallLen - 0.04, wallH - 0.04),
              interiorWallMat.clone()
            );
            intWall.position.set(0, wallCenterY, -wallThickness / 2 - 0.005);
            intWall.rotation.y = Math.PI;
            wallGroup.add(intWall);
          } else {
            // Calculate exact opening span & horizontal offset along wall
            const minOpenW = spec.type === 'entry-door' ? 0.95 : 1.2;
            const openW =
              spec.position === 'full'
                ? Math.max(minOpenW, wallLen * 0.86)
                : Math.min(wallLen * 0.84, Math.max(minOpenW, wallLen * spec.widthRatio));

            const margin = (wallLen - openW) / 2;
            let openCenterX = 0;
            if (spec.position === 'left') {
              openCenterX = -margin + Math.min(0.32, margin * 0.55);
            } else if (spec.position === 'right') {
              openCenterX = margin - Math.min(0.32, margin * 0.55);
            }

            const isWindowType = spec.type === 'picture-window' || spec.type === 'twin-windows';
            const sillH = isWindowType ? 0.88 : 0.0;
            const openH = isWindowType ? wallH * 0.48 : wallH * 0.86;
            const openBottomY = 0.14 + sillH;
            const openTopY = openBottomY + openH;
            const headerH = Math.max(0.14, 0.14 + wallH - openTopY);

            // Left solid wall segment
            const leftW = openCenterX - openW / 2 - -wallLen / 2;
            if (leftW > 0.08) {
              const seg = new THREE.Mesh(
                new THREE.BoxGeometry(leftW, wallH, wallThickness),
                hullMat.clone()
              );
              seg.position.set(-wallLen / 2 + leftW / 2, wallCenterY, 0);
              seg.castShadow = true;
              seg.receiveShadow = true;
              seg.userData = { moduleId: mod.id, wallSide: side };
              clickableMeshes.push(seg);
              wallGroup.add(seg);
            }

            // Right solid wall segment
            const rightW = wallLen / 2 - (openCenterX + openW / 2);
            if (rightW > 0.08) {
              const seg = new THREE.Mesh(
                new THREE.BoxGeometry(rightW, wallH, wallThickness),
                hullMat.clone()
              );
              seg.position.set(wallLen / 2 - rightW / 2, wallCenterY, 0);
              seg.castShadow = true;
              seg.receiveShadow = true;
              seg.userData = { moduleId: mod.id, wallSide: side };
              clickableMeshes.push(seg);
              wallGroup.add(seg);
            }

            // Header lintel above opening
            const header = new THREE.Mesh(
              new THREE.BoxGeometry(openW, headerH, wallThickness),
              hullMat.clone()
            );
            header.position.set(openCenterX, openTopY + headerH / 2, 0);
            header.castShadow = true;
            header.userData = { moduleId: mod.id, wallSide: side };
            clickableMeshes.push(header);
            wallGroup.add(header);

            // Lower sill wall beneath windows
            if (sillH > 0.05) {
              const sill = new THREE.Mesh(
                new THREE.BoxGeometry(openW, sillH, wallThickness),
                hullMat.clone()
              );
              sill.position.set(openCenterX, 0.14 + sillH / 2, 0);
              sill.castShadow = true;
              sill.receiveShadow = true;
              sill.userData = { moduleId: mod.id, wallSide: side };
              clickableMeshes.push(sill);
              wallGroup.add(sill);
            }

            // Outer Black Anodised Aluminium Frame Surround
            const frameT = 0.06;
            const frameD = wallThickness + 0.03;
            const topBar = new THREE.Mesh(new THREE.BoxGeometry(openW, frameT, frameD), darkAlumMat.clone());
            topBar.position.set(openCenterX, openTopY - frameT / 2, 0);
            const botBar = new THREE.Mesh(new THREE.BoxGeometry(openW, frameT, frameD), darkAlumMat.clone());
            botBar.position.set(openCenterX, openBottomY + frameT / 2, 0);
            const leftBar = new THREE.Mesh(new THREE.BoxGeometry(frameT, openH, frameD), darkAlumMat.clone());
            leftBar.position.set(openCenterX - openW / 2 + frameT / 2, openBottomY + openH / 2, 0);
            const rightBar = new THREE.Mesh(new THREE.BoxGeometry(frameT, openH, frameD), darkAlumMat.clone());
            rightBar.position.set(openCenterX + openW / 2 - frameT / 2, openBottomY + openH / 2, 0);
            wallGroup.add(topBar, botBar, leftBar, rightBar);

            const innerW = Math.max(0.4, openW - frameT * 2);
            const innerH = Math.max(0.5, openH - frameT * 2);
            const innerCenterY = openBottomY + openH / 2;

            if (spec.type === 'sliding-glass') {
              // Fixed pane + animated sliding glass leaf
              const leafW = innerW / 2 + 0.03;
              const fixedGlass = new THREE.Mesh(
                new THREE.BoxGeometry(leafW, innerH, 0.025),
                glassMat.clone()
              );
              fixedGlass.position.set(openCenterX - innerW / 4, innerCenterY, -0.02);
              fixedGlass.userData = { moduleId: mod.id, wallSide: side };
              clickableMeshes.push(fixedGlass);
              wallGroup.add(fixedGlass);

              const sliderGroup = new THREE.Group();
              sliderGroup.position.set(openCenterX + innerW / 4, innerCenterY, 0.02);
              const slideGlass = new THREE.Mesh(
                new THREE.BoxGeometry(leafW, innerH, 0.025),
                glassMat.clone()
              );
              const slideMullion = new THREE.Mesh(
                new THREE.BoxGeometry(0.04, innerH, 0.045),
                darkAlumMat.clone()
              );
              slideMullion.position.set(-leafW / 2 + 0.02, 0, 0);
              const pullHandle = new THREE.Mesh(
                new THREE.BoxGeometry(0.02, 0.42, 0.06),
                brassMat.clone()
              );
              pullHandle.position.set(-leafW / 2 + 0.07, -0.05, 0.03);
              sliderGroup.add(slideGlass, slideMullion, pullHandle);
              wallGroup.add(sliderGroup);

              slidingPanels.push({
                mesh: sliderGroup,
                basePos: sliderGroup.position.x,
                slideAxis: 'x',
                slideDist: -innerW * 0.42,
              });
            } else if (spec.type === 'bifold-glass') {
              // 4-panel architectural concertina bi-fold doors
              const panels = 4;
              const leafW = innerW / panels;
              for (let p = 0; p < panels; p++) {
                const pivot = new THREE.Group();
                const isLeftHalf = p < 2;
                const hingeX = openCenterX - innerW / 2 + p * leafW + (isLeftHalf ? 0 : leafW);
                pivot.position.set(hingeX, innerCenterY, 0);

                const leaf = new THREE.Group();
                leaf.position.x = isLeftHalf ? leafW / 2 : -leafW / 2;
                const pane = new THREE.Mesh(
                  new THREE.BoxGeometry(leafW - 0.04, innerH, 0.025),
                  glassMat.clone()
                );
                const stile = new THREE.Mesh(
                  new THREE.BoxGeometry(0.035, innerH, 0.045),
                  darkAlumMat.clone()
                );
                stile.position.x = isLeftHalf ? leafW / 2 - 0.02 : -leafW / 2 + 0.02;
                pane.userData = { moduleId: mod.id, wallSide: side };
                clickableMeshes.push(pane);
                leaf.add(pane, stile);
                pivot.add(leaf);
                wallGroup.add(pivot);

                bifoldPanels.push({
                  pivot,
                  openAngle: isLeftHalf ? -1.15 : 1.15,
                });
              }
            } else if (spec.type === 'entry-door') {
              // Luxury solid timber architectural pivot entry door + brass pull bar
              const pivot = new THREE.Group();
              pivot.position.set(openCenterX - innerW / 2, innerCenterY, 0);
              const doorLeaf = new THREE.Mesh(
                new THREE.BoxGeometry(innerW, innerH, 0.055),
                new THREE.MeshStandardMaterial({
                  map: timberCladTex,
                  roughness: 0.55,
                  metalness: 0.08,
                })
              );
              doorLeaf.position.x = innerW / 2;
              doorLeaf.userData = { moduleId: mod.id, wallSide: side };
              clickableMeshes.push(doorLeaf);
              const handle = new THREE.Mesh(
                new THREE.CylinderGeometry(0.015, 0.015, 0.65, 10),
                brassMat.clone()
              );
              handle.position.set(innerW - 0.14, 0, 0.055);
              pivot.add(doorLeaf, handle);
              wallGroup.add(pivot);

              // Warm architectural exterior entry sconce above door
              const sconce = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.24, 0.08),
                new THREE.MeshStandardMaterial({
                  color: '#1A1F1D',
                  emissive: new THREE.Color('#FFD296'),
                  emissiveIntensity: isDusk ? 1.8 : 0.25,
                })
              );
              sconce.position.set(openCenterX + openW / 2 + 0.18, openTopY - 0.25, 0.07);
              wallGroup.add(sconce);

              bifoldPanels.push({ pivot, openAngle: 1.1 });
            } else if (spec.type === 'roller-door') {
              // Industrial horizontal ribbed roller shutter door
              const rollerMat = new THREE.MeshStandardMaterial({
                color: '#343A3D',
                bumpMap: corrugatedBump,
                bumpScale: 0.04,
                metalness: 0.65,
                roughness: 0.42,
              });
              const shutter = new THREE.Mesh(
                new THREE.BoxGeometry(innerW, innerH, 0.05),
                rollerMat
              );
              shutter.position.set(openCenterX, innerCenterY, 0);
              shutter.userData = { moduleId: mod.id, wallSide: side };
              clickableMeshes.push(shutter);
              wallGroup.add(shutter);
            } else {
              // Panoramic Picture Window or Dual Casement Windows
              const pane = new THREE.Mesh(
                new THREE.BoxGeometry(innerW, innerH, 0.025),
                glassMat.clone()
              );
              pane.position.set(openCenterX, innerCenterY, 0);
              pane.userData = { moduleId: mod.id, wallSide: side };
              clickableMeshes.push(pane);
              wallGroup.add(pane);

              if (spec.type === 'twin-windows') {
                const centerMullion = new THREE.Mesh(
                  new THREE.BoxGeometry(0.08, innerH, frameD),
                  darkAlumMat.clone()
                );
                centerMullion.position.set(openCenterX, innerCenterY, 0);
                wallGroup.add(centerMullion);
              }
            }
          }

          modGroup.add(wallGroup);
        };

        (['north', 'south', 'east', 'west'] as WallSide[]).forEach(buildWallSide);

        // 6. Detachable / Animated Roof Assembly (for Interior Cutaway Inspection!)
        const roofGroup = new THREE.Group();
        const roofBaseY = heightM - 0.12;
        roofGroup.position.y = roofBaseY;

        const roofDeck = new THREE.Mesh(
          new THREE.BoxGeometry(wM - 0.06, 0.12, dM - 0.06),
          hullMat.clone()
        );
        roofDeck.position.y = 0.06;
        roofDeck.castShadow = true;
        roofDeck.receiveShadow = true;
        roofGroup.add(roofDeck);

        // Architectural dark fascia edge rim
        const fasciaN = new THREE.Mesh(new THREE.BoxGeometry(wM + 0.04, 0.16, 0.06), frameMat.clone());
        fasciaN.position.set(0, 0.08, -dM / 2);
        const fasciaS = new THREE.Mesh(new THREE.BoxGeometry(wM + 0.04, 0.16, 0.06), frameMat.clone());
        fasciaS.position.set(0, 0.08, dM / 2);
        const fasciaE = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, dM + 0.04), frameMat.clone());
        fasciaE.position.set(wM / 2, 0.08, 0);
        const fasciaW = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, dM + 0.04), frameMat.clone());
        fasciaW.position.set(-wM / 2, 0.08, 0);
        roofGroup.add(fasciaN, fasciaS, fasciaE, fasciaW);

        // Solar-ready low-profile matte panel accent on roof
        const solarW = Math.min(wM * 0.55, 4.4);
        const solarD = Math.min(dM * 0.58, 1.45);
        const solarPanel = new THREE.Mesh(
          new THREE.BoxGeometry(solarW, 0.04, solarD),
          new THREE.MeshStandardMaterial({
            color: '#18222C',
            metalness: 0.68,
            roughness: 0.18,
          })
        );
        solarPanel.position.set(0, 0.15, 0);
        roofGroup.add(solarPanel);

        modGroup.add(roofGroup);
        roofAssemblies.push({ group: roofGroup, baseY: roofBaseY });

        // Clean up temporary shared prototype materials
        hullMat.dispose();
        frameMat.dispose();
        brassMat.dispose();
        interiorWallMat.dispose();
        glassMat.dispose();
        darkAlumMat.dispose();

        buildingRoot.add(modGroup);
      });

      // 7. Architectural Spotted-Gum Timber Verandah / Courtyard Deck + Slim Pergola
      if (deck !== 'none') {
        const deckGroup = new THREE.Group();
        const deckMat = new THREE.MeshStandardMaterial({
          map: deckTimberTex,
          roughness: 0.72,
          metalness: 0.05,
        });
        const joistMat = new THREE.MeshStandardMaterial({
          color: '#1A201D',
          metalness: 0.72,
          roughness: 0.34,
        });

        let dw = Math.max(3.6, spanX);
        let dd = 2.4;
        let dx = 0;
        let dz = spanZ / 2 + dd / 2 + 0.04;

        if (deck === 'north') {
          dz = -(spanZ / 2 + dd / 2 + 0.04);
        } else if (deck === 'east') {
          dw = 2.4;
          dd = Math.max(3.6, spanZ);
          dx = spanX / 2 + dw / 2 + 0.04;
          dz = 0;
        } else if (deck === 'west') {
          dw = 2.4;
          dd = Math.max(3.6, spanZ);
          dx = -(spanX / 2 + dw / 2 + 0.04);
          dz = 0;
        } else if (deck === 'courtyard') {
          dw = Math.max(3.4, spanX - 2.6);
          dd = Math.max(3.0, spanZ - 2.6);
          dx = 1.2;
          dz = 1.2;
        }

        const deckSlab = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.14, dd), deckMat);
        deckSlab.position.set(dx, 0.13, dz);
        deckSlab.castShadow = true;
        deckSlab.receiveShadow = true;
        deckGroup.add(deckSlab);

        const subFrame = new THREE.Mesh(new THREE.BoxGeometry(dw - 0.16, 0.08, dd - 0.16), joistMat);
        subFrame.position.set(dx, 0.04, dz);
        deckGroup.add(subFrame);

        // Slim Architectural Matte-Black Steel Pergola Posts & Beam on Outer Edge
        const postH = heightM - 0.1;
        const postGeo = new THREE.BoxGeometry(0.09, postH, 0.09);
        const outerZ = deck === 'north' ? dz - dd / 2 + 0.12 : dz + dd / 2 - 0.12;
        const outerXLeft = dx - dw / 2 + 0.14;
        const outerXRight = dx + dw / 2 - 0.14;
        if (deck === 'south' || deck === 'north') {
          [outerXLeft, outerXRight].forEach((px) => {
            const p = new THREE.Mesh(postGeo.clone(), joistMat.clone());
            p.position.set(px, 0.2 + postH / 2, outerZ);
            p.castShadow = true;
            deckGroup.add(p);
          });
          const headerBeam = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.1, 0.1), joistMat.clone());
          headerBeam.position.set(dx, 0.2 + postH, outerZ);
          deckGroup.add(headerBeam);
        }
        postGeo.dispose();

        buildingRoot.add(deckGroup);
      }

      // 8. External Steel Staircase when Two-Storey modules are present
      if (modules.some((m) => m.level === 2)) {
        const stairGroup = new THREE.Group();
        const steelMat = new THREE.MeshStandardMaterial({
          color: '#1D2320',
          metalness: 0.78,
          roughness: 0.3,
        });
        const treadMat = new THREE.MeshStandardMaterial({
          map: deckTimberTex,
          roughness: 0.7,
        });

        const stairX = -(spanX / 2) - 0.75;
        const steps = 11;
        for (let s = 0; s < steps; s++) {
          const frac = (s + 1) / steps;
          const tread = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.26), treadMat.clone());
          tread.position.set(stairX, frac * heightM, -1.6 + frac * 3.0);
          tread.castShadow = true;
          stairGroup.add(tread);
        }
        // Upper landing platform
        const landing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 1.1), steelMat);
        landing.position.set(stairX, heightM + 0.04, 1.85);
        landing.castShadow = true;
        stairGroup.add(landing);

        buildingRoot.add(stairGroup);
        treadMat.dispose();
      }
    };

    const applyMood = (nextMood: LightingMood) => {
      const isDusk = nextMood === 'dusk';
      const bg = new THREE.Color(isDusk ? '#0E1512' : '#EFECE4');
      scene.background = bg;
      scene.fog = new THREE.Fog(bg, 26, 72);
      groundMat.map = isDusk ? duskGroundTex : dayGroundTex;
      groundMat.needsUpdate = true;

      if (isDusk) {
        keyLight.color.set('#E2A972');
        keyLight.intensity = 1.05;
        keyLight.position.set(-14, 10, 16);
        hemiLight.color.set('#4D637A');
        hemiLight.groundColor.set('#1C211E');
        hemiLight.intensity = 0.55;
        rimLight.color.set('#C89D6C');
        rimLight.intensity = 0.85;
      } else {
        keyLight.color.set('#FFF3DC');
        keyLight.intensity = 2.1;
        keyLight.position.set(16, 22, 14);
        hemiLight.color.set('#DCE8F2');
        hemiLight.groundColor.set('#9C8F7E');
        hemiLight.intensity = 0.72;
        rimLight.color.set('#C8DCF0');
        rimLight.intensity = 0.65;
      }
    };

    const getPresetCameraGoal = (preset: CameraPreset) => {
      const dist = Math.max(12, modelRadius * 1.65);
      _camTargetLook.set(0, 1.5, 0);
      if (preset === 'front') {
        _camTargetPos.set(0, dist * 0.28, dist * 1.05);
      } else if (preset === 'aerial') {
        _camTargetPos.set(0.01, dist * 1.38, dist * 0.26);
      } else if (preset === 'side') {
        _camTargetPos.set(dist * 0.98, dist * 0.36, dist * 0.32);
      } else {
        _camTargetPos.set(dist * 0.84, dist * 0.58, dist * 0.94);
      }
    };

    // Raycasting: click any module or wall in 3D to select it directly
    const raycaster = new THREE.Raycaster();
    let pointerDownXY = { x: 0, y: 0 };

    const handleCanvasPointerDown = (e: PointerEvent) => {
      pointerDownXY = { x: e.clientX, y: e.clientY };
      renderer.domElement.style.cursor = 'grabbing';
    };

    const handleCanvasPointerUp = (e: PointerEvent) => {
      renderer.domElement.style.cursor = 'grab';
      const moved = Math.hypot(e.clientX - pointerDownXY.x, e.clientY - pointerDownXY.y);
      if (moved > 5) return; // Dragged to orbit, not clicked

      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hit = hits[0].object;
        const modId = hit.userData?.moduleId as string | undefined;
        const wallSide = hit.userData?.wallSide as WallSide | undefined;
        if (modId && onSelectRef.current) {
          onSelectRef.current(modId, wallSide);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handleCanvasPointerDown);
    renderer.domElement.addEventListener('pointerup', handleCanvasPointerUp);

    // Cancel camera preset transitions immediately when user grabs OrbitControls
    const onControlStart = () => {
      animFlagsRef.current.cameraPresetPending = null;
      controls.autoRotate = false;
      animFlagsRef.current.autoOrbit = false;
      setAutoOrbit(false);
    };
    controls.addEventListener('start', onControlStart);

    // Render scheduling (on-demand + smooth damped animation, software-GL safe via afterDraw)
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min(clock.getDelta(), 0.08);
        let stillAnimating = false;

        // 1. Smoothly damp roof cutaway height
        const targetRoof = animFlagsRef.current.roofLifted ? 1 : 0;
        if (Math.abs(animFlagsRef.current.roofProgress - targetRoof) > 0.002) {
          animFlagsRef.current.roofProgress = THREE.MathUtils.damp(
            animFlagsRef.current.roofProgress,
            targetRoof,
            6.5,
            delta
          );
          stillAnimating = true;
        } else {
          animFlagsRef.current.roofProgress = targetRoof;
        }
        roofAssemblies.forEach(({ group, baseY }) => {
          group.position.y = baseY + animFlagsRef.current.roofProgress * 2.5;
        });

        // 2. Smoothly damp sliding & bi-fold doors
        const targetDoor = animFlagsRef.current.doorsOpen ? 1 : 0;
        if (Math.abs(animFlagsRef.current.doorProgress - targetDoor) > 0.002) {
          animFlagsRef.current.doorProgress = THREE.MathUtils.damp(
            animFlagsRef.current.doorProgress,
            targetDoor,
            6.0,
            delta
          );
          stillAnimating = true;
        } else {
          animFlagsRef.current.doorProgress = targetDoor;
        }
        slidingPanels.forEach((p) => {
          if (p.slideAxis === 'x') {
            p.mesh.position.x = p.basePos + p.slideDist * animFlagsRef.current.doorProgress;
          }
        });
        bifoldPanels.forEach((p) => {
          p.pivot.rotation.y = p.openAngle * animFlagsRef.current.doorProgress;
        });

        // 3. Smoothly damp scripted camera preset transitions
        if (animFlagsRef.current.cameraPresetPending) {
          getPresetCameraGoal(animFlagsRef.current.cameraPresetPending);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 5.5, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 5.5, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 5.5, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTargetLook.x, 5.5, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTargetLook.y, 5.5, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTargetLook.z, 5.5, delta);

          if (camera.position.distanceTo(_camTargetPos) < 0.06) {
            animFlagsRef.current.cameraPresetPending = null;
          } else {
            stillAnimating = true;
          }
        }

        // 4. OrbitControls damping / turntable
        controls.autoRotate = !isSoftwareGl && animFlagsRef.current.autoOrbit;
        const controlsMoved = controls.update();
        if (controlsMoved || controls.autoRotate) {
          stillAnimating = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || stillAnimating)) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    controls.addEventListener('change', requestRender);

    // ResizeObserver keeps canvas razor-sharp on viewport or layout changes
    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    });
    resizeObserver.observe(container);

    // Expose imperative bridge for prop sync without recreating WebGL context
    sceneApiRef.current = {
      rebuildModel: (p) => {
        rebuildModel(p);
        requestRender();
      },
      applyMood: (m) => {
        applyMood(m);
        requestRender();
      },
      triggerCameraPreset: (preset) => {
        animFlagsRef.current.cameraPresetPending = preset;
        requestRender();
      },
      requestRender,
    };

    // Initial build & shader pre-warm (skipped on software GL)
    rebuildModel({
      modules: planModules,
      heightM: effectiveHeight,
      deck: deckPlacement,
      finish: finishPreset,
      selectedId: selectedModuleId,
      selectedWall,
      mood: animFlagsRef.current.mood,
    });
    getPresetCameraGoal('hero');
    camera.position.copy(_camTargetPos);
    controls.target.copy(_camTargetLook);
    controls.update();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      sceneApiRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', requestRender);
      renderer.domElement.removeEventListener('pointerdown', handleCanvasPointerDown);
      renderer.domElement.removeEventListener('pointerup', handleCanvasPointerUp);
      controls.dispose();
      disposeGroup(buildingRoot);
      groundGeo.dispose();
      groundMat.dispose();
      corrugatedBump.dispose();
      timberCladTex.dispose();
      deckTimberTex.dispose();
      floorOakTex.dispose();
      dayGroundTex.dispose();
      duskGroundTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Intentionally mount WebGL context once; updates flow through sceneApiRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync live plan geometry, finish, selection, and mood into the running 3D scene
  useEffect(() => {
    animFlagsRef.current.mood = mood;
    sceneApiRef.current?.applyMood(mood);
    sceneApiRef.current?.rebuildModel({
      modules: planModules,
      heightM: effectiveHeight,
      deck: deckPlacement,
      finish: finishPreset,
      selectedId: selectedModuleId,
      selectedWall,
      mood,
    });
  }, [planModules, effectiveHeight, deckPlacement, finishPreset, selectedModuleId, selectedWall, mood]);

  const handleToggleRoof = () => {
    const next = !roofLifted;
    setRoofLifted(next);
    animFlagsRef.current.roofLifted = next;
    sceneApiRef.current?.requestRender();
  };

  const handleToggleDoors = () => {
    const next = !doorsOpen;
    setDoorsOpen(next);
    animFlagsRef.current.doorsOpen = next;
    sceneApiRef.current?.requestRender();
  };

  const handleToggleOrbit = () => {
    const next = !autoOrbit;
    setAutoOrbit(next);
    animFlagsRef.current.autoOrbit = next;
    sceneApiRef.current?.requestRender();
  };

  const handleCamPreset = (preset: CameraPreset) => {
    setActiveCamPreset(preset);
    animFlagsRef.current.autoOrbit = false;
    setAutoOrbit(false);
    sceneApiRef.current?.triggerCameraPreset(preset);
  };

  if (webglUnavailable) {
    return (
      <div className={`relative w-full ${heightClass} bg-[#0F1613] border border-white/15 flex items-center justify-center p-6 text-center`}>
        <div className="space-y-2 max-w-sm">
          <Compass className="w-7 h-7 text-[#C89D6C] mx-auto" />
          <div className="text-sm font-medium text-white">3D Preview Requires WebGL</div>
          <p className="text-xs text-[#A9A599]">
            Use the 2D Interactive Blueprint tab to drag modules, place walls and openings, and submit your custom specification.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${heightClass} border border-white/15 bg-[#0F1613] overflow-hidden select-none`}>
      {/* Dedicated Isolated WebGL Canvas Mount */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal Top-Left Friendly Guide (No backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 bg-[#141C18]/92 border border-white/15 px-3 py-1.5 text-[11px] font-medium text-[#E8DFD1]">
        <span className="text-[#C89D6C] font-semibold">3D Preview</span>
        <span className="mx-1.5 text-white/30">·</span>
        <span className="hidden sm:inline">Drag to spin · Tap any wall to edit</span>
        <span className="sm:hidden">Drag to spin · Tap wall</span>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Center Occlusion, Touch-Friendly) */}
      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 w-[96%] max-w-[660px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 bg-[#141C18]/95 border border-b-0 border-white/20 px-3.5 py-1.5 text-[11px] font-medium text-[#C89D6C] hover:text-white cursor-pointer"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{dockOpen ? 'Hide Controls' : '3D Controls'}</span>
        </button>

        {dockOpen && (
          <div className="w-full bg-[#141C18]/95 border border-white/20 px-2.5 py-2 flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs">
            {/* Camera Angle Presets */}
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'hero', label: '3/4' },
                  { id: 'front', label: 'Front' },
                  { id: 'side', label: 'Side', hideMobile: true },
                  { id: 'aerial', label: 'Top' },
                ] as const
              ).map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => handleCamPreset(cam.id)}
                  className={`min-h-[34px] px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                    'hideMobile' in cam && cam.hideMobile ? 'hidden sm:inline-flex items-center' : ''
                  } ${
                    activeCamPreset === cam.id
                      ? 'border-[#C89D6C] bg-[#C89D6C] text-[#141C18] font-semibold'
                      : 'border-white/15 text-[#D3CFC3] hover:border-white/40 hover:text-white'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>

            {/* Interactive 3D Animations & Lighting Mood */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleRoof}
                className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                  roofLifted
                    ? 'border-[#C89D6C] bg-[#C89D6C]/20 text-white'
                    : 'border-white/15 text-[#D3CFC3] hover:text-white'
                }`}
                title="Lift the roof to look inside"
              >
                <Layers className="w-3.5 h-3.5 text-[#C89D6C]" />
                <span>{roofLifted ? 'Roof On' : 'Peek Inside'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleDoors}
                className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                  doorsOpen
                    ? 'border-[#C89D6C] bg-[#C89D6C]/20 text-white'
                    : 'border-white/15 text-[#D3CFC3] hover:text-white'
                }`}
                title="Open or close sliding and bi-fold doors"
              >
                <DoorOpen className="w-3.5 h-3.5 text-[#C89D6C]" />
                <span>{doorsOpen ? 'Close' : 'Open Doors'}</span>
              </button>

              <button
                type="button"
                onClick={() => setMood((m) => (m === 'day' ? 'dusk' : 'day'))}
                className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border border-white/15 text-[#D3CFC3] hover:border-[#C89D6C] hover:text-white transition-colors cursor-pointer"
                title="Switch between Daylight and Evening Glow"
              >
                {mood === 'day' ? (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#C89D6C]" />
                    <span>Dusk</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#C89D6C]" />
                    <span>Day</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleOrbit}
                className={`min-h-[34px] hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                  autoOrbit
                    ? 'border-[#C89D6C] bg-[#C89D6C]/20 text-white'
                    : 'border-white/15 text-[#A9A599] hover:text-white'
                }`}
                title="Toggle gentle 360 degree spin"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#C89D6C]" />
                <span>Spin</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
