import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ensurePensForAnimals,
  getAnimalProduction,
  getPenBounds,
  getPenLevel,
  randomPenPoint,
} from '../game/animals';
import {
  findDefaultBuildingSpot,
  isBuildingPlacementValid,
  resolveBuildingState,
  snapBuildingCoord,
} from '../game/buildings';
import { getPlotGrowth } from '../game/crops';
import {
  findDefaultDecorSpot,
  getAutoConnectMask,
  isAutoConnectDecor,
  isDecorPlacementValid,
  snapDecorCoord,
} from '../game/decorations';
import {
  EXPANSION_QUADRANTS,
  getQuadrantCenterWorld,
  isQuadrantFullyUnlocked,
  STARTER_QUAD_ID,
} from '../game/expansion';
import { createDefaultHouse, FARMHOUSE_POS } from '../game/house';
import { MARKET_STALL_POS } from '../game/market';
import { NOTICE_BOARD_POS } from '../game/quests';
import { SEASON_THEMES, SeasonTheme } from '../game/seasons';
import {
  AnimalPenState,
  AnimalState,
  AnimalType,
  BuildingType,
  CropId,
  CropStage,
  DecorType,
  FarmAnimal,
  FarmBuilding,
  FarmDecoration,
  FarmPlot,
  GRID_SIZE,
  HouseConfig,
  PLOT_SPACING,
  PLOT_TILE_SIZE,
  PlotState,
  SkyMode,
  ToolId,
} from '../game/types';
import {
  AnimalBadgeTextures,
  AnimalRig,
  buildAnimalModel,
  createAnimalBadgeTextures,
} from './animals';
import {
  BuildingBadgeTextures,
  BuildingGhostHandle,
  BuildingRig,
  buildBuildingGhost,
  buildCraftingBuilding,
  createBuildingBadgeTextures,
} from './buildings';
import {
  buildDecorationModel,
  buildDecorGhost,
  DecorGhostHandle,
  DecorRig,
} from './decorations';
import { buildExpansionSign, ExpansionSignRig } from './expansionSigns';
import { buildFarmhouse, BuiltFarmhouse } from './farmhouse';
import { buildRoadsideMarketStall, MarketStallRig } from './marketStall';
import { buildNoticeBoard, NoticeBoardRig } from './noticeBoard';
import {
  buildCropMesh,
  buildHayBale,
  buildLockedStake,
  buildReadyHalo,
  buildRedBarnWithSilo,
  buildStylizedTree,
  buildWindmill,
} from './models';
import { buildSpeciesPen, BuiltSpeciesPen } from './pens';
import { createProceduralTextures, ProceduralTextureSet } from './textures';

export interface PlotHoverEvent {
  x: number;
  z: number;
  screenX: number;
  screenY: number;
}

export interface AnimalHoverEvent {
  animalId: string;
  screenX: number;
  screenY: number;
}

export interface BuildingHoverEvent {
  buildingId: string;
  screenX: number;
  screenY: number;
}

export interface PlacementStatusEvent {
  active: boolean;
  type: BuildingType | null;
  x: number;
  z: number;
  rotation: number;
  valid: boolean;
}

export interface StallHoverEvent {
  screenX: number;
  screenY: number;
}

export interface DecorPlacementStatusEvent {
  active: boolean;
  type: DecorType | null;
  movingId: string | null;
  x: number;
  z: number;
  rotation: number;
  valid: boolean;
  paintMode: boolean;
}

export interface FarmSceneCallbacks {
  onPlotClick: (x: number, z: number, screenPos: { x: number; y: number }) => void;
  onPlotHover?: (info: PlotHoverEvent | null) => void;
  onAnimalClick?: (animalId: string, screenPos: { x: number; y: number }) => void;
  onAnimalHover?: (info: AnimalHoverEvent | null) => void;
  onBuildingClick?: (buildingId: string, screenPos: { x: number; y: number }) => void;
  onBuildingHover?: (info: BuildingHoverEvent | null) => void;
  onStallClick?: () => void;
  onStallHover?: (info: StallHoverEvent | null) => void;
  onNoticeBoardClick?: () => void;
  onNoticeBoardHover?: (info: StallHoverEvent | null) => void;
  onHouseClick?: () => void;
  onPenClick?: (species: AnimalType) => void;
  onExpansionSignClick?: (quadrantId: string) => void;
  onDecorClick?: (decorId: string, screenPos: { x: number; y: number }) => void;
  onDecorPaintAt?: (type: DecorType, x: number, z: number, rotation: number) => void;
  onPlacementChange?: (status: PlacementStatusEvent) => void;
  onDecorPlacementChange?: (status: DecorPlacementStatusEvent) => void;
}

interface BuildingVisual {
  id: string;
  data: FarmBuilding;
  rig: BuildingRig;
  isCrafting: boolean;
  hasReady: boolean;
  popTimer: number;
  animPhase: number;
}

interface AnimalVisual {
  id: string;
  data: FarmAnimal;
  rig: AnimalRig;
  currentState: AnimalState;
  targetX: number;
  targetZ: number;
  pauseTimer: number;
  walkPhase: number;
  idlePhase: number;
  facingYaw: number;
  popTimer: number;
}

interface PlotVisual {
  x: number;
  z: number;
  key: string;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  baseTile: THREE.Mesh;
  soilMesh: THREE.Mesh;
  borderMesh: THREE.Mesh;
  stakeGroup: THREE.Group | null;
  cropGroup: THREE.Group | null;
  readyHalo: THREE.Group | null;
  currentUnlocked: boolean;
  currentState: PlotState;
  currentCropId: CropId | null;
  currentStage: CropStage | -1;
  popTimer: number;
  swayOffset: number;
}

interface ParticleItem {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
}

interface SmokePuff {
  mesh: THREE.Mesh;
  origin: THREE.Vector3;
  age: number;
  maxAge: number;
  driftX: number;
  driftZ: number;
}

const _vec3 = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _mouse = new THREE.Vector2();
const _skyColorDay = new THREE.Color();
const _skyColorGold = new THREE.Color();
const _skyColorNight = new THREE.Color();
const _fogColorDay = new THREE.Color();
const _fogColorGold = new THREE.Color();
const _fogColorNight = new THREE.Color();
const _sunColorDay = new THREE.Color();
const _sunColorGold = new THREE.Color();
const _sunColorNight = new THREE.Color();
const _tmpColor = new THREE.Color();

function plotKey(x: number, z: number): string {
  return `${x}_${z}`;
}

export function gridToWorld(x: number, z: number): { wx: number; wz: number } {
  const half = (GRID_SIZE - 1) / 2;
  return {
    wx: (x - half) * PLOT_SPACING,
    wz: (z - half) * PLOT_SPACING,
  };
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class FarmSceneManager {
  private container: HTMLElement;
  private callbacks: FarmSceneCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private textures: ProceduralTextureSet;
  private raycaster = new THREE.Raycaster();

  private plotVisuals = new Map<string, PlotVisual>();
  private animalVisuals = new Map<string, AnimalVisual>();
  private animalHitMeshes: THREE.Mesh[] = [];
  private animalBadgeTextures: AnimalBadgeTextures;
  private buildingVisuals = new Map<string, BuildingVisual>();
  private buildingHitMeshes: THREE.Mesh[] = [];
  private buildingBadgeTextures: BuildingBadgeTextures;
  private marketStall: MarketStallRig | null = null;
  private hoveringStall = false;
  private noticeBoard: NoticeBoardRig | null = null;
  private hoveringBoard = false;
  private expansionSigns = new Map<string, ExpansionSignRig>();
  private expansionRopes = new Map<string, THREE.Group>();
  private expansionHitMeshes: THREE.Mesh[] = [];
  private decorVisuals = new Map<string, { data: FarmDecoration; rig: DecorRig }>();
  private decorHitMeshes: THREE.Mesh[] = [];
  private latestDecor: FarmDecoration[] = [];
  private decorEditMode = false;
  private decorPlaceType: DecorType | null = null;
  private movingDecorId: string | null = null;
  private decorPlaceGhost: DecorGhostHandle | null = null;
  private decorPlacePos = { x: -4, z: 32 };
  private decorPlaceRotation = 0;
  private decorPlaceValid = true;
  private decorPaintMode = false;
  private isDecorDraggingPaint = false;
  private lastPaintedTileKey = '';
  private skyMode: SkyMode = 'day';
  private skyTime = 0; // 0 = day, 0.5 = golden, 1 = night
  private autoCyclePhase = 0.08;
  private skyMat: THREE.MeshBasicMaterial | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;
  private sunLight: THREE.DirectionalLight | null = null;
  private fillLight: THREE.DirectionalLight | null = null;
  private windowMats: THREE.MeshStandardMaterial[] = [];
  private latestBuildings: FarmBuilding[] = [];
  private latestAnimals: FarmAnimal[] = [];
  private latestPens: Record<string, AnimalPenState> = {};
  private penVisuals = new Map<string, BuiltSpeciesPen>();
  private penHitMeshes: THREE.Mesh[] = [];
  private latestHouse: HouseConfig = createDefaultHouse();
  private houseVisual: BuiltFarmhouse | null = null;
  private houseIsNight = false;
  private currentSeason: SeasonTheme = SEASON_THEMES.christmas;
  private groundMat: THREE.MeshStandardMaterial | null = null;
  private fieldPadMat: THREE.MeshStandardMaterial | null = null;
  private seasonalPropsGroup = new THREE.Group();
  private seasonalPoints: THREE.Points | null = null;
  private seasonalPointsVel: Float32Array | null = null;
  private sharedRopeMat = new THREE.MeshStandardMaterial({ color: 0xc2a470, roughness: 0.92 });
  private sharedPostMat = new THREE.MeshStandardMaterial({ color: 0x7a5130, roughness: 0.9 });
  private sharedRopePostGeo = new THREE.CylinderGeometry(0.06, 0.075, 0.62, 6);
  private sharedRopeRailXGeo = new THREE.BoxGeometry((4 * PLOT_SPACING) - 0.28, 0.055, 0.055);
  private sharedRopeRailZGeo = new THREE.BoxGeometry(0.055, 0.055, (4 * PLOT_SPACING) - 0.28);
  private instancedFencePosts: THREE.InstancedMesh | null = null;
  private instancedFenceRails: THREE.InstancedMesh | null = null;
  private instancedGrassTufts: THREE.InstancedMesh | null = null;
  private grassTuftMat: THREE.MeshStandardMaterial | null = null;
  private placementType: BuildingType | null = null;
  private placementGhost: BuildingGhostHandle | null = null;
  private placementPos = { x: -6, z: 34 };
  private placementRotation = 0; // degrees
  private placementValid = true;
  private placementGridGroup: THREE.Group | null = null;
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private hitMeshes: THREE.Mesh[] = [];
  private latestPlots: FarmPlot[] = [];
  private hoveredKey: string | null = null;
  private hoveredAnimalId: string | null = null;
  private hoveredBuildingId: string | null = null;
  private activeTool: ToolId = 'select';
  private welcomeMode = true;
  private cameraResetting = false;
  private defaultTarget = new THREE.Vector3(0, 0, 2.0);
  private defaultCameraPos = new THREE.Vector3(0, 38, 54);
  private orbitAngle = 0.55;

  private hoverFrame: THREE.Mesh;
  private hoverMat: THREE.MeshBasicMaterial;
  private windmillBlades: THREE.Group | null = null;
  private pondWaterMat: THREE.MeshStandardMaterial | null = null;
  private swayingTrees: Array<{
    group: THREE.Group;
    variant: 'oak' | 'pine' | 'blossom';
    foliageMats: THREE.MeshStandardMaterial[];
    phase: number;
    speed: number;
    amp: number;
  }> = [];
  private clouds: Array<{ group: THREE.Group; speed: number; limit: number }> = [];
  private smokePuffs: SmokePuff[] = [];
  private particles: ParticleItem[] = [];
  private particleGeo = new THREE.OctahedronGeometry(0.11, 0);

  private sharedMats: {
    unlockedGrass: THREE.MeshStandardMaterial;
    lockedGrass: THREE.MeshStandardMaterial;
    plowedSoil: THREE.MeshStandardMaterial;
    wateredSoil: THREE.MeshStandardMaterial;
    unlockedBorder: THREE.MeshBasicMaterial;
    lockedBorder: THREE.MeshBasicMaterial;
    hitInvisible: THREE.MeshBasicMaterial;
  };

  private sharedGeos: {
    tile: THREE.BoxGeometry;
    soil: THREE.BoxGeometry;
    border: THREE.RingGeometry;
    hit: THREE.PlaneGeometry;
  };

  private frameId = 0;
  private disposed = false;
  private lastTime = 0;
  private elapsed = 0;
  private lastHoverRaycast = 0;
  private pointerDownPos = { x: 0, y: 0, time: 0, pointerId: -1 };
  private activePointers = new Set<number>();

  private resizeObserver: ResizeObserver | null = null;

  constructor(container: HTMLElement, callbacks: FarmSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xcce7f6);
    this.scene.fog = new THREE.Fog(0xd8eef9, 95, 250);

    // Studio/Daylight procedural environment map for realistic PBR reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.textures = createProceduralTextures(this.renderer);
    this.animalBadgeTextures = createAnimalBadgeTextures();
    this.buildingBadgeTextures = createBuildingBadgeTextures();

    this.sharedMats = {
      unlockedGrass: new THREE.MeshStandardMaterial({ color: 0x89c452, roughness: 0.9 }),
      lockedGrass: new THREE.MeshStandardMaterial({
        color: 0x678350,
        roughness: 0.96,
        transparent: true,
        opacity: 0.56,
      }),
      plowedSoil: new THREE.MeshStandardMaterial({
        map: this.textures.plowedSoil,
        color: 0xffffff,
        roughness: 0.94,
      }),
      wateredSoil: new THREE.MeshStandardMaterial({
        map: this.textures.wateredSoil,
        color: 0xffffff,
        roughness: 0.42,
        metalness: 0.06,
      }),
      unlockedBorder: new THREE.MeshBasicMaterial({
        color: 0x629639,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
      }),
      lockedBorder: new THREE.MeshBasicMaterial({
        color: 0x4f6d3d,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
      }),
      hitInvisible: new THREE.MeshBasicMaterial({ visible: false }),
    };

    this.sharedGeos = {
      tile: new THREE.BoxGeometry(PLOT_TILE_SIZE, 0.08, PLOT_TILE_SIZE),
      soil: new THREE.BoxGeometry(PLOT_TILE_SIZE - 0.12, 0.12, PLOT_TILE_SIZE - 0.12),
      border: new THREE.RingGeometry(PLOT_TILE_SIZE * 0.66, PLOT_TILE_SIZE * 0.72, 4),
      hit: new THREE.PlaneGeometry(PLOT_SPACING * 0.98, PLOT_SPACING * 0.98),
    };
    this.sharedGeos.border.rotateX(-Math.PI / 2);
    this.sharedGeos.border.rotateY(Math.PI / 4);
    this.sharedGeos.hit.rotateX(-Math.PI / 2);

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 480);
    this.camera.position.copy(this.defaultCameraPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.075;
    this.controls.screenSpacePanning = false;
    this.controls.minPolarAngle = 0.34;
    this.controls.maxPolarAngle = Math.PI * 0.41;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 112;
    this.controls.panSpeed = 1.05;
    this.controls.rotateSpeed = 0.65;
    this.controls.zoomSpeed = 0.9;
    this.controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE,
    };
    this.controls.touches = {
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    this.controls.target.copy(this.defaultTarget);
    this.controls.enabled = false; // enabled after welcome screen
    this.controls.addEventListener('start', () => {
      this.cameraResetting = false;
    });

    // Hover highlight square frame
    this.hoverMat = new THREE.MeshBasicMaterial({
      color: 0xffd147,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const frameGeo = new THREE.RingGeometry(PLOT_TILE_SIZE * 0.69, PLOT_TILE_SIZE * 0.78, 4);
    frameGeo.rotateX(-Math.PI / 2);
    frameGeo.rotateY(Math.PI / 4);
    this.hoverFrame = new THREE.Mesh(frameGeo, this.hoverMat);
    this.hoverFrame.visible = false;
    this.hoverFrame.position.y = 0.14;
    this.scene.add(this.hoverFrame);

    this.setupLightingAndSky();
    this.buildEnvironment();
    this.buildPlotGrid();
    this.buildPlacementGridOverlay();
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.lastTime = performance.now();
    this.tick();
  }

  private setupLightingAndSky(): void {
    // Gradient sky dome (tinted smoothly during Golden Hour, Night & Seasons)
    const skyGeo = new THREE.SphereGeometry(290, 24, 16);
    const skyMat = new THREE.MeshBasicMaterial({
      map: this.textures.skyGradient,
      color: new THREE.Color(0xffffff),
      side: THREE.BackSide,
      fog: false,
    });
    this.skyMat = skyMat;
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Bright sunlit hemisphere light (cool sky fill, warm meadow bounce)
    const hemi = new THREE.HemisphereLight(0xaad9ff, 0x82ab48, 0.95);
    hemi.position.set(0, 60, 0);
    this.hemiLight = hemi;
    this.scene.add(hemi);

    // Warm golden directional sunlight with soft shadows
    const sun = new THREE.DirectionalLight(0xfff2d2, 2.05);
    sun.position.set(36, 52, 30);
    sun.castShadow = !this.isSoftwareGl;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 6;
    sun.shadow.camera.far = 175;
    const d = 66;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
    this.sunLight = sun;
    this.scene.add(sun);

    // Gentle cool backlight for crisp low-poly silhouette separation
    const fill = new THREE.DirectionalLight(0xd4eeff, 0.42);
    fill.position.set(-20, 14, -22);
    this.fillLight = fill;
    this.scene.add(fill);
  }

  private buildEnvironment(): void {
    // Rolling grass ground plane extending into horizon fog (32x32 mega-world)
    const groundGeo = new THREE.PlaneGeometry(480, 480, 34, 34);
    groundGeo.rotateX(-Math.PI / 2);
    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const gx = pos.getX(i);
      const gz = pos.getZ(i);
      const dist = Math.hypot(gx, gz);
      if (dist > 64) {
        const wave =
          Math.sin(gx * 0.042) * Math.cos(gz * 0.038) * 3.8 +
          Math.sin((gx + gz) * 0.025) * 2.4;
        const blend = Math.min(1, (dist - 64) / 42);
        pos.setY(i, Math.max(-0.2, wave * blend));
      }
    }
    groundGeo.computeVertexNormals();
    const groundMat = new THREE.MeshStandardMaterial({
      map: this.textures.grass,
      color: 0xffffff,
      roughness: 0.96,
      metalness: 0,
    });
    this.groundMat = groundMat;
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Subtle meadow soil pad under the 32x32 farm field
    const fieldWidth = GRID_SIZE * PLOT_SPACING + 1.1;
    const fieldPadMat = new THREE.MeshStandardMaterial({ color: 0x73ad46, roughness: 0.95 });
    this.fieldPadMat = fieldPadMat;
    const fieldPad = new THREE.Mesh(
      new THREE.BoxGeometry(fieldWidth, 0.05, fieldWidth),
      fieldPadMat,
    );
    fieldPad.position.set(0, 0.015, 0);
    fieldPad.receiveShadow = true;
    this.scene.add(fieldPad);

    // Cozy dirt paths connecting south gate -> 32x32 farm -> barn -> farmhouse & west pens
    const pathMat = new THREE.MeshStandardMaterial({
      map: this.textures.dirtPath,
      color: 0xffffff,
      roughness: 0.96,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const mainPath = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 20.5), pathMat);
    mainPath.rotation.x = -Math.PI / 2;
    mainPath.position.set(0, 0.032, 38.6);
    mainPath.receiveShadow = true;
    this.scene.add(mainPath);

    const northPath = new THREE.Mesh(new THREE.PlaneGeometry(52, 3.0), pathMat);
    northPath.rotation.x = -Math.PI / 2;
    northPath.position.set(0, 0.034, -31.2);
    northPath.receiveShadow = true;
    this.scene.add(northPath);

    const northConnector = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.0), pathMat);
    northConnector.rotation.x = -Math.PI / 2;
    northConnector.position.set(0, 0.034, -29.8);
    northConnector.receiveShadow = true;
    this.scene.add(northConnector);

    const westPenAvenue = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 58), pathMat);
    westPenAvenue.rotation.x = -Math.PI / 2;
    westPenAvenue.position.set(-29.7, 0.03, 0);
    westPenAvenue.receiveShadow = true;
    this.scene.add(westPenAvenue);

    // Red Barn + Silo (North Estate West)
    const barn = buildRedBarnWithSilo(this.textures);
    barn.position.set(-14.0, 0, -36.0);
    barn.rotation.y = 0.14;
    this.scene.add(barn);
    if (Array.isArray(barn.userData.windowMats)) {
      this.windowMats.push(...(barn.userData.windowMats as THREE.MeshStandardMaterial[]));
    }

    // Customizable & Upgradeable 5-Tier Farmhouse (North Estate East)
    this.syncHouse(this.latestHouse);

    // Chimney smoke puffs above farmhouse
    const smokeGeo = new THREE.IcosahedronGeometry(0.32, 0);
    const smokeOrigin = new THREE.Vector3(FARMHOUSE_POS.x + 1.85, 5.4, FARMHOUSE_POS.z - 0.7);
    for (let i = 0; i < 6; i += 1) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xf6f6f0, transparent: true, opacity: 0.48 });
      const puff = new THREE.Mesh(smokeGeo, mat);
      puff.position.copy(smokeOrigin);
      this.scene.add(puff);
      this.smokePuffs.push({
        mesh: puff,
        origin: smokeOrigin.clone(),
        age: i * 0.65,
        maxAge: 3.9,
        driftX: 0.35 + (i % 2) * 0.18,
        driftZ: -0.22 - (i % 3) * 0.1,
      });
    }

    // Windmill (between barn and farmhouse)
    const { group: windmill, blades } = buildWindmill(this.textures);
    windmill.position.set(0, 0, -38.5);
    windmill.rotation.y = 0.08;
    this.windmillBlades = blades;
    this.scene.add(windmill);

    // Golden Hay Bales near the barn
    [
      [-22.2, -32.2, 0.3],
      [-21.1, -33.0, 1.1],
      [-21.6, -31.7, 0.8],
    ].forEach(([bx, bz, ry], idx) => {
      const bale = buildHayBale();
      bale.position.set(bx, idx === 2 ? 0.92 : 0, bz);
      bale.rotation.y = ry;
      this.scene.add(bale);
    });

    // Scenic East Pond & Dock
    this.buildPond(38.5, -2.0);

    // Dedicated Species Pens (populated dynamically via syncPens)
    this.syncPens(this.latestPens, this.latestAnimals);

    // Roadside Market Stall near the south promenade gate
    const stall = buildRoadsideMarketStall(this.textures);
    stall.group.position.set(MARKET_STALL_POS.x, 0, MARKET_STALL_POS.z);
    stall.group.rotation.y = -0.14;
    this.scene.add(stall.group);
    this.marketStall = stall;

    // Town Orders & Daily Quests Notice Board near the farmhouse/north path
    const board = buildNoticeBoard(this.textures);
    board.group.position.set(NOTICE_BOARD_POS.x, 0, NOTICE_BOARD_POS.z);
    board.group.rotation.y = -0.12;
    this.scene.add(board.group);
    this.noticeBoard = board;

    // Instanced Wooden Perimeter Fence & Entry Gate + Meadow Grass Tufts
    this.buildPerimeterFence();
    this.buildInstancedGrassTufts();

    // Stylized Swaying Trees framing the massive 32x32 mega-farm
    const treePlacements: Array<{ x: number; z: number; variant: 'oak' | 'pine' | 'blossom'; scale: number }> = [
      { x: -58.5, z: -38.5, variant: 'pine', scale: 1.4 },
      { x: -59.5, z: -20.0, variant: 'oak', scale: 1.3 },
      { x: -60.2, z: -2.0, variant: 'blossom', scale: 1.2 },
      { x: -59.5, z: 16.5, variant: 'oak', scale: 1.32 },
      { x: -58.5, z: 36.8, variant: 'pine', scale: 1.35 },
      { x: -42.5, z: 53.0, variant: 'oak', scale: 1.26 },
      { x: -24.5, z: 53.4, variant: 'blossom', scale: 1.18 },
      { x: -9.5, z: 53.2, variant: 'oak', scale: 1.15 },
      { x: 9.5, z: 53.2, variant: 'blossom', scale: 1.16 },
      { x: 26.5, z: 53.4, variant: 'oak', scale: 1.28 },
      { x: 46.5, z: 52.8, variant: 'pine', scale: 1.34 },
      { x: 58.8, z: 38.0, variant: 'oak', scale: 1.28 },
      { x: 59.6, z: 18.0, variant: 'pine', scale: 1.38 },
      { x: 59.0, z: -4.0, variant: 'oak', scale: 1.25 },
      { x: 58.2, z: -26.0, variant: 'blossom', scale: 1.22 },
      { x: 55.5, z: -48.5, variant: 'pine', scale: 1.42 },
      { x: 38.0, z: -52.5, variant: 'oak', scale: 1.3 },
      { x: 18.0, z: -52.8, variant: 'pine', scale: 1.38 },
      { x: -4.0, z: -53.2, variant: 'oak', scale: 1.3 },
      { x: -24.0, z: -52.5, variant: 'pine', scale: 1.4 },
      { x: -44.0, z: -51.5, variant: 'oak', scale: 1.28 },
      { x: -64.0, z: 8.5, variant: 'pine', scale: 1.42 },
      { x: 64.5, z: 8.0, variant: 'oak', scale: 1.38 },
      { x: 64.0, z: -15.5, variant: 'pine', scale: 1.45 },
    ];
    treePlacements.forEach((tp, idx) => {
      const tree = buildStylizedTree(tp.variant, idx + 1, this.textures);
      tree.position.set(tp.x, 0, tp.z);
      tree.scale.setScalar(tp.scale);
      tree.rotation.y = idx * 0.85;
      this.scene.add(tree);
      const foliageMats: THREE.MeshStandardMaterial[] = [];
      tree.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          if (m.geometry instanceof THREE.ConeGeometry || m.geometry instanceof THREE.IcosahedronGeometry) {
            if (m.material instanceof THREE.MeshStandardMaterial) {
              foliageMats.push(m.material);
            }
          }
        }
      });
      this.swayingTrees.push({
        group: tree,
        variant: tp.variant,
        foliageMats,
        phase: idx * 1.17,
        speed: 0.85 + (idx % 4) * 0.16,
        amp: 0.018 + (idx % 3) * 0.008,
      });
    });

    // Seasonal Props Container (Christmas Pine, Halloween Pumpkins, Sunflowers, etc.)
    this.scene.add(this.seasonalPropsGroup);
    this.setSeason(this.currentSeason);

    // Cheerful wildflower clusters scattered around the outer meadow
    const flowerPalette = [0xf7d447, 0xf2798f, 0xffffff, 0x8cc8f7];
    for (let i = 0; i < 30; i += 1) {
      const angle = (i / 30) * Math.PI * 2;
      const dist = 56.5 + (i % 3) * 3.8;
      const fx = Math.cos(angle) * dist;
      const fz = Math.sin(angle) * dist;
      if (Math.abs(fx) < 4.5 && fz > 40) continue; // keep south gate path clear
      const cluster = new THREE.Group();
      for (let p = 0; p < 3; p += 1) {
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.035, 0.24, 4),
          new THREE.MeshStandardMaterial({ color: 0x4b933b, roughness: 0.85 }),
        );
        stem.position.set((p - 1) * 0.22, 0.12, (p % 2) * 0.18);
        cluster.add(stem);
        const bloom = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.11, 0),
          new THREE.MeshStandardMaterial({ color: flowerPalette[(i + p) % flowerPalette.length], roughness: 0.72 }),
        );
        bloom.position.set((p - 1) * 0.22, 0.26, (p % 2) * 0.18);
        cluster.add(bloom);
      }
      cluster.position.set(fx, 0, fz);
      this.scene.add(cluster);
    }

    // Drifting low-poly clouds
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, emissive: 0xeef6fc, emissiveIntensity: 0.2 });
    for (let i = 0; i < 9; i += 1) {
      const cloud = new THREE.Group();
      [
        [0, 0, 0, 2.6],
        [2.2, -0.35, 0.2, 1.8],
        [-2.1, -0.25, -0.3, 1.9],
        [0.8, 0.7, -0.2, 1.5],
      ].forEach(([cx, cy, cz, r]) => {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cloudMat);
        puff.position.set(cx, cy, cz);
        puff.scale.set(1.2, 0.68, 0.95);
        cloud.add(puff);
      });
      cloud.position.set(-72 + i * 19, 34 + (i % 3) * 5, -52 + (i % 4) * 26);
      cloud.scale.setScalar(1.0 + (i % 3) * 0.38);
      this.scene.add(cloud);
      this.clouds.push({ group: cloud, speed: 0.8 + (i % 3) * 0.3, limit: 92 });
    }
  }

  private buildPond(cx: number, cz: number): void {
    const pondGroup = new THREE.Group();
    pondGroup.position.set(cx, 0, cz);

    // Sandy/earthy outer bank ring
    const bankMat = new THREE.MeshStandardMaterial({ color: 0xbfa379, roughness: 0.94 });
    const bank = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.9, 0.14, 16), bankMat);
    bank.scale.set(0.9, 1, 1.25);
    bank.position.y = 0.02;
    bank.receiveShadow = true;
    pondGroup.add(bank);

    // Animated shimmering water surface
    this.pondWaterMat = new THREE.MeshStandardMaterial({
      map: this.textures.pondCaustics,
      color: 0x7cd8f5,
      roughness: 0.16,
      metalness: 0.24,
      transparent: true,
      opacity: 0.9,
    });
    const water = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.85, 0.08, 18), this.pondWaterMat);
    water.scale.set(0.88, 1, 1.22);
    water.position.y = 0.08;
    water.receiveShadow = true;
    pondGroup.add(water);

    // Smooth bank boulders
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x8e928f, roughness: 0.88, flatShading: true });
    const rockAngles = [0.2, 0.8, 1.5, 2.3, 3.1, 4.2, 5.1, 5.8];
    rockAngles.forEach((a, i) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 + (i % 3) * 0.18, 0), rockMat);
      rock.position.set(Math.cos(a) * 3.5, 0.2, Math.sin(a) * 4.75);
      rock.scale.set(1.2, 0.65, 1.0);
      rock.rotation.y = a;
      rock.castShadow = true;
      rock.receiveShadow = true;
      pondGroup.add(rock);
    });

    // Small wooden fishing dock extending from the west edge
    const woodMat = new THREE.MeshStandardMaterial({ map: this.textures.woodPlank, color: 0xffffff, roughness: 0.84 });
    const dockDeck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 1.45), woodMat);
    dockDeck.position.set(-3.15, 0.34, -0.3);
    dockDeck.castShadow = true;
    dockDeck.receiveShadow = true;
    pondGroup.add(dockDeck);
    [
      [-3.8, -0.88],
      [-3.8, 0.28],
      [-2.35, -0.88],
      [-2.35, 0.28],
    ].forEach(([px, pz]) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.85, 6), woodMat);
      piling.position.set(px, 0.22, pz);
      piling.castShadow = true;
      pondGroup.add(piling);
    });

    // Lily pads & lotus flowers
    const padMat = new THREE.MeshStandardMaterial({ color: 0x3b9640, roughness: 0.72 });
    const lotusMat = new THREE.MeshStandardMaterial({ color: 0xfadce4, roughness: 0.62 });
    [
      [0.8, 1.2, 0.48, true],
      [-0.6, 2.1, 0.42, false],
      [1.4, -1.6, 0.5, true],
      [0.2, -2.5, 0.38, false],
    ].forEach(([lx, lz, r, hasFlower]) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(r as number, r as number, 0.04, 12, 1, false, 0.2, Math.PI * 1.85), padMat);
      pad.position.set(lx as number, 0.14, lz as number);
      pondGroup.add(pad);
      if (hasFlower) {
        const flower = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), lotusMat);
        flower.position.set(lx as number, 0.22, lz as number);
        pondGroup.add(flower);
      }
    });

    this.scene.add(pondGroup);
  }

  private buildPerimeterFence(): void {
    const segLen = 2.6;
    const minX = -54.5;
    const maxX = 54.5;
    const minZ = -47.5;
    const maxZ = 48.5;

    const postMatrices: THREE.Matrix4[] = [];
    const railMatrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    const pushSegment = (cx: number, cz: number, rotY: number) => {
      const dx = Math.cos(rotY) * (segLen * 0.5);
      const dz = -Math.sin(rotY) * (segLen * 0.5);
      // Left post
      dummy.position.set(cx - dx, 0.58, cz - dz);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postMatrices.push(dummy.matrix.clone());

      // Upper & lower horizontal rails
      [0.42, 0.84].forEach((ry) => {
        dummy.position.set(cx, ry, cz);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        railMatrices.push(dummy.matrix.clone());
      });
    };

    // South fence with gate opening
    for (let x = minX; x < maxX; x += segLen) {
      const midX = x + segLen / 2;
      if (Math.abs(midX) < 2.6) continue;
      pushSegment(midX, maxZ, 0);
    }
    // North fence behind barn/house
    for (let x = minX; x < maxX; x += segLen) {
      pushSegment(x + segLen / 2, minZ, 0);
    }
    // West fence behind animal pens
    for (let z = minZ; z < maxZ; z += segLen) {
      pushSegment(minX, z + segLen / 2, Math.PI / 2);
    }
    // East fence
    for (let z = minZ; z < maxZ; z += segLen) {
      pushSegment(maxX, z + segLen / 2, Math.PI / 2);
    }

    const postGeo = new THREE.BoxGeometry(0.2, 1.16, 0.2);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x996d42, roughness: 0.86 });
    const railGeo = new THREE.BoxGeometry(segLen + 0.08, 0.14, 0.1);
    const railMat = new THREE.MeshStandardMaterial({ color: 0xb98b5b, roughness: 0.84 });

    const postInst = new THREE.InstancedMesh(postGeo, postMat, postMatrices.length);
    postInst.castShadow = !this.isSoftwareGl;
    postInst.receiveShadow = true;
    postMatrices.forEach((m, idx) => postInst.setMatrixAt(idx, m));
    postInst.instanceMatrix.needsUpdate = true;
    this.instancedFencePosts = postInst;
    this.scene.add(postInst);

    const railInst = new THREE.InstancedMesh(railGeo, railMat, railMatrices.length);
    railInst.castShadow = !this.isSoftwareGl;
    railInst.receiveShadow = true;
    railMatrices.forEach((m, idx) => railInst.setMatrixAt(idx, m));
    railInst.instanceMatrix.needsUpdate = true;
    this.instancedFenceRails = railInst;
    this.scene.add(railInst);

    // Front gate arch posts
    const gateWood = new THREE.MeshStandardMaterial({ color: 0x8f6239, roughness: 0.84 });
    [-2.55, 2.55].forEach((gx) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.8, 0.36), gateWood);
      post.position.set(gx, 1.4, maxZ);
      post.castShadow = true;
      this.scene.add(post);
    });
    const archBar = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.26, 0.28), gateWood);
    archBar.position.set(0, 2.75, maxZ);
    archBar.castShadow = true;
    this.scene.add(archBar);
  }

  private buildInstancedGrassTufts(): void {
    const count = 260;
    const tuftGeo = new THREE.ConeGeometry(0.22, 0.52, 4);
    tuftGeo.translate(0, 0.26, 0);
    const tuftMat = new THREE.MeshStandardMaterial({
      color: 0x62a840,
      roughness: 0.9,
      flatShading: true,
    });
    this.grassTuftMat = tuftMat;
    const inst = new THREE.InstancedMesh(tuftGeo, tuftMat, count);
    inst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    let placed = 0;
    for (let i = 0; i < count * 2 && placed < count; i += 1) {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 57 + ((i * 19.7) % 34);
      const tx = Math.cos(angle) * radius;
      const tz = Math.sin(angle) * radius;
      if (Math.abs(tx) < 5 && tz > 40) continue;
      dummy.position.set(tx, 0, tz);
      dummy.rotation.set(0, (i * 1.1) % (Math.PI * 2), ((i % 5) - 2) * 0.06);
      const sc = 0.75 + (i % 4) * 0.22;
      dummy.scale.set(sc, sc * (0.9 + (i % 3) * 0.25), sc);
      dummy.updateMatrix();
      inst.setMatrixAt(placed, dummy.matrix);
      placed += 1;
    }
    inst.count = placed;
    inst.instanceMatrix.needsUpdate = true;
    this.instancedGrassTufts = inst;
    this.scene.add(inst);
  }

  private buildPlacementGridOverlay(): void {
    const group = new THREE.Group();
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.26,
    });
    const points: number[] = [];
    const y = 0.06;
    // South crafting promenade (z: 30..44, x: -28..48)
    for (let x = -28; x <= 48; x += 2) {
      points.push(x, y, 30, x, y, 44);
    }
    for (let z = 30; z <= 44; z += 2) {
      points.push(-28, y, z, -2, y, z);
      points.push(2, y, z, 48, y, z);
    }
    // East yard (x: 31..48, z: -26..30)
    for (let x = 31; x <= 48; x += 2) {
      points.push(x, y, -26, x, y, 30);
    }
    for (let z = -26; z <= 30; z += 2) {
      points.push(31, y, z, 48, y, z);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    group.add(new THREE.LineSegments(geo, lineMat));
    group.visible = false;
    this.placementGridGroup = group;
    this.scene.add(group);
  }

  private buildPlotGrid(): void {
    const gridGroup = new THREE.Group();
    for (let z = 0; z < GRID_SIZE; z += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        const key = plotKey(x, z);
        const { wx, wz } = gridToWorld(x, z);

        const group = new THREE.Group();
        group.position.set(wx, 0.04, wz);

        const baseTile = new THREE.Mesh(this.sharedGeos.tile, this.sharedMats.lockedGrass);
        baseTile.position.y = 0.04;
        baseTile.receiveShadow = true;
        group.add(baseTile);

        const soilMesh = new THREE.Mesh(this.sharedGeos.soil, this.sharedMats.plowedSoil);
        soilMesh.position.y = 0.06;
        soilMesh.visible = false;
        soilMesh.receiveShadow = true;
        group.add(soilMesh);

        const borderMesh = new THREE.Mesh(this.sharedGeos.border, this.sharedMats.lockedBorder);
        borderMesh.position.y = 0.088;
        group.add(borderMesh);

        const hitMesh = new THREE.Mesh(this.sharedGeos.hit, this.sharedMats.hitInvisible);
        hitMesh.position.y = 0.12;
        hitMesh.userData = { plotX: x, plotZ: z, plotKey: key };
        group.add(hitMesh);
        this.hitMeshes.push(hitMesh);

        const stakeGroup = buildLockedStake();
        stakeGroup.position.set(0.45, 0.08, -0.45);
        group.add(stakeGroup);

        gridGroup.add(group);

        this.plotVisuals.set(key, {
          x,
          z,
          key,
          group,
          hitMesh,
          baseTile,
          soilMesh,
          borderMesh,
          stakeGroup,
          cropGroup: null,
          readyHalo: null,
          currentUnlocked: false,
          currentState: 'empty',
          currentCropId: null,
          currentStage: -1,
          popTimer: 0,
          swayOffset: (x * 1.7 + z * 2.3) % (Math.PI * 2),
        });
      }
    }
    this.scene.add(gridGroup);
  }

  public syncPlots(plots: FarmPlot[], now: number = Date.now()): void {
    this.latestPlots = plots;
    for (let i = 0; i < plots.length; i += 1) {
      const plot = plots[i];
      const vis = this.plotVisuals.get(plotKey(plot.x, plot.z));
      if (!vis) continue;

      const growth = getPlotGrowth(plot, now);
      const effectiveState: PlotState = growth.isReady && plot.cropId ? 'ready' : plot.state;
      const targetStage: CropStage | -1 = plot.cropId ? growth.stage : -1;

      const stateChanged =
        vis.currentUnlocked !== plot.unlocked ||
        vis.currentState !== effectiveState ||
        vis.currentCropId !== plot.cropId ||
        vis.currentStage !== targetStage;

      if (!stateChanged) continue;

      // Trigger snappy pop animation when unlocked or plot/stage changes after initial mount
      if (vis.currentUnlocked !== plot.unlocked || (vis.currentStage !== -1 && targetStage > vis.currentStage) || (vis.currentState !== effectiveState && effectiveState !== 'empty')) {
        vis.popTimer = 0.28;
      }

      vis.currentUnlocked = plot.unlocked;
      vis.currentState = effectiveState;
      vis.currentCropId = plot.cropId;
      vis.currentStage = targetStage;

      vis.baseTile.material = plot.unlocked ? this.sharedMats.unlockedGrass : this.sharedMats.lockedGrass;
      vis.borderMesh.material = plot.unlocked ? this.sharedMats.unlockedBorder : this.sharedMats.lockedBorder;

      if (vis.stakeGroup) {
        vis.stakeGroup.visible = !plot.unlocked;
      }

      const showSoil = plot.unlocked && effectiveState !== 'empty';
      vis.soilMesh.visible = showSoil;
      if (showSoil) {
        vis.soilMesh.material =
          plot.wateredAt !== null || effectiveState === 'watered'
            ? this.sharedMats.wateredSoil
            : this.sharedMats.plowedSoil;
      }

      // Rebuild crop mesh only when cropId or stage changed
      if (vis.cropGroup) {
        vis.group.remove(vis.cropGroup);
        vis.cropGroup = null;
      }
      if (plot.unlocked && plot.cropId && targetStage >= 0) {
        const cropGroup = buildCropMesh(plot.cropId, targetStage as CropStage);
        cropGroup.position.y = 0.12;
        vis.group.add(cropGroup);
        vis.cropGroup = cropGroup;
      }

      // Ready golden sparkle halo
      if (effectiveState === 'ready' && plot.unlocked && plot.cropId) {
        if (!vis.readyHalo) {
          vis.readyHalo = buildReadyHalo();
          vis.readyHalo.position.y = 0.28;
          vis.group.add(vis.readyHalo);
        }
        vis.readyHalo.visible = true;
      } else if (vis.readyHalo) {
        vis.readyHalo.visible = false;
      }
    }
  }

  public syncPens(pens: Record<string, AnimalPenState>, animals: FarmAnimal[]): void {
    this.latestPens = pens;
    this.latestAnimals = animals;
    const ensured = ensurePensForAnimals(pens, animals);
    const counts: Record<string, number> = {};
    for (const a of animals) {
      counts[a.type] = (counts[a.type] ?? 0) + 1;
    }

    const activeSpecies = new Set(Object.keys(ensured));

    // Remove pens no longer present
    this.penVisuals.forEach((vis, species) => {
      if (!activeSpecies.has(species)) {
        this.scene.remove(vis.group);
        vis.signTexture.dispose();
        this.penHitMeshes = this.penHitMeshes.filter((m) => m !== vis.hitMesh);
        this.penVisuals.delete(species);
      }
    });

    // Rebuild each pen when missing or level/count/season changed
    for (const species of activeSpecies) {
      const speciesKey = species as AnimalType;
      const penState = ensured[speciesKey];
      if (!penState) continue;
      const count = counts[speciesKey] ?? 0;
      const existing = this.penVisuals.get(speciesKey);
      const sig = `${penState.level}_${count}_${this.currentSeason.id}`;
      if (existing && existing.group.userData.sig === sig) continue;

      if (existing) {
        this.scene.remove(existing.group);
        existing.signTexture.dispose();
        this.penHitMeshes = this.penHitMeshes.filter((m) => m !== existing.hitMesh);
      }

      const built = buildSpeciesPen(
        species as AnimalType,
        penState.level,
        count,
        this.currentSeason,
      );
      built.group.userData.sig = sig;
      built.hitMesh.userData.penSpecies = species;
      this.scene.add(built.group);
      this.penVisuals.set(species, built);
      this.penHitMeshes.push(built.hitMesh);
    }
  }

  public syncHouse(config: HouseConfig): void {
    this.latestHouse = config;
    const isNight = this.skyTime > 0.62;
    this.houseIsNight = isNight;
    if (this.houseVisual) {
      this.scene.remove(this.houseVisual.group);
      this.houseVisual = null;
    }
    const built = buildFarmhouse(config, this.currentSeason, isNight);
    this.scene.add(built.group);
    this.houseVisual = built;
  }

  public setSeason(theme: SeasonTheme): void {
    this.currentSeason = theme;
    if (this.groundMat) {
      this.groundMat.color.set(theme.groundColor);
    }
    if (this.fieldPadMat) {
      this.fieldPadMat.color.set(theme.hillColor);
    }
    if (this.grassTuftMat) {
      this.grassTuftMat.color.set(theme.foliageColors[0] ?? '#62a840');
    }

    // Tint swaying trees according to season palette
    for (const tree of this.swayingTrees) {
      if (tree.variant === 'pine' && (theme.id === 'winter' || theme.id === 'christmas')) {
        tree.foliageMats.forEach((m, idx) => {
          m.color.set(idx === 2 ? '#e8f2f8' : theme.foliageColors[idx % theme.foliageColors.length]);
        });
      } else {
        tree.foliageMats.forEach((m, idx) => {
          m.color.set(theme.foliageColors[idx % theme.foliageColors.length]);
        });
      }
    }

    this.rebuildSeasonalProps(theme);
    this.rebuildSeasonalParticles(theme);

    // Refresh house & pens so snow caps / string lights update immediately
    this.syncHouse(this.latestHouse);
    this.penVisuals.forEach((vis) => {
      vis.group.userData.sig = '';
    });
    this.syncPens(this.latestPens, this.latestAnimals);
  }

  private rebuildSeasonalProps(theme: SeasonTheme): void {
    while (this.seasonalPropsGroup.children.length > 0) {
      const child = this.seasonalPropsGroup.children.pop()!;
      this.seasonalPropsGroup.remove(child);
    }

    if (theme.showChristmasTree) {
      // Grand decorated Christmas Pine Tree east of the farmhouse
      const tree = new THREE.Group();
      tree.position.set(23.5, 0, -35.0);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.48, 1.8, 7),
        new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.9 }),
      );
      trunk.position.y = 0.9;
      trunk.castShadow = true;
      tree.add(trunk);

      const pineMat = new THREE.MeshStandardMaterial({ color: 0x1e5c33, roughness: 0.85, flatShading: true });
      const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.9 });
      [
        { y: 2.4, r: 2.6, h: 2.8 },
        { y: 4.1, r: 2.0, h: 2.4 },
        { y: 5.5, r: 1.4, h: 2.0 },
        { y: 6.7, r: 0.85, h: 1.5 },
      ].forEach((t, idx) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 8), pineMat);
        cone.position.y = t.y;
        cone.castShadow = true;
        tree.add(cone);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.62, t.h * 0.35, 8), snowMat);
        cap.position.y = t.y + t.h * 0.32;
        tree.add(cap);
        // Ornaments around each tier
        const ornColors = [0xd62828, 0xffd147, 0x3b82f6, 0xffffff];
        for (let o = 0; o < 6; o += 1) {
          const ang = (o / 6) * Math.PI * 2 + idx * 0.5;
          const ball = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 6, 6),
            new THREE.MeshStandardMaterial({
              color: ornColors[(o + idx) % ornColors.length],
              emissive: ornColors[(o + idx) % ornColors.length],
              emissiveIntensity: 0.45,
              roughness: 0.25,
            }),
          );
          ball.position.set(Math.cos(ang) * (t.r * 0.78), t.y - t.h * 0.28, Math.sin(ang) * (t.r * 0.78));
          tree.add(ball);
        }
      });

      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshStandardMaterial({ color: 0xffdf59, emissive: 0xffbf00, emissiveIntensity: 1.3 }),
      );
      star.position.y = 7.75;
      tree.add(star);

      // Gift boxes at tree base
      [
        [-1.3, 1.1, 0xd62828, 0.9],
        [1.2, 1.0, 0x2d7a47, 0.8],
        [0.1, 1.6, 0x3a6ea5, 0.75],
      ].forEach(([gx, gz, col, sz]) => {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(sz, sz * 0.85, sz),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }),
        );
        box.position.set(gx, sz * 0.425, gz);
        box.castShadow = true;
        tree.add(box);
      });

      this.seasonalPropsGroup.add(tree);

      // Candy-cane accent posts framing the south gate
      const caneRed = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.45 });
      const caneWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
      [-3.4, 3.4].forEach((cx) => {
        for (let s = 0; s < 5; s += 1) {
          const seg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.14, 0.42, 6),
            s % 2 === 0 ? caneRed : caneWhite,
          );
          seg.position.set(cx, 0.21 + s * 0.42, 47.4);
          this.seasonalPropsGroup.add(seg);
        }
      });
    }

    if (theme.showPumpkins) {
      const pumpkinMat = new THREE.MeshStandardMaterial({ color: 0xe36a1a, roughness: 0.65, flatShading: true });
      const glowMat = new THREE.MeshStandardMaterial({ color: 0xffd04a, emissive: 0xff9400, emissiveIntensity: 1.4 });
      [
        [-3.4, 46.2],
        [3.4, 46.2],
        [-3.4, 41.2],
        [3.4, 41.2],
        [9.8, -32.2],
        [18.2, -32.2],
        [-10.2, -32.5],
      ].forEach(([px, pz], idx) => {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.45 + (idx % 2) * 0.12, 8, 6), pumpkinMat);
        p.scale.set(1.15, 0.85, 1.15);
        p.position.set(px, 0.36, pz);
        p.castShadow = true;
        this.seasonalPropsGroup.add(p);
        const eye = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.1), glowMat);
        eye.position.set(px, 0.42, pz + 0.46);
        this.seasonalPropsGroup.add(eye);
      });
    }

    if (theme.showSunflowers) {
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b7d31, roughness: 0.85 });
      const petalMat = new THREE.MeshStandardMaterial({ color: 0xf7c522, roughness: 0.65 });
      const centerMat = new THREE.MeshStandardMaterial({ color: 0x4d3018, roughness: 0.9 });
      [
        [-3.8, 45.0],
        [-3.8, 42.5],
        [3.8, 45.0],
        [3.8, 42.5],
        [8.5, -32.0],
        [19.5, -32.0],
      ].forEach(([sx, sz]) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.6, 5), stemMat);
        stem.position.set(sx, 0.8, sz);
        this.seasonalPropsGroup.add(stem);
        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 8), petalMat);
        head.rotation.x = Math.PI / 2;
        head.position.set(sx, 1.65, sz);
        this.seasonalPropsGroup.add(head);
        const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 7), centerMat);
        disk.rotation.x = Math.PI / 2;
        disk.position.set(sx, 1.65, sz);
        this.seasonalPropsGroup.add(disk);
      });
    }

    if (theme.showHarvestBunting || theme.showAppleCrates) {
      const crateMat = new THREE.MeshStandardMaterial({ color: 0x8f6236, roughness: 0.88 });
      const fruitMat = new THREE.MeshStandardMaterial({
        color: theme.showAppleCrates ? 0xc9302c : 0xe37d24,
        roughness: 0.65,
      });
      [
        [-3.8, 44.5],
        [3.8, 44.5],
        [10.2, -31.8],
      ].forEach(([cx, cz]) => {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.9), crateMat);
        crate.position.set(cx, 0.325, cz);
        crate.castShadow = true;
        this.seasonalPropsGroup.add(crate);
        const pile = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), fruitMat);
        pile.position.set(cx, 0.72, cz);
        this.seasonalPropsGroup.add(pile);
      });
    }
  }

  private rebuildSeasonalParticles(theme: SeasonTheme): void {
    if (this.seasonalPoints) {
      this.scene.remove(this.seasonalPoints);
      this.seasonalPoints.geometry.dispose();
      (this.seasonalPoints.material as THREE.PointsMaterial).dispose();
      this.seasonalPoints = null;
      this.seasonalPointsVel = null;
    }
    if (theme.particleMode === 'none') return;

    const count = theme.particleMode === 'mist' ? 120 : 280;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 120;
      positions[i * 3 + 1] = theme.particleMode === 'mist' ? 0.8 + Math.random() * 6 : Math.random() * 38;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 110;
      velocities[i * 3] = (Math.random() - 0.5) * (theme.particleMode === 'leaves' ? 2.4 : 0.9);
      velocities[i * 3 + 1] =
        theme.particleMode === 'mist'
          ? 0.08 + Math.random() * 0.1
          : theme.particleMode === 'snow'
            ? -2.2 - Math.random() * 1.4
            : -1.4 - Math.random() * 1.0;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(theme.particleColor),
      size: theme.particleMode === 'mist' ? 1.8 : theme.particleMode === 'leaves' ? 0.65 : 0.42,
      transparent: true,
      opacity: theme.particleMode === 'mist' ? 0.28 : 0.85,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    this.seasonalPoints = pts;
    this.seasonalPointsVel = velocities;
    this.scene.add(pts);
  }

  public syncAnimals(animals: FarmAnimal[], now: number = Date.now()): void {
    this.latestAnimals = animals;
    this.syncPens(this.latestPens, animals);
    const seen = new Set<string>();

    for (let i = 0; i < animals.length; i += 1) {
      const animal = animals[i];
      seen.add(animal.id);
      const prod = getAnimalProduction(animal, now, this.latestPlots);
      const penLevel = getPenLevel(this.latestPens, animal.type);
      let vis = this.animalVisuals.get(animal.id);

      if (!vis) {
        const rig = buildAnimalModel(animal.type, this.textures, this.animalBadgeTextures);
        const penBounds = getPenBounds(animal.type, penLevel);
        const startX = THREE.MathUtils.clamp(animal.x, penBounds.minX, penBounds.maxX);
        const startZ = THREE.MathUtils.clamp(animal.z, penBounds.minZ, penBounds.maxZ);
        rig.group.position.set(startX, animal.type === 'koi' ? 0.14 : 0.04, startZ);
        rig.hitMesh.userData = { animalId: animal.id };
        this.scene.add(rig.group);
        this.animalHitMeshes.push(rig.hitMesh);

        const nextWp = randomPenPoint(animal.type, penLevel);
        vis = {
          id: animal.id,
          data: animal,
          rig,
          currentState: prod.state,
          targetX: nextWp.x,
          targetZ: nextWp.z,
          pauseTimer: 0.6 + Math.random() * 1.8,
          walkPhase: Math.random() * Math.PI * 2,
          idlePhase: Math.random() * Math.PI * 2,
          facingYaw: Math.random() * Math.PI * 2,
          popTimer: 0.34,
        };
        vis.rig.group.rotation.y = vis.facingYaw;
        this.animalVisuals.set(animal.id, vis);
      } else {
        if (vis.currentState !== prod.state) {
          vis.popTimer = 0.3;
          vis.currentState = prod.state;
        }
        vis.data = animal;
      }

      // Sync badge sprite & ready ring
      const spriteMat = vis.rig.badgeSprite.material as THREE.SpriteMaterial;
      if (prod.state === 'hungry') {
        spriteMat.map = this.animalBadgeTextures.hungry;
        spriteMat.needsUpdate = true;
        vis.rig.badgeSprite.visible = true;
        vis.rig.readyRing.visible = false;
      } else if (prod.state === 'ready') {
        spriteMat.map = this.animalBadgeTextures.ready;
        spriteMat.needsUpdate = true;
        vis.rig.badgeSprite.visible = true;
        vis.rig.readyRing.visible = true;
      } else {
        vis.rig.badgeSprite.visible = false;
        vis.rig.readyRing.visible = false;
      }
    }

    // Remove sold/deleted animals
    this.animalVisuals.forEach((vis, id) => {
      if (!seen.has(id)) {
        this.scene.remove(vis.rig.group);
        const idx = this.animalHitMeshes.indexOf(vis.rig.hitMesh);
        if (idx !== -1) this.animalHitMeshes.splice(idx, 1);
        this.animalVisuals.delete(id);
      }
    });
  }

  public spawnAnimalBurst(animalId: string, kind: 'feed' | 'collect' | 'buy'): void {
    const vis = this.animalVisuals.get(animalId);
    if (!vis) return;
    vis.popTimer = 0.34;
    const pos = vis.rig.group.position;
    const palette =
      kind === 'feed'
        ? [0xe8b943, 0x8bc957, 0xf2d77b]
        : kind === 'buy'
          ? [0xffdc5e, 0xfff3a8, 0x77cf54]
          : [0xffd84a, 0xfff0a3, 0xf2a72c, 0xffffff];

    const count = kind === 'collect' ? 14 : 10;
    for (let i = 0; i < count; i += 1) {
      const mat = new THREE.MeshBasicMaterial({ color: palette[i % palette.length] });
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.set(pos.x + (Math.random() - 0.5) * 0.5, 0.7 + Math.random() * 0.4, pos.z + (Math.random() - 0.5) * 0.5);
      this.scene.add(mesh);

      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 1.4 + Math.random() * 1.9;
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * speed, 2.8 + Math.random() * 2.2, Math.sin(angle) * speed),
        life: 0,
        maxLife: 0.55 + Math.random() * 0.25,
        gravity: 9.2,
      });
    }
  }

  public projectAnimalToScreen(animalId: string): { x: number; y: number } {
    const vis = this.animalVisuals.get(animalId);
    if (!vis) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    _projVec.set(vis.rig.group.position.x, vis.rig.badgeHeight * 0.9, vis.rig.group.position.z);
    _projVec.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: rect.left + ((_projVec.x + 1) / 2) * rect.width,
      y: rect.top + ((-_projVec.y + 1) / 2) * rect.height,
    };
  }

  public syncBuildings(buildings: FarmBuilding[], now: number = Date.now()): void {
    this.latestBuildings = buildings;
    const seen = new Set<string>();

    for (let i = 0; i < buildings.length; i += 1) {
      const b = buildings[i];
      seen.add(b.id);
      const resolved = resolveBuildingState(b, now);
      const hasReady = resolved.ready.length > 0;
      let vis = this.buildingVisuals.get(b.id);

      if (!vis) {
        const rig = buildCraftingBuilding(b.type, this.textures, this.buildingBadgeTextures);
        rig.group.position.set(b.x, 0, b.z);
        rig.group.rotation.y = (b.rotation * Math.PI) / 180;
        rig.hitMesh.userData = { buildingId: b.id };
        this.scene.add(rig.group);
        this.buildingHitMeshes.push(rig.hitMesh);

        vis = {
          id: b.id,
          data: b,
          rig,
          isCrafting: resolved.isCrafting,
          hasReady,
          popTimer: 0.36,
          animPhase: Math.random() * Math.PI * 2,
        };
        this.buildingVisuals.set(b.id, vis);
      } else {
        vis.data = b;
        vis.rig.group.position.set(b.x, 0, b.z);
        vis.rig.group.rotation.y = (b.rotation * Math.PI) / 180;
        if (!vis.hasReady && hasReady) {
          vis.popTimer = 0.28;
        }
        vis.isCrafting = resolved.isCrafting;
        vis.hasReady = hasReady;
      }

      vis.rig.badgeSprite.visible = hasReady;
      vis.rig.readyRing.visible = hasReady;
    }

    this.buildingVisuals.forEach((vis, id) => {
      if (!seen.has(id)) {
        this.scene.remove(vis.rig.group);
        const idx = this.buildingHitMeshes.indexOf(vis.rig.hitMesh);
        if (idx !== -1) this.buildingHitMeshes.splice(idx, 1);
        this.buildingVisuals.delete(id);
      }
    });

    // Refresh placement validity live if a building changed while ghost is active
    if (this.placementType && this.placementGhost) {
      this.placementValid = isBuildingPlacementValid(
        this.placementPos.x,
        this.placementPos.z,
        this.latestBuildings,
      );
      this.placementGhost.setValid(this.placementValid);
    }
  }

  public spawnBuildingBurst(buildingId: string, kind: 'place' | 'craft' | 'collect'): void {
    const vis = this.buildingVisuals.get(buildingId);
    if (!vis) return;
    vis.popTimer = 0.36;
    const pos = vis.rig.group.position;
    const palette =
      kind === 'place'
        ? [0xf0d27a, 0xc9b489, 0x8bd156, 0xffffff]
        : kind === 'craft'
          ? [0xffc966, 0xfff0b8, 0xe8a13c]
          : [0xffd84a, 0xfff3a3, 0xf2a72c, 0xffffff];
    const count = kind === 'place' ? 18 : 14;
    for (let i = 0; i < count; i += 1) {
      const mat = new THREE.MeshBasicMaterial({ color: palette[i % palette.length] });
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.scale.setScalar(kind === 'place' ? 1.2 : 1.0);
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 1.8,
        0.6 + Math.random() * 1.4,
        pos.z + (Math.random() - 0.5) * 1.8,
      );
      this.scene.add(mesh);
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 1.8 + Math.random() * 2.4;
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * speed, 3.2 + Math.random() * 2.6, Math.sin(angle) * speed),
        life: 0,
        maxLife: 0.62 + Math.random() * 0.25,
        gravity: 9.0,
      });
    }
  }

  public projectBuildingToScreen(buildingId: string): { x: number; y: number } {
    const vis = this.buildingVisuals.get(buildingId);
    if (!vis) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    _projVec.set(vis.rig.group.position.x, vis.rig.badgeHeight * 0.72, vis.rig.group.position.z);
    _projVec.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: rect.left + ((_projVec.x + 1) / 2) * rect.width,
      y: rect.top + ((-_projVec.y + 1) / 2) * rect.height,
    };
  }

  public syncMarketStall(listingCount: number, hasPendingEarnings: boolean, isVisiting: boolean): void {
    this.marketStall?.setState(listingCount, hasPendingEarnings, isVisiting);
  }

  public syncNoticeBoard(claimableCount: number): void {
    this.noticeBoard?.setClaimableCount(claimableCount);
  }

  public setSkyMode(mode: SkyMode): void {
    this.skyMode = mode;
  }

  public isGoldenHour(): boolean {
    if (this.skyMode === 'golden') return true;
    return this.skyMode === 'auto' && this.skyTime >= 0.36 && this.skyTime <= 0.72;
  }

  public syncExpansionSigns(plots: FarmPlot[], isVisiting = false): void {
    for (const q of EXPANSION_QUADRANTS) {
      if (q.id === STARTER_QUAD_ID) continue;
      const unlocked = isQuadrantFullyUnlocked(q, plots);
      const existing = this.expansionSigns.get(q.id);
      const existingRope = this.expansionRopes.get(q.id);
      if (unlocked || isVisiting) {
        if (existing) {
          this.scene.remove(existing.group);
          existing.dispose();
          this.expansionSigns.delete(q.id);
          this.expansionHitMeshes = this.expansionHitMeshes.filter((m) => m !== existing.hitMesh);
        }
        if (existingRope) {
          this.scene.remove(existingRope);
          this.expansionRopes.delete(q.id);
        }
      } else {
        const center = getQuadrantCenterWorld(q);
        if (!existing) {
          const sign = buildExpansionSign(q);
          sign.group.position.set(center.wx, 0.08, center.wz);
          sign.group.rotation.y = 0;
          this.scene.add(sign.group);
          this.expansionSigns.set(q.id, sign);
          this.expansionHitMeshes.push(sign.hitMesh);
        }
        if (!existingRope) {
          const ropeGroup = new THREE.Group();
          const halfSpan = (4 * PLOT_SPACING) / 2 - 0.14;
          const corners = [
            [-halfSpan, -halfSpan],
            [halfSpan, -halfSpan],
            [halfSpan, halfSpan],
            [-halfSpan, halfSpan],
          ];
          corners.forEach(([ox, oz]) => {
            const p = new THREE.Mesh(this.sharedRopePostGeo, this.sharedPostMat);
            p.position.set(center.wx + ox, 0.31, center.wz + oz);
            ropeGroup.add(p);
          });
          // Perimeter ropes around locked 4x4 quadrant (shared geometries!)
          const north = new THREE.Mesh(this.sharedRopeRailXGeo, this.sharedRopeMat);
          north.position.set(center.wx, 0.48, center.wz - halfSpan);
          const south = new THREE.Mesh(this.sharedRopeRailXGeo, this.sharedRopeMat);
          south.position.set(center.wx, 0.48, center.wz + halfSpan);
          const west = new THREE.Mesh(this.sharedRopeRailZGeo, this.sharedRopeMat);
          west.position.set(center.wx - halfSpan, 0.48, center.wz);
          const east = new THREE.Mesh(this.sharedRopeRailZGeo, this.sharedRopeMat);
          east.position.set(center.wx + halfSpan, 0.48, center.wz);
          ropeGroup.add(north, south, west, east);
          this.scene.add(ropeGroup);
          this.expansionRopes.set(q.id, ropeGroup);
        }
      }
    }
  }

  public spawnQuadrantUnlockBurst(quadrantId: string): void {
    const q = EXPANSION_QUADRANTS.find((item) => item.id === quadrantId);
    if (!q) return;
    const center = getQuadrantCenterWorld(q);
    const palette = [0xffdc5e, 0x7ac74f, 0xa86f3e, 0x5ea844, 0xfff3a8];
    for (let i = 0; i < 28; i += 1) {
      const mat = new THREE.MeshBasicMaterial({ color: palette[i % palette.length] });
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      mesh.position.set(
        center.wx + (Math.random() - 0.5) * 5.2,
        0.5 + Math.random() * 0.9,
        center.wz + (Math.random() - 0.5) * 5.2,
      );
      const s = 1.2 + Math.random() * 0.7;
      mesh.scale.setScalar(s);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 6.5,
          4.2 + Math.random() * 4.5,
          (Math.random() - 0.5) * 6.5,
        ),
        life: 0,
        maxLife: 0.95 + Math.random() * 0.4,
        gravity: 9.8,
      });
    }
  }

  public syncDecorations(decorations: FarmDecoration[]): void {
    this.latestDecor = decorations;
    const seen = new Set<string>();
    for (const d of decorations) {
      seen.add(d.id);
      const existing = this.decorVisuals.get(d.id);
      if (existing) {
        existing.data = d;
        existing.rig.group.position.set(d.x, 0, d.z);
        existing.rig.group.rotation.y = (d.rotation * Math.PI) / 180;
        existing.rig.group.visible = this.movingDecorId !== d.id;
      } else {
        const rig = buildDecorationModel(d.type, this.textures, false);
        rig.group.position.set(d.x, 0, d.z);
        rig.group.rotation.y = (d.rotation * Math.PI) / 180;
        rig.group.visible = this.movingDecorId !== d.id;
        rig.hitMesh.userData.decorId = d.id;
        this.scene.add(rig.group);
        this.decorVisuals.set(d.id, { data: d, rig });
        this.decorHitMeshes.push(rig.hitMesh);
      }
    }

    for (const [id, vis] of this.decorVisuals.entries()) {
      if (!seen.has(id)) {
        this.scene.remove(vis.rig.group);
        this.decorHitMeshes = this.decorHitMeshes.filter((m) => m !== vis.rig.hitMesh);
        vis.rig.dispose();
        this.decorVisuals.delete(id);
      }
    }

    // Update auto-connecting path/fence/wall neighbor arms across all tiles
    for (const vis of this.decorVisuals.values()) {
      if (vis.rig.updateConnections) {
        const mask = getAutoConnectMask(vis.data.type, vis.data.x, vis.data.z, decorations);
        vis.rig.updateConnections(mask);
        // Keep auto-connect tiles axis-aligned so N/S/E/W masks match world axes
        vis.rig.group.rotation.y = 0;
      }
    }

    // Refresh ghost validity after painting/removing
    if (this.decorPlaceType && this.decorPlaceGhost) {
      this.decorPlaceValid = isDecorPlacementValid(
        this.decorPlaceType,
        this.decorPlacePos.x,
        this.decorPlacePos.z,
        this.decorPlaceRotation,
        this.latestBuildings,
        this.latestDecor,
        this.movingDecorId ?? undefined,
      );
      this.decorPlaceGhost.setValid(this.decorPlaceValid);
    }
  }

  public setDecorEditMode(enabled: boolean): void {
    this.decorEditMode = enabled;
    this.renderer.domElement.style.cursor = enabled ? 'pointer' : 'grab';
    if (this.placementGridGroup) {
      this.placementGridGroup.visible = enabled || this.placementType !== null || this.decorPlaceType !== null;
    }
  }

  public setDecorPaintMode(enabled: boolean): void {
    this.decorPaintMode = enabled;
    this.isDecorDraggingPaint = false;
    this.lastPaintedTileKey = '';
    if (!this.welcomeMode) {
      this.controls.enabled = true;
    }
    this.emitDecorPlacementStatus();
  }

  public enterDecorPlacementMode(
    type: DecorType,
    existingBuildings?: FarmBuilding[],
    existingDecor?: FarmDecoration[],
    movingId?: string | null,
  ): void {
    this.cancelPlacement();
    this.cancelDecorPlacement();
    if (existingBuildings) this.latestBuildings = existingBuildings;
    if (existingDecor) this.latestDecor = existingDecor;

    this.movingDecorId = movingId ?? null;
    this.decorPlaceType = type;
    this.decorPaintMode = !movingId && isAutoConnectDecor(type);
    this.isDecorDraggingPaint = false;
    this.lastPaintedTileKey = '';

    if (movingId) {
      const target = this.latestDecor.find((d) => d.id === movingId);
      if (target) {
        this.decorPlacePos = { x: target.x, z: target.z };
        this.decorPlaceRotation = target.rotation;
        const vis = this.decorVisuals.get(movingId);
        if (vis) vis.rig.group.visible = false;
      } else {
        this.decorPlacePos = findDefaultDecorSpot(type, this.latestBuildings, this.latestDecor);
        this.decorPlaceRotation = 0;
      }
    } else {
      this.decorPlacePos = findDefaultDecorSpot(type, this.latestBuildings, this.latestDecor);
      this.decorPlaceRotation = 0;
    }

    this.decorPlaceValid = isDecorPlacementValid(
      type,
      this.decorPlacePos.x,
      this.decorPlacePos.z,
      this.decorPlaceRotation,
      this.latestBuildings,
      this.latestDecor,
      this.movingDecorId ?? undefined,
    );

    const ghost = buildDecorGhost(type, this.textures);
    ghost.group.position.set(this.decorPlacePos.x, 0, this.decorPlacePos.z);
    ghost.group.rotation.y = isAutoConnectDecor(type) ? 0 : (this.decorPlaceRotation * Math.PI) / 180;
    ghost.setValid(this.decorPlaceValid);
    this.scene.add(ghost.group);
    this.decorPlaceGhost = ghost;

    if (this.placementGridGroup) this.placementGridGroup.visible = true;
    this.hoverFrame.visible = false;
    this.emitDecorPlacementStatus();
  }

  public rotateDecorPlacement(): void {
    if (!this.decorPlaceType || !this.decorPlaceGhost) return;
    this.decorPlaceRotation = (this.decorPlaceRotation + 90) % 360;
    this.decorPlaceGhost.group.rotation.y = isAutoConnectDecor(this.decorPlaceType)
      ? 0
      : (this.decorPlaceRotation * Math.PI) / 180;
    this.decorPlaceValid = isDecorPlacementValid(
      this.decorPlaceType,
      this.decorPlacePos.x,
      this.decorPlacePos.z,
      this.decorPlaceRotation,
      this.latestBuildings,
      this.latestDecor,
      this.movingDecorId ?? undefined,
    );
    this.decorPlaceGhost.setValid(this.decorPlaceValid);
    this.emitDecorPlacementStatus();
  }

  public cancelDecorPlacement(): void {
    if (this.movingDecorId) {
      const vis = this.decorVisuals.get(this.movingDecorId);
      if (vis) vis.rig.group.visible = true;
    }
    if (this.decorPlaceGhost) {
      this.scene.remove(this.decorPlaceGhost.group);
      this.decorPlaceGhost.dispose();
      this.decorPlaceGhost = null;
    }
    const wasActive = this.decorPlaceType !== null;
    this.decorPlaceType = null;
    this.movingDecorId = null;
    this.decorPaintMode = false;
    this.isDecorDraggingPaint = false;
    this.lastPaintedTileKey = '';
    if (!this.welcomeMode) {
      this.controls.enabled = true;
    }
    if (this.placementGridGroup) {
      this.placementGridGroup.visible = this.decorEditMode || this.placementType !== null;
    }
    if (wasActive) {
      this.emitDecorPlacementStatus();
    }
  }

  public getDecorPlacementState(): DecorPlacementStatusEvent {
    return {
      active: this.decorPlaceType !== null,
      type: this.decorPlaceType,
      movingId: this.movingDecorId,
      x: this.decorPlacePos.x,
      z: this.decorPlacePos.z,
      rotation: this.decorPlaceRotation,
      valid: this.decorPlaceValid,
      paintMode: this.decorPaintMode,
    };
  }

  private emitDecorPlacementStatus(): void {
    this.callbacks.onDecorPlacementChange?.(this.getDecorPlacementState());
  }

  private tryEmitDecorPaintAtCurrent(): void {
    if (!this.decorPlaceType || this.movingDecorId) return;
    const key = `${this.decorPlacePos.x}_${this.decorPlacePos.z}`;
    if (key === this.lastPaintedTileKey) return;
    this.decorPlaceValid = isDecorPlacementValid(
      this.decorPlaceType,
      this.decorPlacePos.x,
      this.decorPlacePos.z,
      this.decorPlaceRotation,
      this.latestBuildings,
      this.latestDecor,
      undefined,
    );
    this.decorPlaceGhost?.setValid(this.decorPlaceValid);
    if (this.decorPlaceValid) {
      this.lastPaintedTileKey = key;
      this.callbacks.onDecorPaintAt?.(
        this.decorPlaceType,
        this.decorPlacePos.x,
        this.decorPlacePos.z,
        isAutoConnectDecor(this.decorPlaceType) ? 0 : this.decorPlaceRotation,
      );
    }
  }

  private updateDecorPlacementFromPointer(clientX: number, clientY: number): void {
    if (!this.decorPlaceType || !this.decorPlaceGhost) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hitPoint = _vec3;
    if (this.raycaster.ray.intersectPlane(this.groundPlane, hitPoint)) {
      const snapped = snapDecorCoord(hitPoint.x, hitPoint.z);
      if (snapped.x !== this.decorPlacePos.x || snapped.z !== this.decorPlacePos.z) {
        this.decorPlacePos = snapped;
        this.decorPlaceGhost.group.position.set(snapped.x, 0, snapped.z);
        this.decorPlaceValid = isDecorPlacementValid(
          this.decorPlaceType,
          snapped.x,
          snapped.z,
          this.decorPlaceRotation,
          this.latestBuildings,
          this.latestDecor,
          this.movingDecorId ?? undefined,
        );
        this.decorPlaceGhost.setValid(this.decorPlaceValid);
        this.emitDecorPlacementStatus();
      }
    }
  }

  public enterPlacementMode(type: BuildingType, existingBuildings?: FarmBuilding[]): void {
    this.cancelPlacement();
    if (existingBuildings) {
      this.latestBuildings = existingBuildings;
    }
    this.placementType = type;
    this.placementRotation = 0;
    this.placementPos = findDefaultBuildingSpot(this.latestBuildings);
    this.placementValid = isBuildingPlacementValid(
      this.placementPos.x,
      this.placementPos.z,
      this.latestBuildings,
    );

    const ghost = buildBuildingGhost(type, this.textures, this.buildingBadgeTextures);
    ghost.group.position.set(this.placementPos.x, 0, this.placementPos.z);
    ghost.group.rotation.y = 0;
    ghost.setValid(this.placementValid);
    this.scene.add(ghost.group);
    this.placementGhost = ghost;

    if (this.placementGridGroup) this.placementGridGroup.visible = true;
    this.hoverFrame.visible = false;
    this.emitPlacementStatus();

    // Gently pull camera target toward the preview so the player immediately sees the green ghost
    this.controls.target.set(
      THREE.MathUtils.clamp(this.placementPos.x * 0.5, -14, 14),
      0,
      THREE.MathUtils.clamp(this.placementPos.z * 0.55, -2, 14),
    );
  }

  public rotatePlacement(): void {
    if (!this.placementType || !this.placementGhost) return;
    this.placementRotation = (this.placementRotation + 90) % 360;
    this.placementGhost.group.rotation.y = (this.placementRotation * Math.PI) / 180;
    this.emitPlacementStatus();
  }

  public cancelPlacement(): void {
    if (this.placementGhost) {
      this.scene.remove(this.placementGhost.group);
      this.placementGhost.dispose();
      this.placementGhost = null;
    }
    if (this.placementGridGroup) this.placementGridGroup.visible = false;
    const wasActive = this.placementType !== null;
    this.placementType = null;
    if (wasActive) {
      this.emitPlacementStatus();
    }
  }

  public getPlacementState(): PlacementStatusEvent {
    return {
      active: this.placementType !== null,
      type: this.placementType,
      x: this.placementPos.x,
      z: this.placementPos.z,
      rotation: this.placementRotation,
      valid: this.placementValid,
    };
  }

  private emitPlacementStatus(): void {
    this.callbacks.onPlacementChange?.(this.getPlacementState());
  }

  private updatePlacementFromPointer(clientX: number, clientY: number): void {
    if (!this.placementType || !this.placementGhost) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hitPoint = _vec3;
    if (this.raycaster.ray.intersectPlane(this.groundPlane, hitPoint)) {
      const snapped = snapBuildingCoord(hitPoint.x, hitPoint.z);
      if (snapped.x !== this.placementPos.x || snapped.z !== this.placementPos.z) {
        this.placementPos = snapped;
        this.placementGhost.group.position.set(snapped.x, 0, snapped.z);
        this.placementValid = isBuildingPlacementValid(snapped.x, snapped.z, this.latestBuildings);
        this.placementGhost.setValid(this.placementValid);
        this.emitPlacementStatus();
      }
    }
  }

  public setWelcomeMode(enabled: boolean): void {
    this.welcomeMode = enabled;
    this.controls.enabled = !enabled;
    if (!enabled) {
      this.cameraResetting = true;
    }
  }

  public setActiveTool(tool: ToolId): void {
    this.activeTool = tool;
    this.updateHoverFrameColor();
  }

  public resetCamera(): void {
    this.cameraResetting = true;
  }

  public spawnBurst(x: number, z: number, kind: 'soil' | 'water' | 'plant' | 'harvest' | 'unlock'): void {
    const { wx, wz } = gridToWorld(x, z);
    const palette =
      kind === 'water'
        ? [0x58c4f6, 0x99e2ff, 0x2f9de0]
        : kind === 'soil'
          ? [0x8b5a34, 0x5c381f, 0xb07c4f]
          : kind === 'plant'
            ? [0x6fc24e, 0x9de06d, 0x8a5b32]
            : kind === 'unlock'
              ? [0xffdc5e, 0xfff3a8, 0x8bd156]
              : [0xffd84a, 0xffe987, 0xf2a72c, 0x77cf54];

    const count = kind === 'harvest' || kind === 'unlock' ? 14 : 9;
    for (let i = 0; i < count; i += 1) {
      const mat = new THREE.MeshBasicMaterial({ color: palette[i % palette.length] });
      const mesh = new THREE.Mesh(this.particleGeo, mat);
      const scale = kind === 'harvest' ? 1.15 : 0.85;
      mesh.scale.setScalar(scale);
      mesh.position.set(wx + (Math.random() - 0.5) * 0.65, 0.35 + Math.random() * 0.25, wz + (Math.random() - 0.5) * 0.65);
      this.scene.add(mesh);

      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 1.6 + Math.random() * 2.1;
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * speed, 3.0 + Math.random() * 2.4, Math.sin(angle) * speed),
        life: 0,
        maxLife: 0.55 + Math.random() * 0.25,
        gravity: 9.8,
      });
    }
  }

  public projectPlotToScreen(x: number, z: number, heightOffset = 1.15): { x: number; y: number } {
    const { wx, wz } = gridToWorld(x, z);
    _projVec.set(wx, heightOffset, wz);
    _projVec.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: rect.left + ((_projVec.x + 1) / 2) * rect.width,
      y: rect.top + ((-_projVec.y + 1) / 2) * rect.height,
    };
  }

  private updateHoverFrameColor(): void {
    const hex =
      this.activeTool === 'plow'
        ? 0xc97b42
        : this.activeTool === 'plant'
          ? 0x57c754
          : this.activeTool === 'water'
            ? 0x3eb6f5
            : 0xffd147;
    this.hoverMat.color.setHex(hex);
  }

  private raycastAnimal(clientX: number, clientY: number): AnimalVisual | null {
    if (this.animalHitMeshes.length === 0) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.animalHitMeshes, false);
    if (hits.length === 0) return null;
    const animalId = hits[0].object.userData.animalId as string;
    return this.animalVisuals.get(animalId) ?? null;
  }

  private raycastBuilding(clientX: number, clientY: number): BuildingVisual | null {
    if (this.buildingHitMeshes.length === 0) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.buildingHitMeshes, false);
    if (hits.length === 0) return null;
    const buildingId = hits[0].object.userData.buildingId as string;
    return this.buildingVisuals.get(buildingId) ?? null;
  }

  private raycastStall(clientX: number, clientY: number): boolean {
    if (!this.marketStall) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObject(this.marketStall.hitMesh, false);
    return hits.length > 0;
  }

  private raycastPlot(clientX: number, clientY: number): PlotVisual | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitMeshes, false);
    if (hits.length === 0) return null;
    const key = hits[0].object.userData.plotKey as string;
    return this.plotVisuals.get(key) ?? null;
  }

  private onPointerDown = (e: PointerEvent): void => {
    this.activePointers.add(e.pointerId);
    if (this.activePointers.size === 1) {
      this.pointerDownPos = { x: e.clientX, y: e.clientY, time: performance.now(), pointerId: e.pointerId };
      if (
        !this.welcomeMode &&
        this.decorPlaceType &&
        !this.movingDecorId &&
        this.decorPaintMode &&
        (e.pointerType !== 'mouse' || e.button === 0)
      ) {
        this.isDecorDraggingPaint = true;
        this.lastPaintedTileKey = '';
        this.controls.enabled = false;
        this.updateDecorPlacementFromPointer(e.clientX, e.clientY);
        this.tryEmitDecorPaintAtCurrent();
      }
    } else {
      // Multi-touch pinch/rotate cancels tap & drag paint
      this.pointerDownPos.pointerId = -1;
      if (this.isDecorDraggingPaint) {
        this.isDecorDraggingPaint = false;
        if (!this.welcomeMode) this.controls.enabled = true;
      }
    }
  };

  private raycastNoticeBoard(clientX: number, clientY: number): boolean {
    if (!this.noticeBoard) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    return this.raycaster.intersectObject(this.noticeBoard.hitMesh, false).length > 0;
  }

  private raycastExpansionSign(clientX: number, clientY: number): string | null {
    if (this.expansionHitMeshes.length === 0) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.expansionHitMeshes, false);
    if (hits.length === 0) return null;
    return (hits[0].object.userData.quadrantId as string) ?? null;
  }

  private raycastDecor(clientX: number, clientY: number): string | null {
    if (this.decorHitMeshes.length === 0) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.decorHitMeshes, false);
    if (hits.length === 0) return null;
    return (hits[0].object.userData.decorId as string) ?? null;
  }

  private raycastHouse(clientX: number, clientY: number): boolean {
    if (!this.houseVisual) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    return this.raycaster.intersectObject(this.houseVisual.hitMesh, false).length > 0;
  }

  private raycastPen(clientX: number, clientY: number): AnimalType | null {
    if (this.penHitMeshes.length === 0) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.penHitMeshes, false);
    if (hits.length === 0) return null;
    return (hits[0].object.userData.penSpecies as AnimalType) ?? null;
  }

  private onPointerMove = (e: PointerEvent): void => {
    if (this.welcomeMode) return;
    if (this.placementType) {
      this.updatePlacementFromPointer(e.clientX, e.clientY);
      this.renderer.domElement.style.cursor = this.placementValid ? 'copy' : 'not-allowed';
      return;
    }
    if (this.decorPlaceType) {
      this.updateDecorPlacementFromPointer(e.clientX, e.clientY);
      if (this.isDecorDraggingPaint) {
        this.tryEmitDecorPaintAtCurrent();
      }
      this.renderer.domElement.style.cursor = this.decorPlaceValid ? 'copy' : 'not-allowed';
      return;
    }
    if (this.decorEditMode) {
      const hitDecor = this.raycastDecor(e.clientX, e.clientY);
      this.renderer.domElement.style.cursor = hitDecor ? 'pointer' : 'default';
      return;
    }

    const now = performance.now();
    if (now - this.lastHoverRaycast < 45) return;
    this.lastHoverRaycast = now;

    // Check Town Orders Notice Board
    if (this.raycastNoticeBoard(e.clientX, e.clientY)) {
      this.hoveringBoard = true;
      this.hoveringStall = false;
      this.hoveredKey = null;
      this.hoveredAnimalId = null;
      this.hoveredBuildingId = null;
      this.hoverFrame.visible = false;
      this.renderer.domElement.style.cursor = 'pointer';
      this.callbacks.onPlotHover?.(null);
      this.callbacks.onAnimalHover?.(null);
      this.callbacks.onBuildingHover?.(null);
      this.callbacks.onStallHover?.(null);
      this.callbacks.onNoticeBoardHover?.({ screenX: e.clientX, screenY: e.clientY });
      return;
    } else if (this.hoveringBoard) {
      this.hoveringBoard = false;
      this.callbacks.onNoticeBoardHover?.(null);
    }

    // Check Roadside Market Stall
    if (this.raycastStall(e.clientX, e.clientY)) {
      this.hoveringStall = true;
      this.hoveredKey = null;
      this.hoveredAnimalId = null;
      this.hoveredBuildingId = null;
      this.hoverFrame.visible = false;
      this.renderer.domElement.style.cursor = 'pointer';
      this.callbacks.onPlotHover?.(null);
      this.callbacks.onAnimalHover?.(null);
      this.callbacks.onBuildingHover?.(null);
      this.callbacks.onStallHover?.({ screenX: e.clientX, screenY: e.clientY });
      return;
    } else if (this.hoveringStall) {
      this.hoveringStall = false;
      this.callbacks.onStallHover?.(null);
    }

    // Check animals first so tapping/hovering livestock inside the pasture feels snappy
    const animalHit = this.raycastAnimal(e.clientX, e.clientY);
    if (animalHit) {
      this.hoveredAnimalId = animalHit.id;
      this.hoveredBuildingId = null;
      this.hoveredKey = null;
      this.hoverFrame.visible = false;
      this.renderer.domElement.style.cursor = 'pointer';
      this.callbacks.onPlotHover?.(null);
      this.callbacks.onBuildingHover?.(null);
      this.callbacks.onAnimalHover?.({
        animalId: animalHit.id,
        screenX: e.clientX,
        screenY: e.clientY,
      });
      return;
    } else if (this.hoveredAnimalId !== null) {
      this.hoveredAnimalId = null;
      this.callbacks.onAnimalHover?.(null);
    }

    // Check placed crafting buildings next
    const buildingHit = this.raycastBuilding(e.clientX, e.clientY);
    if (buildingHit) {
      this.hoveredBuildingId = buildingHit.id;
      this.hoveredKey = null;
      this.hoverFrame.visible = false;
      this.renderer.domElement.style.cursor = 'pointer';
      this.callbacks.onPlotHover?.(null);
      this.callbacks.onBuildingHover?.({
        buildingId: buildingHit.id,
        screenX: e.clientX,
        screenY: e.clientY,
      });
      return;
    } else if (this.hoveredBuildingId !== null) {
      this.hoveredBuildingId = null;
      this.callbacks.onBuildingHover?.(null);
    }

    const hit = this.raycastPlot(e.clientX, e.clientY);
    if (hit) {
      if (this.hoveredKey !== hit.key) {
        this.hoveredKey = hit.key;
        const { wx, wz } = gridToWorld(hit.x, hit.z);
        this.hoverFrame.position.set(wx, 0.145, wz);
        this.hoverFrame.visible = true;
        this.updateHoverFrameColor();
        this.renderer.domElement.style.cursor = 'pointer';
      }
      this.callbacks.onPlotHover?.({ x: hit.x, z: hit.z, screenX: e.clientX, screenY: e.clientY });
    } else if (this.hoveredKey !== null) {
      this.hoveredKey = null;
      this.hoverFrame.visible = false;
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onPlotHover?.(null);
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    this.activePointers.delete(e.pointerId);
    if (this.isDecorDraggingPaint) {
      this.isDecorDraggingPaint = false;
      this.lastPaintedTileKey = '';
      if (!this.welcomeMode) this.controls.enabled = true;
      this.pointerDownPos.pointerId = -1;
      return;
    }
    if (this.welcomeMode) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (this.pointerDownPos.pointerId !== e.pointerId) return;

    const dx = Math.abs(e.clientX - this.pointerDownPos.x);
    const dy = Math.abs(e.clientY - this.pointerDownPos.y);
    const elapsedMs = performance.now() - this.pointerDownPos.time;
    this.pointerDownPos.pointerId = -1;

    if (dx <= 7 && dy <= 7 && elapsedMs <= 450) {
      if (this.placementType) {
        this.updatePlacementFromPointer(e.clientX, e.clientY);
        return;
      }
      if (this.decorPlaceType) {
        this.updateDecorPlacementFromPointer(e.clientX, e.clientY);
        // Continuous multi-place on single tap for all non-move decor items
        if (!this.movingDecorId) {
          this.lastPaintedTileKey = '';
          this.tryEmitDecorPaintAtCurrent();
        }
        return;
      }
      if (this.decorEditMode) {
        const decorId = this.raycastDecor(e.clientX, e.clientY);
        if (decorId) {
          this.callbacks.onDecorClick?.(decorId, { x: e.clientX, y: e.clientY });
        }
        return;
      }

      if (this.raycastNoticeBoard(e.clientX, e.clientY)) {
        this.callbacks.onNoticeBoardClick?.();
        return;
      }

      if (this.raycastStall(e.clientX, e.clientY)) {
        this.callbacks.onStallClick?.();
        return;
      }

      if (this.raycastHouse(e.clientX, e.clientY)) {
        this.callbacks.onHouseClick?.();
        return;
      }

      const signId = this.raycastExpansionSign(e.clientX, e.clientY);
      if (signId) {
        this.callbacks.onExpansionSignClick?.(signId);
        return;
      }

      const animalHit = this.raycastAnimal(e.clientX, e.clientY);
      if (animalHit) {
        const pos = this.projectAnimalToScreen(animalHit.id);
        this.callbacks.onAnimalClick?.(animalHit.id, pos);
        return;
      }

      const penSpecies = this.raycastPen(e.clientX, e.clientY);
      if (penSpecies) {
        this.callbacks.onPenClick?.(penSpecies);
        return;
      }

      const buildingHit = this.raycastBuilding(e.clientX, e.clientY);
      if (buildingHit) {
        const pos = this.projectBuildingToScreen(buildingHit.id);
        this.callbacks.onBuildingClick?.(buildingHit.id, pos);
        return;
      }

      const hit = this.raycastPlot(e.clientX, e.clientY);
      if (hit) {
        const pos = this.projectPlotToScreen(hit.x, hit.z, 1.0);
        this.callbacks.onPlotClick(hit.x, hit.z, pos);
      }
    }
  };

  private onPointerLeave = (): void => {
    this.hoveredKey = null;
    this.hoveredAnimalId = null;
    this.hoveredBuildingId = null;
    this.hoveringStall = false;
    this.hoveringBoard = false;
    this.hoverFrame.visible = false;
    this.callbacks.onPlotHover?.(null);
    this.callbacks.onAnimalHover?.(null);
    this.callbacks.onBuildingHover?.(null);
    this.callbacks.onStallHover?.(null);
    this.callbacks.onNoticeBoardHover?.(null);
  };

  private onContextLost = (e: Event): void => {
    e.preventDefault();
  };

  private onResize = (): void => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  };

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointercancel', this.onPointerUp);
    dom.addEventListener('pointerleave', this.onPointerLeave);
    dom.addEventListener('webglcontextlost', this.onContextLost);
    window.addEventListener('resize', this.onResize);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.onResize());
      this.resizeObserver.observe(this.container);
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 85);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 6);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    this.lastTime = now;
    this.elapsed += dt;

    // Dynamic Day / Golden Hour / Night Sky Cycle + Seasonal Twilight Bias
    let targetSky = this.currentSeason.twilightBias ?? 0;
    if (this.skyMode === 'golden') {
      targetSky = Math.max(0.55, targetSky);
    } else if (this.skyMode === 'auto') {
      this.autoCyclePhase = (this.autoCyclePhase + dt * 0.018) % 1;
      targetSky = Math.max(
        targetSky,
        0.5 - 0.5 * Math.cos(this.autoCyclePhase * Math.PI * 2),
      );
    }
    this.skyTime = THREE.MathUtils.lerp(this.skyTime, targetSky, Math.min(1, dt * 1.9));

    const tDayToGold = Math.min(1, this.skyTime * 2);
    const tGoldToNight = Math.max(0, (this.skyTime - 0.5) * 2);
    const duskGlow = THREE.MathUtils.clamp((this.skyTime - 0.34) / 0.38, 0, 1);

    if (this.skyMat) {
      _skyColorDay.set(this.currentSeason.skyTintHex);
      _skyColorGold.setHex(0xffcb8c);
      _skyColorNight.setHex(0x23335a);
      _tmpColor.copy(_skyColorDay).lerp(_skyColorGold, tDayToGold).lerp(_skyColorNight, tGoldToNight);
      this.skyMat.color.copy(_tmpColor);
    }
    if (this.scene.fog instanceof THREE.Fog) {
      _fogColorDay.set(this.currentSeason.fogColor);
      _fogColorGold.setHex(0xf7c58f);
      _fogColorNight.setHex(0x1f2b47);
      this.scene.fog.color.copy(_fogColorDay).lerp(_fogColorGold, tDayToGold).lerp(_fogColorNight, tGoldToNight);
    }
    if (this.sunLight) {
      _sunColorDay.setHex(0xfff2d2);
      _sunColorGold.setHex(0xff9f54);
      _sunColorNight.setHex(0x9cb8f0);
      this.sunLight.color.copy(_sunColorDay).lerp(_sunColorGold, tDayToGold).lerp(_sunColorNight, tGoldToNight);
      this.sunLight.intensity = THREE.MathUtils.lerp(2.05, 1.45, tDayToGold) - tGoldToNight * 0.95;
      const angle = THREE.MathUtils.lerp(0.65, -0.35, this.skyTime);
      this.sunLight.position.set(
        Math.sin(angle) * 38 + 12,
        THREE.MathUtils.lerp(48, 18, this.skyTime),
        THREE.MathUtils.lerp(26, -12, this.skyTime),
      );
    }
    if (this.hemiLight) {
      this.hemiLight.intensity = THREE.MathUtils.lerp(0.95, 0.72, tDayToGold) - tGoldToNight * 0.34;
    }
    if (this.fillLight) {
      this.fillLight.intensity = THREE.MathUtils.lerp(0.42, 0.25, tGoldToNight);
    }
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(1.06, 0.92, tGoldToNight);

    // Warm farmhouse/barn windows & Street Lamp real PointLights glow at dusk/night
    const winIntensity = THREE.MathUtils.lerp(0.14, 1.85, duskGlow);
    for (let i = 0; i < this.windowMats.length; i += 1) {
      this.windowMats[i].emissiveIntensity = winIntensity;
    }
    if (this.houseVisual) {
      const nextNight = this.skyTime > 0.62;
      if (nextNight !== this.houseIsNight) {
        this.houseIsNight = nextNight;
      }
      for (const m of this.houseVisual.windowMaterials) {
        m.emissiveIntensity = winIntensity;
      }
      for (const m of this.houseVisual.lampMaterials) {
        m.emissiveIntensity = THREE.MathUtils.lerp(0.35, 2.2, duskGlow);
      }
      for (const bulb of this.houseVisual.lightBulbs) {
        bulb.mat.emissiveIntensity = 0.75 + Math.sin(this.elapsed * 3.8 + bulb.phase) * 0.45 + duskGlow * 0.9;
      }
      if (this.houseVisual.swingPivot) {
        this.houseVisual.swingPivot.rotation.x = Math.sin(this.elapsed * 1.45) * 0.12;
      }
      if (this.houseVisual.vanePivot) {
        this.houseVisual.vanePivot.rotation.y = Math.sin(this.elapsed * 0.65) * 0.42;
      }
    }
    this.decorVisuals.forEach((vis) => {
      if (vis.rig.lampGlassMat) {
        vis.rig.lampGlassMat.emissiveIntensity = THREE.MathUtils.lerp(0.24, 2.35, duskGlow);
      }
      if (vis.rig.lampLight) {
        vis.rig.lampLight.intensity = duskGlow * 14.0;
      }
      if (vis.rig.waterRipple) {
        const phase = (this.elapsed * 0.9) % 1;
        const sc = 0.65 + phase * 1.9;
        vis.rig.waterRipple.scale.set(sc, sc, 1);
        (vis.rig.waterRipple.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.7;
      }
    });

    // Gentle seasonal weather particles (snow / leaves / petals / mist)
    if (this.seasonalPoints && this.seasonalPointsVel) {
      const attr = this.seasonalPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const vel = this.seasonalPointsVel;
      const mode = this.currentSeason.particleMode;
      for (let i = 0; i < attr.count; i += 1) {
        const idx = i * 3;
        arr[idx] += vel[idx] * dt + (mode === 'leaves' ? Math.sin(this.elapsed * 1.6 + i) * 0.4 * dt : 0);
        arr[idx + 1] += vel[idx + 1] * dt;
        arr[idx + 2] += vel[idx + 2] * dt;
        if (mode === 'mist') {
          if (arr[idx + 1] > 7.5) arr[idx + 1] = 0.6;
        } else if (arr[idx + 1] < 0) {
          arr[idx + 1] = 34 + Math.random() * 6;
          arr[idx] = (Math.random() - 0.5) * 120;
          arr[idx + 2] = (Math.random() - 0.5) * 110;
        }
        if (arr[idx] > 62) arr[idx] = -62;
        if (arr[idx] < -62) arr[idx] = 62;
      }
      attr.needsUpdate = true;
    }

    // Gentle orbital welcome camera vs interactive player controls
    if (this.welcomeMode) {
      this.orbitAngle += dt * 0.085;
      const radius = 62.0;
      this.camera.position.set(
        Math.sin(this.orbitAngle) * radius,
        36.0 + Math.sin(this.elapsed * 0.4) * 1.4,
        Math.cos(this.orbitAngle) * radius - 2.0,
      );
      this.camera.lookAt(0, 0.5, -2.0);
    } else {
      if (this.cameraResetting) {
        const alpha = 1 - Math.exp(-6.5 * dt);
        this.camera.position.lerp(this.defaultCameraPos, alpha);
        this.controls.target.lerp(this.defaultTarget, alpha);
        if (
          this.camera.position.distanceTo(this.defaultCameraPos) < 0.08 &&
          this.controls.target.distanceTo(this.defaultTarget) < 0.08
        ) {
          this.cameraResetting = false;
        }
      }
      this.controls.update();
      // Clamp camera target inside the massive 32x32 mega-farm bounds
      this.controls.target.x = THREE.MathUtils.clamp(this.controls.target.x, -54, 54);
      this.controls.target.z = THREE.MathUtils.clamp(this.controls.target.z, -44, 48);
      this.controls.target.y = 0;
      if (this.camera.position.y < 3.5) this.camera.position.y = 3.5;
    }

    // Windmill rotor spin
    if (this.windmillBlades) {
      this.windmillBlades.rotation.z -= dt * 0.58;
    }

    // Pond & aquatic pen caustic shimmer
    if (this.pondWaterMat && this.pondWaterMat.map) {
      this.pondWaterMat.map.offset.x = (this.elapsed * 0.03) % 1;
      this.pondWaterMat.map.offset.y = Math.sin(this.elapsed * 0.4) * 0.04;
    }
    this.penVisuals.forEach((pen) => {
      if (pen.waterMesh) {
        pen.waterMesh.position.y = 0.06 + Math.sin(this.elapsed * 2.2) * 0.012;
      }
    });

    // Gently swaying stylized trees
    for (let i = 0; i < this.swayingTrees.length; i += 1) {
      const t = this.swayingTrees[i];
      t.group.rotation.z = Math.sin(this.elapsed * t.speed + t.phase) * t.amp;
      t.group.rotation.x = Math.cos(this.elapsed * t.speed * 0.7 + t.phase) * t.amp * 0.5;
    }

    // Drifting sky clouds
    for (let i = 0; i < this.clouds.length; i += 1) {
      const c = this.clouds[i];
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > c.limit) c.group.position.x = -c.limit;
    }

    // Cozy chimney smoke puffs
    for (let i = 0; i < this.smokePuffs.length; i += 1) {
      const s = this.smokePuffs[i];
      s.age += dt;
      if (s.age > s.maxAge) s.age -= s.maxAge;
      const ratio = s.age / s.maxAge;
      s.mesh.position.set(
        s.origin.x + s.driftX * s.age,
        s.origin.y + ratio * 3.4,
        s.origin.z + s.driftZ * s.age,
      );
      s.mesh.scale.setScalar(0.55 + ratio * 1.45);
      (s.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - ratio) * 0.44;
    }

    // Crop sway, ready halo spin, & pop-in squash-stretch
    this.plotVisuals.forEach((vis) => {
      if (vis.popTimer > 0) {
        vis.popTimer = Math.max(0, vis.popTimer - dt);
        const t = 1 - vis.popTimer / 0.28;
        const bounce = 1 + Math.sin(t * Math.PI) * 0.22;
        if (vis.cropGroup) {
          vis.cropGroup.scale.set(1 / Math.sqrt(bounce), bounce, 1 / Math.sqrt(bounce));
        }
        vis.soilMesh.scale.y = 1 + Math.sin(t * Math.PI) * 0.35;
      } else {
        if (vis.cropGroup) vis.cropGroup.scale.set(1, 1, 1);
        vis.soilMesh.scale.y = 1;
      }

      if (vis.cropGroup && vis.currentStage >= 1) {
        const swayAmp = vis.currentState === 'ready' ? 0.055 : 0.025;
        vis.cropGroup.rotation.z = Math.sin(this.elapsed * 2.1 + vis.swayOffset) * swayAmp;
      }

      if (vis.readyHalo && vis.readyHalo.visible) {
        vis.readyHalo.rotation.y += dt * 1.4;
        vis.readyHalo.position.y = 0.28 + Math.sin(this.elapsed * 3.4 + vis.swayOffset) * 0.08;
      }
    });

    // Smooth wandering & signature idle animations for livestock animals (beehives stay stationary!)
    this.animalVisuals.forEach((vis) => {
      const pos = vis.rig.group.position;
      const type = vis.data.type;

      if (vis.rig.isStationary || type === 'beehive') {
        // Gentle buzzing orbiting bees around the apiary box
        if (vis.rig.beePivots) {
          const speedBoost = vis.currentState === 'ready' ? 1.45 : 1.0;
          vis.rig.beePivots.forEach((pivot, idx) => {
            pivot.rotation.y += dt * (1.8 + idx * 0.35) * speedBoost;
            const bee = pivot.children[0];
            if (bee) {
              bee.position.y = 0.92 + idx * 0.14 + Math.sin(this.elapsed * 5.8 + idx * 1.7) * 0.12;
            }
          });
        }
        vis.rig.group.rotation.y = 0;
      } else {
        const walkSpeed =
          type === 'chicken' || type === 'duck' || type === 'rabbit' || type === 'goose'
            ? 1.15
            : type === 'horse' || type === 'ostrich' || type === 'emu' || type === 'deer' || type === 'fox'
              ? 1.4
              : type === 'goat' || type === 'turkey' || type === 'peacock' || type === 'reindeer'
                ? 1.04
                : type === 'koi'
                  ? 0.92
                  : type === 'pig'
                    ? 0.9
                    : type === 'sheep' || type === 'alpaca' || type === 'llama'
                      ? 0.84
                      : 0.64;

        const penLevel = getPenLevel(this.latestPens, type);
        const penBounds = getPenBounds(type, penLevel);

        if (vis.pauseTimer > 0) {
          vis.pauseTimer -= dt;
          vis.idlePhase += dt;
          // Stop legs & perform signature idle motion
          vis.rig.legs.forEach((leg) => {
            leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, 0, 8, dt);
          });
          vis.rig.bodyPivot.rotation.z = THREE.MathUtils.damp(vis.rig.bodyPivot.rotation.z, 0, 8, dt);
          vis.rig.bodyPivot.position.y = THREE.MathUtils.damp(
            vis.rig.bodyPivot.position.y,
            type === 'koi' ? Math.sin(this.elapsed * 2.8 + vis.idlePhase) * 0.04 : 0,
            8,
            dt,
          );

          if (type === 'chicken' || type === 'turkey' || type === 'goose') {
            const peck = Math.max(0, Math.sin(vis.idlePhase * (type === 'turkey' ? 3.8 : 5.2))) ** 2;
            vis.rig.headPivot.rotation.x = peck * 0.62;
            if ((type === 'turkey' || type === 'goose') && vis.rig.tailPivot) {
              vis.rig.tailPivot.rotation.z = Math.sin(vis.idlePhase * 2.5) * 0.16;
            }
          } else if (type === 'peacock') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 2.8) * 0.16;
            if (vis.rig.tailPivot) {
              vis.rig.tailPivot.rotation.z = Math.sin(vis.idlePhase * 2.2) * 0.28;
            }
          } else if (type === 'fox') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 3.1) * 0.14;
            if (vis.rig.tailPivot) {
              vis.rig.tailPivot.rotation.y = Math.sin(vis.idlePhase * 5.2) * 0.36;
            }
          } else if (type === 'koi') {
            if (vis.rig.tailPivot) {
              vis.rig.tailPivot.rotation.y = Math.sin(this.elapsed * 6.5 + vis.idlePhase) * 0.34;
            }
          } else if (type === 'rabbit') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 4.5) * 0.18;
            vis.rig.bodyPivot.position.y = Math.max(0, Math.sin(vis.idlePhase * 4.2)) ** 6 * 0.14;
          } else if (type === 'ostrich' || type === 'emu') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 2.2) * 0.28;
            vis.rig.headPivot.rotation.z = Math.sin(vis.idlePhase * 1.4) * 0.16;
          } else if (type === 'buffalo' || type === 'yak') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 1.1) * 0.16 + 0.12;
            if (vis.rig.tailPivot) {
              vis.rig.tailPivot.rotation.z = Math.sin(vis.idlePhase * 2.8) * 0.28;
            }
          } else if (type === 'duck') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 3.4) * 0.25 + 0.12;
            vis.rig.bodyPivot.rotation.z = Math.sin(vis.idlePhase * 2.2) * 0.06;
          } else if (type === 'cow' || type === 'donkey' || type === 'reindeer' || type === 'deer') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 1.4) * 0.22 + 0.14;
            if (vis.rig.tailPivot) {
              vis.rig.tailPivot.rotation.z = Math.sin(vis.idlePhase * 3.2) * 0.35;
            }
          } else if (type === 'sheep') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 1.9) * 0.26 + 0.18;
          } else if (type === 'goat') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 2.6) * 0.24 + 0.12;
            vis.rig.bodyPivot.position.y = Math.max(0, Math.sin(vis.idlePhase * 3.8)) ** 4 * 0.12;
          } else if (type === 'alpaca' || type === 'llama') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 1.6) * 0.16;
            vis.rig.headPivot.rotation.z = Math.sin(vis.idlePhase * 1.1) * 0.14;
          } else if (type === 'horse') {
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 1.8) * 0.18 + 0.08;
            if (vis.rig.tailPivot) {
              vis.rig.tailPivot.rotation.z = Math.sin(vis.idlePhase * 3.8) * 0.28;
            }
          } else {
            // Pig snout wiggle & curly tail wag
            vis.rig.headPivot.rotation.x = Math.sin(vis.idlePhase * 2.8) * 0.16;
            if (vis.rig.tailPivot) {
              vis.rig.tailPivot.rotation.z = Math.sin(vis.idlePhase * 6.0) * 0.28;
            }
          }

          if (vis.pauseTimer <= 0) {
            const wp = randomPenPoint(type, penLevel);
            vis.targetX = wp.x;
            vis.targetZ = wp.z;
          }
        } else {
          const dx = vis.targetX - pos.x;
          const dz = vis.targetZ - pos.z;
          const dist = Math.hypot(dx, dz);

          if (dist < 0.22) {
            vis.pauseTimer = type === 'koi' ? 0.35 + Math.random() * 0.8 : 2.0 + Math.random() * 2.8;
          } else {
            const targetYaw = Math.atan2(dx, dz);
            let angleDiff = targetYaw - vis.facingYaw;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
            vis.facingYaw += angleDiff * Math.min(1, dt * 6.0);
            vis.rig.group.rotation.y = vis.facingYaw;

            const step = Math.min(dist, walkSpeed * dt);
            pos.x = THREE.MathUtils.clamp(pos.x + (dx / dist) * step, penBounds.minX, penBounds.maxX);
            pos.z = THREE.MathUtils.clamp(pos.z + (dz / dist) * step, penBounds.minZ, penBounds.maxZ);

            vis.walkPhase +=
              dt *
              (type === 'chicken' || type === 'duck' || type === 'rabbit' || type === 'goose'
                ? 11.5
                : type === 'horse' || type === 'ostrich' || type === 'emu' || type === 'deer' || type === 'fox'
                  ? 9.6
                  : type === 'goat' || type === 'turkey' || type === 'peacock' || type === 'reindeer'
                    ? 9.2
                    : type === 'pig'
                      ? 8.5
                      : type === 'sheep' || type === 'alpaca' || type === 'llama'
                        ? 7.8
                        : 5.0);
            const legSwing = Math.sin(vis.walkPhase) * (type === 'cow' || type === 'buffalo' || type === 'yak' ? 0.3 : type === 'horse' || type === 'ostrich' || type === 'emu' || type === 'deer' ? 0.5 : 0.42);
            vis.rig.legs.forEach((leg, idx) => {
              leg.rotation.x = idx % 2 === 0 ? legSwing : -legSwing;
            });

            if (type === 'koi') {
              vis.rig.bodyPivot.rotation.y = Math.sin(vis.walkPhase * 1.35) * 0.14;
              if (vis.rig.tailPivot) {
                vis.rig.tailPivot.rotation.y = Math.sin(vis.walkPhase * 1.6) * 0.45;
              }
            } else if (type === 'sheep' || type === 'goat' || type === 'rabbit') {
              vis.rig.bodyPivot.position.y = Math.abs(Math.sin(vis.walkPhase)) * (type === 'rabbit' ? 0.22 : type === 'goat' ? 0.17 : 0.14);
              vis.rig.bodyPivot.rotation.z = 0;
            } else if (type === 'pig' || type === 'duck' || type === 'turkey' || type === 'goose') {
              vis.rig.bodyPivot.rotation.z = Math.sin(vis.walkPhase) * (type === 'duck' || type === 'goose' ? 0.14 : 0.11);
              vis.rig.bodyPivot.position.y = Math.abs(Math.sin(vis.walkPhase)) * 0.04;
            } else if (type === 'horse' || type === 'ostrich' || type === 'emu' || type === 'deer' || type === 'reindeer') {
              vis.rig.bodyPivot.position.y = Math.abs(Math.sin(vis.walkPhase)) * 0.1;
              vis.rig.headPivot.rotation.x = Math.sin(vis.walkPhase * 0.9) * 0.14;
              if (vis.rig.tailPivot) {
                vis.rig.tailPivot.rotation.z = Math.sin(vis.walkPhase * 1.4) * 0.26;
              }
            } else if (type === 'alpaca' || type === 'llama' || type === 'peacock') {
              vis.rig.bodyPivot.position.y = Math.abs(Math.sin(vis.walkPhase)) * 0.07;
              vis.rig.headPivot.rotation.z = Math.sin(vis.walkPhase * 0.5) * 0.08;
            } else if (type === 'chicken') {
              vis.rig.bodyPivot.position.y = Math.abs(Math.sin(vis.walkPhase)) * 0.055;
              vis.rig.headPivot.rotation.x = Math.sin(vis.walkPhase * 1.1) * 0.18;
            } else {
              vis.rig.bodyPivot.position.y = Math.abs(Math.sin(vis.walkPhase)) * 0.035;
              vis.rig.headPivot.rotation.x = Math.sin(vis.walkPhase * 0.5) * 0.08;
              if (vis.rig.tailPivot) {
                vis.rig.tailPivot.rotation.z = Math.sin(vis.walkPhase * 1.4) * 0.22;
              }
            }
          }
        }
      }

      // Squash/bounce pop on purchase, feed, or collect
      if (vis.popTimer > 0) {
        vis.popTimer = Math.max(0, vis.popTimer - dt);
        const t = 1 - vis.popTimer / 0.32;
        const bounce = 1 + Math.sin(t * Math.PI) * 0.26;
        vis.rig.group.scale.set(1 / Math.sqrt(bounce), bounce, 1 / Math.sqrt(bounce));
      } else {
        vis.rig.group.scale.set(1, 1, 1);
      }

      // Floating status badge bounce & ready ring pulse
      if (vis.rig.badgeSprite.visible) {
        const isReady = vis.currentState === 'ready';
        const bobAmp = isReady ? 0.14 : 0.06;
        const bobSpeed = isReady ? 4.6 : 2.6;
        vis.rig.badgeSprite.position.y = vis.rig.badgeHeight + Math.sin(this.elapsed * bobSpeed + vis.idlePhase) * bobAmp;
        const sc = isReady ? 0.92 + Math.sin(this.elapsed * 5.0) * 0.08 : 0.78;
        vis.rig.badgeSprite.scale.set(sc, sc, 1);
      }
      if (vis.rig.readyRing.visible) {
        const rs = 1 + Math.sin(this.elapsed * 4.2 + vis.idlePhase) * 0.07;
        vis.rig.readyRing.scale.set(rs, rs, 1);
      }
    });

    // Crafting building animations (only active while crafting!) & ready badge bobbing
    this.buildingVisuals.forEach((vis) => {
      vis.animPhase += dt;
      const rig = vis.rig;
      const active = vis.isCrafting;

      if (rig.rotorPivot && active) {
        if (vis.data.type === 'ice_cream_parlor') {
          rig.rotorPivot.rotation.y += dt * 1.65;
        } else {
          rig.rotorPivot.rotation.z -= dt * 1.45;
        }
      }

      if (rig.glowMesh) {
        const mat = rig.glowMesh.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = active ? 1.1 + Math.sin(this.elapsed * 6.5 + vis.animPhase) * 0.35 : 0.08;
      }

      if (rig.churnPivot) {
        const baseChurnY = vis.data.type === 'ice_cream_parlor' ? 0.56 : 0.88;
        rig.churnPivot.position.y = active
          ? baseChurnY + Math.abs(Math.sin(this.elapsed * 5.2 + vis.animPhase)) * 0.16
          : baseChurnY;
      }

      if (rig.crankPivot && active) {
        rig.crankPivot.rotation.y += dt * 2.6;
      }
      if (rig.pressPlate) {
        const basePressY = vis.data.type === 'winery' ? 0.76 : 1.92;
        const activePressY = vis.data.type === 'winery' ? 0.72 : 1.88;
        rig.pressPlate.position.y = active
          ? activePressY + Math.sin(this.elapsed * 3.8 + vis.animPhase) * 0.12
          : basePressY;
      }

      if (rig.wheelPivot && active) {
        rig.wheelPivot.rotation.x += dt * 2.4;
      }
      if (rig.shuttleMesh && active) {
        rig.shuttleMesh.position.x = -0.22 + Math.sin(this.elapsed * 4.5 + vis.animPhase) * 0.42;
      }

      if (rig.puffMeshes && rig.puffAges && rig.smokeOrigin) {
        for (let i = 0; i < rig.puffMeshes.length; i += 1) {
          const puff = rig.puffMeshes[i];
          if (!active) {
            puff.visible = false;
            continue;
          }
          puff.visible = true;
          rig.puffAges[i] = (rig.puffAges[i] + dt) % 2.8;
          const ratio = rig.puffAges[i] / 2.8;
          puff.position.set(
            rig.smokeOrigin.x + Math.sin(ratio * 4 + i) * 0.16 + ratio * 0.35,
            rig.smokeOrigin.y + ratio * 2.2,
            rig.smokeOrigin.z - ratio * 0.25,
          );
          puff.scale.setScalar(0.55 + ratio * 1.25);
          (puff.material as THREE.MeshBasicMaterial).opacity = (1 - ratio) * 0.56;
        }
      }

      if (vis.popTimer > 0) {
        vis.popTimer = Math.max(0, vis.popTimer - dt);
        const t = 1 - vis.popTimer / 0.36;
        const bounce = 1 + Math.sin(t * Math.PI) * 0.14;
        rig.group.scale.set(1 / Math.sqrt(bounce), bounce, 1 / Math.sqrt(bounce));
      } else {
        rig.group.scale.set(1, 1, 1);
      }

      if (rig.badgeSprite.visible) {
        rig.badgeSprite.position.y = rig.badgeHeight + Math.sin(this.elapsed * 4.4 + vis.animPhase) * 0.18;
        const sc = 1.18 + Math.sin(this.elapsed * 4.8) * 0.08;
        rig.badgeSprite.scale.set(sc, sc, 1);
      }
      if (rig.readyRing.visible) {
        const rs = 1 + Math.sin(this.elapsed * 3.8 + vis.animPhase) * 0.04;
        rig.readyRing.scale.set(rs, rs, 1);
      }
    });

    // Gentle bob on Roadside Market Stall badge when earnings/sale active
    if (this.marketStall && this.marketStall.badgeSprite.visible) {
      this.marketStall.badgeSprite.position.y = 3.85 + Math.sin(this.elapsed * 4.2) * 0.16;
    }

    // Pulsing bob on Notice Board badge when orders/quests are ready to claim
    if (this.noticeBoard && this.noticeBoard.badgeSprite.visible) {
      this.noticeBoard.badgeSprite.position.y = 3.55 + Math.sin(this.elapsed * 4.8) * 0.18;
      const sc = 0.95 + Math.sin(this.elapsed * 5.2) * 0.1;
      this.noticeBoard.badgeSprite.scale.set(sc, sc, 1);
    }

    // Update burst particles
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.velocity.y -= p.gravity * dt;
      _vec3.copy(p.velocity).multiplyScalar(dt);
      p.mesh.position.add(_vec3);
      p.mesh.rotation.x += dt * 5;
      p.mesh.rotation.y += dt * 4;
      const shrink = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.01, shrink));
    }

    // Periodically check hover frame subtle pulse
    if (this.hoverFrame.visible) {
      const s = 1 + Math.sin(this.elapsed * 6) * 0.03;
      this.hoverFrame.scale.set(s, 1, s);
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public getPlotsSnapshot(): FarmPlot[] {
    return this.latestPlots;
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointercancel', this.onPointerUp);
    dom.removeEventListener('pointerleave', this.onPointerLeave);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    window.removeEventListener('resize', this.onResize);
    this.resizeObserver?.disconnect();

    this.controls.dispose();
    this.textures.dispose();
    this.animalBadgeTextures.dispose();
    this.buildingBadgeTextures.dispose();
    if (this.marketStall) {
      this.marketStall.dispose();
      this.marketStall = null;
    }
    if (this.noticeBoard) {
      this.noticeBoard.dispose();
      this.noticeBoard = null;
    }
    this.expansionSigns.forEach((s) => s.dispose());
    this.expansionSigns.clear();
    this.expansionRopes.clear();
    this.sharedRopePostGeo.dispose();
    this.sharedRopeRailXGeo.dispose();
    this.sharedRopeRailZGeo.dispose();
    this.sharedRopeMat.dispose();
    this.sharedPostMat.dispose();
    this.penVisuals.forEach((p) => p.signTexture.dispose());
    this.penVisuals.clear();
    if (this.seasonalPoints) {
      this.seasonalPoints.geometry.dispose();
      (this.seasonalPoints.material as THREE.PointsMaterial).dispose();
      this.seasonalPoints = null;
    }
    this.instancedFencePosts?.geometry.dispose();
    (this.instancedFencePosts?.material as THREE.Material | undefined)?.dispose();
    this.instancedFenceRails?.geometry.dispose();
    (this.instancedFenceRails?.material as THREE.Material | undefined)?.dispose();
    this.instancedGrassTufts?.geometry.dispose();
    this.grassTuftMat?.dispose();
    this.decorVisuals.forEach((d) => d.rig.dispose());
    this.decorVisuals.clear();
    if (this.decorPlaceGhost) {
      this.decorPlaceGhost.dispose();
      this.decorPlaceGhost = null;
    }
    if (this.placementGhost) {
      this.placementGhost.dispose();
      this.placementGhost = null;
    }
    this.particleGeo.dispose();
    this.sharedGeos.tile.dispose();
    this.sharedGeos.soil.dispose();
    this.sharedGeos.border.dispose();
    this.sharedGeos.hit.dispose();
    this.hoverFrame.geometry.dispose();
    this.hoverMat.dispose();

    Object.values(this.sharedMats).forEach((m) => m.dispose());
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
