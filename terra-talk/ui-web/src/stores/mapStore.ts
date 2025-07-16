import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// レイヤー表示状態の型定義
interface LayerVisibility {
  [layerId: string]: boolean;
}

// レイヤー透明度状態の型定義
interface LayerOpacity {
  [layerId: string]: number;
}

// 同心円データの型定義
interface CircleData {
  id: string;
  center: [number, number]; // [longitude, latitude]
  radius: number; // メートル単位
  color: string;
  createdAt: number;
}

// チャットメッセージの型定義
interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: number;
  context?: {
    layerStates: LayerVisibility;
    circles: CircleData[];
    mapCenter: [number, number];
    mapZoom: number;
  };
}

// ストア状態の型定義
interface MapStoreState {
  // レイヤー管理
  layerVisibility: LayerVisibility;
  layerOpacity: LayerOpacity;
  
  // 地図状態
  mapCenter: [number, number];
  mapZoom: number;
  mapBearing: number;
  mapPitch: number;
  
  // 同心円データ
  circles: CircleData[];
  
  // チャット履歴
  chatMessages: ChatMessage[];
  
  // UI状態
  sidebarOpen: boolean;
  chatOpen: boolean;
  layerPanelOpen: boolean;
}

// ストアアクションの型定義
interface MapStoreActions {
  // レイヤー操作
  toggleLayer: (layerId: string) => void;
  setLayerOpacity: (layerId: string, opacity: number) => void;
  setLayerVisibility: (layerId: string, visible: boolean) => void;
  
  // 地図操作
  setMapView: (center: [number, number], zoom: number) => void;
  setMapBearing: (bearing: number) => void;
  setMapPitch: (pitch: number) => void;
  
  // 同心円操作
  addCircle: (circle: Omit<CircleData, 'id' | 'createdAt'>) => void;
  removeCircle: (circleId: string) => void;
  updateCircle: (circleId: string, updates: Partial<CircleData>) => void;
  clearCircles: () => void;
  
  // チャット操作
  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChatHistory: () => void;
  
  // UI操作
  toggleSidebar: () => void;
  toggleChat: () => void;
  toggleLayerPanel: () => void;
  setSidebarOpen: (open: boolean) => void;
  setChatOpen: (open: boolean) => void;
  setLayerPanelOpen: (open: boolean) => void;
}

type MapStore = MapStoreState & MapStoreActions;

// デフォルト状態
const defaultState: MapStoreState = {
  // レイヤー初期状態
  layerVisibility: {
    terrain: true,
    buildings: true,
    gsi_aerial: false,
    gsj_geology: false,
  },
  layerOpacity: {
    terrain: 1.0,
    buildings: 0.8,
    gsi_aerial: 0.7,
    gsj_geology: 0.6,
  },
  
  // 地図初期状態（日本中心）
  mapCenter: [139.7671, 35.6812], // 東京
  mapZoom: 10,
  mapBearing: 0,
  mapPitch: 45, // 3D表示用
  
  // データ初期状態
  circles: [],
  chatMessages: [],
  
  // UI初期状態
  sidebarOpen: true,
  chatOpen: false,
  layerPanelOpen: true,
};

export const useMapStore = create<MapStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...defaultState,
        
        // レイヤー操作
        toggleLayer: (layerId: string) => {
          set((state) => ({
            layerVisibility: {
              ...state.layerVisibility,
              [layerId]: !state.layerVisibility[layerId],
            },
          }));
        },
        
        setLayerOpacity: (layerId: string, opacity: number) => {
          set((state) => ({
            layerOpacity: {
              ...state.layerOpacity,
              [layerId]: Math.max(0, Math.min(1, opacity)),
            },
          }));
        },
        
        setLayerVisibility: (layerId: string, visible: boolean) => {
          set((state) => ({
            layerVisibility: {
              ...state.layerVisibility,
              [layerId]: visible,
            },
          }));
        },
        
        // 地図操作
        setMapView: (center: [number, number], zoom: number) => {
          set({ mapCenter: center, mapZoom: zoom });
        },
        
        setMapBearing: (bearing: number) => {
          set({ mapBearing: bearing });
        },
        
        setMapPitch: (pitch: number) => {
          set({ mapPitch: Math.max(0, Math.min(60, pitch)) });
        },
        
        // 同心円操作
        addCircle: (circle) => {
          const newCircle: CircleData = {
            ...circle,
            id: `circle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            createdAt: Date.now(),
          };
          set((state) => ({
            circles: [...state.circles, newCircle],
          }));
        },
        
        removeCircle: (circleId: string) => {
          set((state) => ({
            circles: state.circles.filter((circle) => circle.id !== circleId),
          }));
        },
        
        updateCircle: (circleId: string, updates: Partial<CircleData>) => {
          set((state) => ({
            circles: state.circles.map((circle) =>
              circle.id === circleId ? { ...circle, ...updates } : circle
            ),
          }));
        },
        
        clearCircles: () => {
          set({ circles: [] });
        },
        
        // チャット操作
        addChatMessage: (message) => {
          const newMessage: ChatMessage = {
            ...message,
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: Date.now(),
            context: message.context || {
              layerStates: get().layerVisibility,
              circles: get().circles,
              mapCenter: get().mapCenter,
              mapZoom: get().mapZoom,
            },
          };
          set((state) => ({
            chatMessages: [...state.chatMessages, newMessage],
          }));
        },
        
        clearChatHistory: () => {
          set({ chatMessages: [] });
        },
        
        // UI操作
        toggleSidebar: () => {
          set((state) => ({ sidebarOpen: !state.sidebarOpen }));
        },
        
        toggleChat: () => {
          set((state) => ({ chatOpen: !state.chatOpen }));
        },
        
        toggleLayerPanel: () => {
          set((state) => ({ layerPanelOpen: !state.layerPanelOpen }));
        },
        
        setSidebarOpen: (open: boolean) => {
          set({ sidebarOpen: open });
        },
        
        setChatOpen: (open: boolean) => {
          set({ chatOpen: open });
        },
        
        setLayerPanelOpen: (open: boolean) => {
          set({ layerPanelOpen: open });
        },
      }),
      {
        name: 'terra-talk-map-store',
        version: 1,
        // 永続化から除外する項目（セッション固有データ）
        partialize: (state) => ({
          layerVisibility: state.layerVisibility,
          layerOpacity: state.layerOpacity,
          circles: state.circles,
          chatMessages: state.chatMessages.slice(-50), // 最新50件のみ保持
          sidebarOpen: state.sidebarOpen,
          layerPanelOpen: state.layerPanelOpen,
        }),
      }
    ),
    {
      name: 'Terra Talk Map Store',
    }
  )
);