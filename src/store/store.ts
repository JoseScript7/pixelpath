// VISIONA — Global State (Zustand)
// Every piece of data that crosses screens lives here.
// WebSocket events route through handleJobEvent → store updates → UI re-renders.
import { create } from 'zustand';

// ── Types ───────────────────────────────────────────────

export interface DeclutterStats {
  objectsMasked: number;
  confidence: number;
  inpaintMs: number;
}

export interface StyleRecommendation {
  id: string;
  name: string;
  confidence: number;
  previewUrl: string | null;
  palette?: string[];
  keyDecisions?: string[];
}

export interface SceneItem {
  id: string;
  name: string;
  category: string;
  priceInr: number;
  retailer: string;
  imageUrl: string;
  productUrl: string;
}

export interface Segmentation {
  roomType: string;
  confidence: number;
  objectsMasked: number;
  dimensions: { width_ft: number; depth_ft: number; height_ft: number };
  palette: string[];
  svg?: string;
}

export interface SceneGraph {
  camera: { position: number[] };
  lights: { type: string; intensity: number; position?: number[] }[];
  objects: {
    id: string; name: string; model_url: string;
    position: number[]; rotation: number[]; scale: number[];
    price_inr?: number; retailer?: string;
  }[];
}

export interface PipelineStage {
  stage: string;
  status: 'pending' | 'loading' | 'complete' | 'error';
  progress: number;
  message: string;
}

export type JobStatus = 'idle' | 'loading' | 'complete' | 'error';
export type UploadStatus = 'idle' | 'uploading' | 'processing' | 'complete' | 'error';

// ── Store Interface ─────────────────────────────────────

interface VisionaStore {
  // User
  userName: string;
  avatarUrl: string | null;
  projectCount: number;
  itemsCurated: number;
  budgetLimitPaise: number;
  setUser: (name: string, avatarUrl?: string | null) => void;

  // Upload
  uploadId: string | null;
  originalImageUrl: string | null;
  uploadStatus: UploadStatus;
  setUpload: (id: string, url: string) => void;
  setUploadStatus: (s: UploadStatus) => void;

  // Segmentation
  segmentation: Segmentation | null;
  setSegmentation: (seg: Segmentation) => void;

  // DeClutter
  declutteredImageUrl: string | null;
  declutterStats: DeclutterStats;
  declutterJobStatus: JobStatus;
  setDeclutterResult: (url: string, stats: DeclutterStats) => void;
  setDeclutterJobStatus: (s: JobStatus) => void;

  // Style
  styleRecommendations: StyleRecommendation[];
  selectedStyle: string | null;
  selectedTimeOfDay: string;
  setStyleRecommendations: (styles: StyleRecommendation[]) => void;
  setSelectedStyle: (s: string) => void;
  setSelectedTimeOfDay: (t: string) => void;

  // Render
  renderUrl: string | null;
  renderJobStatus: JobStatus;
  renderProgress: number;
  setRenderUrl: (url: string) => void;
  setRenderJobStatus: (s: JobStatus) => void;
  setRenderProgress: (p: number) => void;

  // Budget + Scene Items
  budgetInr: number;
  sceneItems: SceneItem[];
  setBudgetInr: (amount: number) => void;
  setSceneItems: (items: SceneItem[]) => void;
  addSceneItem: (item: SceneItem) => void;
  removeSceneItem: (id: string) => void;

  // Scene Graph (3D)
  sceneGraph: SceneGraph | null;
  setSceneGraph: (sg: SceneGraph) => void;

  // Gaussian Splatting (360°)
  splatViewerUrl: string | null;
  splatProgress: number;
  setSplatViewerUrl: (url: string) => void;
  setSplatProgress: (p: number) => void;

  // Quick Actions
  activeQuickAction: string | null;
  quickActionStatus: JobStatus;
  setActiveQuickAction: (action: string | null) => void;
  setQuickActionStatus: (s: JobStatus) => void;

  // Pipeline Stages (for processing screen)
  pipelineStages: PipelineStage[];
  updatePipelineStage: (stage: string, status: PipelineStage['status'], progress: number, message: string) => void;

  // NLP Design Bar
  nlpPrompt: string;
  nlpTranslated: string | null;
  nlpStatus: JobStatus;
  setNlpPrompt: (p: string) => void;
  setNlpTranslated: (t: string | null) => void;
  setNlpStatus: (s: JobStatus) => void;

  // Reset
  resetPipeline: () => void;
}

// ── Initial State ───────────────────────────────────────

const initialPipelineStages: PipelineStage[] = [
  { stage: 'segmentation', status: 'pending', progress: 0, message: 'Detecting room boundaries...' },
  { stage: 'declutter', status: 'pending', progress: 0, message: 'Removing existing furniture...' },
  { stage: 'style_inference', status: 'pending', progress: 0, message: 'Analysing style fit...' },
];

const initialState = {
  userName: 'Designer',
  avatarUrl: null as string | null,
  projectCount: 0,
  itemsCurated: 0,
  budgetLimitPaise: 0,
  uploadId: null,
  originalImageUrl: null,
  uploadStatus: 'idle' as UploadStatus,
  segmentation: null,
  declutteredImageUrl: null,
  declutterStats: { objectsMasked: 0, confidence: 0, inpaintMs: 0 },
  declutterJobStatus: 'idle' as JobStatus,
  styleRecommendations: [] as StyleRecommendation[],
  selectedStyle: null,
  selectedTimeOfDay: 'afternoon',
  renderUrl: null,
  renderJobStatus: 'idle' as JobStatus,
  renderProgress: 0,
  budgetInr: 0,
  sceneItems: [] as SceneItem[],
  sceneGraph: null,
  splatViewerUrl: null,
  splatProgress: 0,
  activeQuickAction: null,
  quickActionStatus: 'idle' as JobStatus,
  nlpPrompt: '',
  nlpTranslated: null as string | null,
  nlpStatus: 'idle' as JobStatus,
  pipelineStages: initialPipelineStages,
};

// ── Store ───────────────────────────────────────────────

export const useStore = create<VisionaStore>((set) => ({
  ...initialState,

  // User
  setUser: (name, avatarUrl = null) => set({ userName: name, avatarUrl }),

  // Upload
  setUpload: (id, url) => set({ uploadId: id, originalImageUrl: url, uploadStatus: 'processing' }),
  setUploadStatus: (s) => set({ uploadStatus: s }),

  // Segmentation
  setSegmentation: (seg) => set({ segmentation: seg }),

  // DeClutter
  setDeclutterResult: (url, stats) => set({
    declutteredImageUrl: url,
    declutterStats: stats,
    declutterJobStatus: 'complete',
  }),
  setDeclutterJobStatus: (s) => set({ declutterJobStatus: s }),

  // Style
  setStyleRecommendations: (styles) => set({ styleRecommendations: styles }),
  setSelectedStyle: (s) => set({ selectedStyle: s }),
  setSelectedTimeOfDay: (t) => set({ selectedTimeOfDay: t }),

  // Render
  setRenderUrl: (url) => set({ renderUrl: url, renderJobStatus: 'complete' }),
  setRenderJobStatus: (s) => set({ renderJobStatus: s }),
  setRenderProgress: (p) => set({ renderProgress: p }),

  // Budget
  setBudgetInr: (amount) => set({ budgetInr: amount }),
  setSceneItems: (items) => set({
    sceneItems: items,
    budgetInr: items.reduce((sum, i) => sum + i.priceInr, 0),
  }),
  addSceneItem: (item) => set((state) => {
    const items = [...state.sceneItems, item];
    return { sceneItems: items, budgetInr: items.reduce((s, i) => s + i.priceInr, 0) };
  }),
  removeSceneItem: (id) => set((state) => {
    const items = state.sceneItems.filter((i) => i.id !== id);
    return { sceneItems: items, budgetInr: items.reduce((s, i) => s + i.priceInr, 0) };
  }),

  // Scene Graph
  setSceneGraph: (sg) => set({ sceneGraph: sg }),

  // Splat
  setSplatViewerUrl: (url) => set({ splatViewerUrl: url, splatProgress: 100 }),
  setSplatProgress: (p) => set({ splatProgress: p }),

  // Quick Actions
  setActiveQuickAction: (action) => set({ activeQuickAction: action }),
  setQuickActionStatus: (s) => set({ quickActionStatus: s }),

  // Pipeline Stages
  updatePipelineStage: (stage, status, progress, message) => set((state) => ({
    pipelineStages: state.pipelineStages.map((ps) =>
      ps.stage === stage ? { ...ps, status, progress, message } : ps
    ),
  })),

  // NLP Design Bar
  setNlpPrompt: (p) => set({ nlpPrompt: p }),
  setNlpTranslated: (t) => set({ nlpTranslated: t }),
  setNlpStatus: (s) => set({ nlpStatus: s }),

  // Reset (preserves user data)
  resetPipeline: () => set((state) => ({
    ...initialState,
    userName: state.userName,
    avatarUrl: state.avatarUrl,
    projectCount: state.projectCount,
    itemsCurated: state.itemsCurated,
    budgetLimitPaise: state.budgetLimitPaise,
    pipelineStages: [...initialPipelineStages],
  })),
}));
