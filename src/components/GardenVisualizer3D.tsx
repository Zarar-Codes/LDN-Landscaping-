import {useCallback, useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sun,
} from 'lucide-react';
import {buildArchitecturalGarden, type GardenSceneHandles} from './three/gardenBuilder';
import {
  createContactShadowTexture,
  createDeckingTextures,
  createFenceTextures,
  createLawnTextures,
  createPavingTextures,
  type DeckingOption,
  type FencingOption,
  type LawnOption,
  type PavingOption,
} from './three/gardenTextures';
import {RevealSection} from './MotionPrimitives';

type CameraPresetId = 'overview' | 'patio' | 'decking' | 'boundary';
type LightingPresetId = 'morning' | 'midday' | 'afternoon';
type DockTab = 'materials' | 'camera' | 'lighting';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  {label: string; pos: [number, number, number]; target: [number, number, number]}
> = {
  overview: {label: 'Full Garden', pos: [10.8, 7.6, 11.4], target: [0.2, 0.5, 0.0]},
  patio: {label: 'Patio Zone', pos: [8.8, 3.8, 7.6], target: [3.8, 0.55, 2.0]},
  decking: {label: 'Raised Deck', pos: [8.6, 4.0, -7.8], target: [3.6, 0.9, -2.6]},
  boundary: {label: 'Fencing & Lawn', pos: [-2.2, 3.6, 8.8], target: [-3.2, 0.9, -1.5]},
};

const LIGHTING_PRESETS: Record<
  LightingPresetId,
  {
    label: string;
    sky: number;
    sunColor: number;
    sunIntensity: number;
    sunPos: [number, number, number];
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
  }
> = {
  morning: {
    label: 'Morning',
    sky: 0xe4e8e4,
    sunColor: 0xfff3de,
    sunIntensity: 1.95,
    sunPos: [12, 11, 7],
    hemiSky: 0xd9e8f5,
    hemiGround: 0x5c5346,
    hemiIntensity: 0.72,
  },
  midday: {
    label: 'Midday',
    sky: 0xe6eae7,
    sunColor: 0xfffaf0,
    sunIntensity: 2.2,
    sunPos: [6, 16, 8],
    hemiSky: 0xdbe9f6,
    hemiGround: 0x625a4e,
    hemiIntensity: 0.78,
  },
  afternoon: {
    label: 'Golden Hour',
    sky: 0xe3dfd6,
    sunColor: 0xffd7a3,
    sunIntensity: 2.15,
    sunPos: [-11, 8.5, 9],
    hemiSky: 0xcfdce8,
    hemiGround: 0x594a3d,
    hemiIntensity: 0.65,
  },
};

const PAVING_LABELS: Record<PavingOption, string> = {
  porcelain: 'Porcelain',
  'natural-stone': 'Natural Stone',
  brick: 'Brick',
  cobblestone: 'Cobblestone',
};

const DECKING_LABELS: Record<DeckingOption, string> = {
  timber: 'Timber',
  composite: 'Composite',
};

const FENCING_LABELS: Record<FencingOption, string> = {
  timber: 'Wooden Slats',
  composite: 'Composite',
  'wrought-iron': 'Wrought Iron',
};

const LAWN_LABELS: Record<LawnOption, string> = {
  natural: 'Natural Turf',
  artificial: 'Artificial Turf',
};

// Module-scope scratch vectors to guarantee zero GC allocations per frame
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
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

interface GardenVisualizer3DProps {
  onApplyCombinationToQuote: (summary: string) => void;
}

export function GardenVisualizer3D({
  onApplyCombinationToQuote,
}: GardenVisualizer3DProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);

  const [paving, setPaving] = useState<PavingOption>('porcelain');
  const [decking, setDecking] = useState<DeckingOption>('timber');
  const [fencing, setFencing] = useState<FencingOption>('timber');
  const [lawn, setLawn] = useState<LawnOption>('natural');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [lightingPreset, setLightingPreset] = useState<LightingPresetId>('morning');
  const [activeTab, setActiveTab] = useState<DockTab>('materials');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Refs bridging React UI state into the isolated WebGL scene without remounting
  const sceneApiRef = useRef<{
    applyPaving: (opt: PavingOption) => void;
    applyDecking: (opt: DeckingOption) => void;
    applyFencing: (opt: FencingOption) => void;
    applyLawn: (opt: LawnOption) => void;
    applyCamera: (preset: CameraPresetId) => void;
    applyLighting: (preset: LightingPresetId) => void;
    setActiveVisibility: (visible: boolean) => void;
  } | null>(null);

  // Lazy-activate when the user scrolls near the 3D section (saves mobile battery & startup CPU)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
          sceneApiRef.current?.setActiveVisibility(entry.isIntersecting);
        }
      },
      {rootMargin: '250px 0px', threshold: 0.01},
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Initialize Three.js WebGL scene once when first near viewport
  useEffect(() => {
    if (!isVisible) return;
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialLight = LIGHTING_PRESETS.morning;
    scene.background = new THREE.Color(initialLight.sky);
    scene.fog = new THREE.FogExp2(initialLight.sky, 0.022);

    // Mandatory Studio PBR reflections via RoomEnvironment + PMREMGenerator on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 120);
    const startPreset = CAMERA_PRESETS.overview;
    camera.position.set(...startPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...startPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.07;
    controls.minPolarAngle = 0.22;
    controls.minDistance = 6.0;
    controls.maxDistance = 24.0;
    controls.enablePan = false;
    controls.update();

    // Balanced Outdoor 3-Point Rig: Warm Key Sunlight + Cool Sky/Ground Hemisphere + Subtle Rim
    const hemiLight = new THREE.HemisphereLight(
      initialLight.hemiSky,
      initialLight.hemiGround,
      initialLight.hemiIntensity,
    );
    hemiLight.position.set(0, 24, 0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(
      initialLight.sunColor,
      initialLight.sunIntensity,
    );
    sunLight.position.set(...initialLight.sunPos);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 42;
    const d = 10.5;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xcfe0f0, 0.42);
    rimLight.position.set(-10, 7, -10);
    scene.add(rimLight);

    // Build Procedural Architectural Garden
    const contactShadowTex = createContactShadowTexture();
    const garden: GardenSceneHandles = buildArchitecturalGarden(
      scene,
      contactShadowTex,
    );

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const dynamicTextures: THREE.Texture[] = [contactShadowTex];

    const swapPair = (
      mat: THREE.MeshStandardMaterial,
      pair: ReturnType<typeof createPavingTextures>,
    ) => {
      if (mat.map) mat.map.dispose();
      if (mat.bumpMap) mat.bumpMap.dispose();
      mat.map = pair.map;
      mat.bumpMap = pair.bumpMap;
      mat.roughness = pair.roughness;
      mat.bumpScale = pair.bumpScale;
      mat.needsUpdate = true;
    };

    // Apply initial finishes
    swapPair(garden.patioSurfaceMat, createPavingTextures('porcelain', maxAnisotropy));
    swapPair(garden.deckSurfaceMat, createDeckingTextures('timber', maxAnisotropy));
    swapPair(garden.lawnSurfaceMat, createLawnTextures('natural', maxAnisotropy));
    swapPair(garden.fencePanelMat, createFenceTextures('timber', maxAnisotropy));

    // Pre-warm shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // On-demand coalesced rendering + software-WebGL fenceSync pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let activeInViewport = true;
    let disposed = false;

    let transitioningCamera = false;
    let lastTimestamp = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed || !activeInViewport) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
        lastTimestamp = now;

        let needsFollowUp = false;

        if (transitioningCamera) {
          if (isSoftwareGl) {
            camera.position.copy(_targetCamPos);
            controls.target.copy(_targetLookAt);
            transitioningCamera = false;
          } else {
            const lambda = 6.5;
            camera.position.x = THREE.MathUtils.damp(
              camera.position.x,
              _targetCamPos.x,
              lambda,
              dt,
            );
            camera.position.y = THREE.MathUtils.damp(
              camera.position.y,
              _targetCamPos.y,
              lambda,
              dt,
            );
            camera.position.z = THREE.MathUtils.damp(
              camera.position.z,
              _targetCamPos.z,
              lambda,
              dt,
            );
            controls.target.x = THREE.MathUtils.damp(
              controls.target.x,
              _targetLookAt.x,
              lambda,
              dt,
            );
            controls.target.y = THREE.MathUtils.damp(
              controls.target.y,
              _targetLookAt.y,
              lambda,
              dt,
            );
            controls.target.z = THREE.MathUtils.damp(
              controls.target.z,
              _targetLookAt.z,
              lambda,
              dt,
            );

            if (
              camera.position.distanceToSquared(_targetCamPos) < 0.002 &&
              controls.target.distanceToSquared(_targetLookAt) < 0.002
            ) {
              camera.position.copy(_targetCamPos);
              controls.target.copy(_targetLookAt);
              transitioningCamera = false;
            } else {
              needsFollowUp = true;
            }
          }
        }

        const dampingActive = controls.update();
        if (dampingActive && !isSoftwareGl) {
          needsFollowUp = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsFollowUp) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    // Cancel scripted preset transition the instant the user grabs OrbitControls
    const onControlsStart = () => {
      transitioningCamera = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      if (disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    // Expose live imperative mutators to React controls
    sceneApiRef.current = {
      applyPaving: (opt) => {
        swapPair(garden.patioSurfaceMat, createPavingTextures(opt, maxAnisotropy));
        requestRender();
      },
      applyDecking: (opt) => {
        swapPair(garden.deckSurfaceMat, createDeckingTextures(opt, maxAnisotropy));
        requestRender();
      },
      applyFencing: (opt) => {
        if (opt === 'wrought-iron') {
          garden.fenceSolidGroup.visible = false;
          garden.fenceIronGroup.visible = true;
        } else {
          garden.fenceIronGroup.visible = false;
          garden.fenceSolidGroup.visible = true;
          swapPair(garden.fencePanelMat, createFenceTextures(opt, maxAnisotropy));
        }
        requestRender();
      },
      applyLawn: (opt) => {
        swapPair(garden.lawnSurfaceMat, createLawnTextures(opt, maxAnisotropy));
        requestRender();
      },
      applyCamera: (preset) => {
        const cfg = CAMERA_PRESETS[preset];
        _targetCamPos.set(...cfg.pos);
        _targetLookAt.set(...cfg.target);
        transitioningCamera = true;
        lastTimestamp = performance.now();
        requestRender();
      },
      applyLighting: (preset) => {
        const cfg = LIGHTING_PRESETS[preset];
        scene.background = new THREE.Color(cfg.sky);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.setHex(cfg.sky);
        }
        sunLight.color.setHex(cfg.sunColor);
        sunLight.intensity = cfg.sunIntensity;
        sunLight.position.set(...cfg.sunPos);
        hemiLight.color.setHex(cfg.hemiSky);
        hemiLight.groundColor.setHex(cfg.hemiGround);
        hemiLight.intensity = cfg.hemiIntensity;
        requestRender();
      },
      setActiveVisibility: (vis) => {
        activeInViewport = vis;
        if (vis) requestRender();
      },
    };

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored,
      );
      if (garden.patioSurfaceMat.map) garden.patioSurfaceMat.map.dispose();
      if (garden.patioSurfaceMat.bumpMap) garden.patioSurfaceMat.bumpMap.dispose();
      if (garden.deckSurfaceMat.map) garden.deckSurfaceMat.map.dispose();
      if (garden.deckSurfaceMat.bumpMap) garden.deckSurfaceMat.bumpMap.dispose();
      if (garden.lawnSurfaceMat.map) garden.lawnSurfaceMat.map.dispose();
      if (garden.lawnSurfaceMat.bumpMap) garden.lawnSurfaceMat.bumpMap.dispose();
      if (garden.fencePanelMat.map) garden.fencePanelMat.map.dispose();
      if (garden.fencePanelMat.bumpMap) garden.fencePanelMat.bumpMap.dispose();
      dynamicTextures.forEach((t) => t.dispose());
      garden.disposables.forEach((d) => d.dispose());
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneApiRef.current = null;
    };
  }, [isVisible]);

  // Keyboard shortcut 'H' to toggle dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.key === 'h' || e.key === 'H') &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handlePavingChange = useCallback((opt: PavingOption) => {
    setPaving(opt);
    sceneApiRef.current?.applyPaving(opt);
  }, []);

  const handleDeckingChange = useCallback((opt: DeckingOption) => {
    setDecking(opt);
    sceneApiRef.current?.applyDecking(opt);
  }, []);

  const handleFencingChange = useCallback((opt: FencingOption) => {
    setFencing(opt);
    sceneApiRef.current?.applyFencing(opt);
  }, []);

  const handleLawnChange = useCallback((opt: LawnOption) => {
    setLawn(opt);
    sceneApiRef.current?.applyLawn(opt);
  }, []);

  const handleCameraChange = useCallback((preset: CameraPresetId) => {
    setCameraPreset(preset);
    sceneApiRef.current?.applyCamera(preset);
  }, []);

  const handleLightingChange = useCallback((preset: LightingPresetId) => {
    setLightingPreset(preset);
    sceneApiRef.current?.applyLighting(preset);
  }, []);

  const handleReset = useCallback(() => {
    handlePavingChange('porcelain');
    handleDeckingChange('timber');
    handleFencingChange('timber');
    handleLawnChange('natural');
    handleCameraChange('overview');
    handleLightingChange('morning');
  }, [
    handleCameraChange,
    handleDeckingChange,
    handleFencingChange,
    handleLawnChange,
    handleLightingChange,
    handlePavingChange,
  ]);

  const handleQuoteSelection = () => {
    const summary = `3D Concept Preview: ${PAVING_LABELS[paving]} paving, ${DECKING_LABELS[decking]} decking, ${FENCING_LABELS[fencing]} fencing, ${LAWN_LABELS[lawn]}`;
    onApplyCombinationToQuote(summary);
  };

  return (
    <section
      ref={sectionRef}
      id="visualiser"
      aria-labelledby="visualiser-heading"
      className="bg-[#131715] py-16 sm:py-22 lg:py-26 text-white"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <RevealSection className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#C3A87C]">
              Interactive 3D Concept Visualiser
            </p>
            <h2
              id="visualiser-heading"
              className="mt-2.5 font-display text-[clamp(1.75rem,3.2vw,2.65rem)] font-bold leading-[1.12] tracking-[-0.025em] text-white"
            >
              Preview How Materials Work Together in 3D.
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.65] text-[#D7D5CE]/82">
              Rotate the garden model and compare LDN’s listed paving, decking,
              fencing, and turf options before arranging a site assessment.
              Conceptual model for material planning—every real project is
              tailored on site.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleQuoteSelection}
              className="group inline-flex min-h-[46px] items-center gap-2 bg-[#1F4A37] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#275C45] whitespace-nowrap cursor-pointer"
            >
              <span>Quote This Material Combination</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </RevealSection>

        {/* Full-bleed Architectural 3D Viewport with Unified Collapsible Bottom Dock */}
        <div className="relative mt-8 sm:mt-10 h-[480px] sm:h-[560px] lg:h-[620px] w-full overflow-hidden border border-white/12 bg-[#DCE0DC]">
          {/* Dedicated isolated WebGL canvas container (zero sibling React re-render interference) */}
          <div
            ref={canvasMountRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            aria-label="Interactive 3D architectural garden visualiser — drag to orbit, pinch or scroll to zoom"
          />

          {/* Graceful fallback if WebGL is unavailable */}
          {webglFailed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1B211E] p-6 text-center">
              <p className="font-display text-lg font-semibold text-white">
                Interactive 3D preview is unavailable on this browser.
              </p>
              <p className="mt-2 max-w-md text-sm text-white/70">
                You can still explore all paving, fencing, turfing, decking, and
                planting options in the Services section below.
              </p>
            </div>
          )}

          {/* Top-Left Minimal Spec Bar (solid/rgba surface — never backdrop-filter over WebGL) */}
          <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-3">
            <div className="bg-[#131715]/88 px-3.5 py-2 text-[12px] text-[#ECEAE3] border border-white/10">
              <span className="font-medium text-white">
                {PAVING_LABELS[paving]}
              </span>
              <span className="mx-2 text-white/40">·</span>
              <span>{DECKING_LABELS[decking]} Deck</span>
              <span className="mx-2 text-white/40 hidden sm:inline">·</span>
              <span className="hidden sm:inline">{FENCING_LABELS[fencing]}</span>
              <span className="mx-2 text-white/40 hidden md:inline">·</span>
              <span className="hidden md:inline">{LAWN_LABELS[lawn]}</span>
            </div>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset 3D garden view and finishes"
              className="pointer-events-auto inline-flex h-9 items-center gap-1.5 bg-[#131715]/88 px-3 text-[12px] font-medium text-[#ECEAE3] border border-white/12 transition-colors hover:bg-[#131715] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>

          {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion, no backdrop-filter) */}
          <div
            className="absolute bottom-3 left-1/2 z-20 w-[min(920px,94%)] -translate-x-1/2 transition-transform duration-300"
            style={{
              transform: dockCollapsed
                ? 'translate(-50%, calc(100% - 34px))'
                : 'translate(-50%, 0)',
            }}
          >
            {/* Collapse / Expand Handle */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((c) => !c)}
                aria-expanded={!dockCollapsed}
                className="inline-flex h-8 items-center gap-1.5 bg-[#131715]/95 px-4 text-[12px] font-medium text-[#ECEAE3] border border-b-0 border-white/14 hover:bg-[#1B211E] cursor-pointer"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    <span>Show Controls</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span>Hide Controls</span>
                  </>
                )}
              </button>
            </div>

            {/* Dock Body */}
            <div className="border border-white/14 bg-[#131715]/95 p-3 sm:p-4 shadow-2xl">
              {/* Dock Category Tabs */}
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                <div className="flex items-center gap-1" role="tablist">
                  {(
                    [
                      ['materials', 'Materials'],
                      ['camera', 'Camera View'],
                      ['lighting', 'Sunlight'],
                    ] as const
                  ).map(([tabKey, label]) => (
                    <button
                      key={tabKey}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tabKey}
                      onClick={() => setActiveTab(tabKey)}
                      className={`px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        activeTab === tabKey
                          ? 'bg-[#1F4A37] text-white'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <span className="hidden md:inline text-[11.5px] text-white/50">
                  Drag to orbit · Scroll or pinch to zoom
                </span>
              </div>

              {/* Active Dock Tab Controls */}
              <div className="mt-3">
                {activeTab === 'materials' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Paving Selector */}
                    <div>
                      <p className="text-[11px] font-medium text-white/55 mb-1.5">
                        Paving Surface
                      </p>
                      <div className="grid grid-cols-2 gap-1">
                        {(Object.keys(PAVING_LABELS) as PavingOption[]).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handlePavingChange(opt)}
                            className={`px-2 py-1.5 text-[11.5px] font-medium text-left transition-colors truncate cursor-pointer ${
                              paving === opt
                                ? 'bg-white text-[#131715]'
                                : 'bg-white/8 text-white/80 hover:bg-white/15'
                            }`}
                          >
                            {PAVING_LABELS[opt]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Decking Selector */}
                    <div>
                      <p className="text-[11px] font-medium text-white/55 mb-1.5">
                        Decking Platform
                      </p>
                      <div className="grid grid-cols-2 gap-1">
                        {(Object.keys(DECKING_LABELS) as DeckingOption[]).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleDeckingChange(opt)}
                            className={`px-2 py-1.5 text-[11.5px] font-medium text-left transition-colors truncate cursor-pointer ${
                              decking === opt
                                ? 'bg-white text-[#131715]'
                                : 'bg-white/8 text-white/80 hover:bg-white/15'
                            }`}
                          >
                            {DECKING_LABELS[opt]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Fencing Selector */}
                    <div>
                      <p className="text-[11px] font-medium text-white/55 mb-1.5">
                        Boundary Fencing
                      </p>
                      <div className="grid grid-cols-3 gap-1">
                        {(Object.keys(FENCING_LABELS) as FencingOption[]).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleFencingChange(opt)}
                            className={`px-1.5 py-1.5 text-[11px] font-medium text-center transition-colors truncate cursor-pointer ${
                              fencing === opt
                                ? 'bg-white text-[#131715]'
                                : 'bg-white/8 text-white/80 hover:bg-white/15'
                            }`}
                          >
                            {opt === 'timber'
                              ? 'Wood'
                              : opt === 'composite'
                                ? 'Composite'
                                : 'Iron'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Lawn Selector */}
                    <div>
                      <p className="text-[11px] font-medium text-white/55 mb-1.5">
                        Lawn Finish
                      </p>
                      <div className="grid grid-cols-2 gap-1">
                        {(Object.keys(LAWN_LABELS) as LawnOption[]).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleLawnChange(opt)}
                            className={`px-2 py-1.5 text-[11.5px] font-medium text-left transition-colors truncate cursor-pointer ${
                              lawn === opt
                                ? 'bg-white text-[#131715]'
                                : 'bg-white/8 text-white/80 hover:bg-white/15'
                            }`}
                          >
                            {opt === 'natural' ? 'Natural' : 'Artificial'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'camera' && (
                  <div className="flex flex-wrap items-center gap-2">
                    {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleCameraChange(preset)}
                        className={`min-h-[38px] px-4 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          cameraPreset === preset
                            ? 'bg-white text-[#131715]'
                            : 'bg-white/8 text-white/80 hover:bg-white/15'
                        }`}
                      >
                        {CAMERA_PRESETS[preset].label}
                      </button>
                    ))}
                  </div>
                )}

                {activeTab === 'lighting' && (
                  <div className="flex flex-wrap items-center gap-2">
                    {(Object.keys(LIGHTING_PRESETS) as LightingPresetId[]).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleLightingChange(preset)}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 px-4 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          lightingPreset === preset
                            ? 'bg-white text-[#131715]'
                            : 'bg-white/8 text-white/80 hover:bg-white/15'
                        }`}
                      >
                        <Sun className="h-3.5 w-3.5" />
                        <span>{LIGHTING_PRESETS[preset].label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
