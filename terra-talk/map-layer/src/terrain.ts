import mapboxgl from 'mapbox-gl';

// 3D地形表示の設定オプション
interface TerrainOptions {
  exaggeration?: number; // 地形の誇張係数（デフォルト: 1.5）
  hillshade?: boolean;   // ヒルシェード表示（デフォルト: true）
  contours?: boolean;    // 等高線表示（デフォルト: false）
}

// 3D建物表示の設定オプション
interface BuildingOptions {
  minHeight?: number;    // 最小表示高さ（デフォルト: 3m）
  color?: string;        // 建物色（デフォルト: #6b7280）
  opacity?: number;      // 透明度（デフォルト: 0.8）
}

/**
 * 3D地形レイヤーをMapboxマップに追加
 */
export function addTerrainLayer(
  map: mapboxgl.Map, 
  options: TerrainOptions = {}
): void {
  const {
    exaggeration = 1.5,
    hillshade = true,
    contours = false
  } = options;

  // DEM（標高）データソースの追加
  if (!map.getSource('mapbox-dem')) {
    map.addSource('mapbox-dem', {
      type: 'raster-dem',
      url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
      tileSize: 512,
      maxzoom: 14
    });
  }

  // 3D地形の設定
  map.setTerrain({
    source: 'mapbox-dem',
    exaggeration: exaggeration
  });

  // ヒルシェードレイヤーの追加
  if (hillshade && !map.getLayer('hillshade')) {
    map.addLayer({
      id: 'hillshade',
      type: 'hillshade',
      source: 'mapbox-dem',
      layout: { visibility: 'visible' },
      paint: {
        'hillshade-shadow-color': '#000000',
        'hillshade-highlight-color': '#ffffff',
        'hillshade-accent-color': '#5a5a5a'
      }
    });
  }

  // 等高線レイヤーの追加（オプション）
  if (contours && !map.getLayer('contours')) {
    map.addSource('contours', {
      type: 'vector',
      url: 'mapbox://mapbox.mapbox-terrain-v2'
    });

    map.addLayer({
      id: 'contours',
      type: 'line',
      source: 'contours',
      'source-layer': 'contour',
      layout: { visibility: contours ? 'visible' : 'none' },
      paint: {
        'line-color': '#877b59',
        'line-width': 1,
        'line-opacity': 0.6
      }
    });
  }
}

/**
 * 3D建物レイヤーをMapboxマップに追加
 */
export function addBuildingsLayer(
  map: mapboxgl.Map,
  options: BuildingOptions = {}
): void {
  const {
    minHeight = 3,
    color = '#6b7280',
    opacity = 0.8
  } = options;

  // 3D建物レイヤーの追加
  if (!map.getLayer('3d-buildings')) {
    map.addLayer({
      id: '3d-buildings',
      source: 'composite',
      'source-layer': 'building',
      filter: ['==', 'extrude', 'true'],
      type: 'fill-extrusion',
      minzoom: 15,
      layout: { visibility: 'visible' },
      paint: {
        'fill-extrusion-color': [
          'case',
          ['has', 'height'],
          [
            'interpolate',
            ['linear'],
            ['get', 'height'],
            0, '#e2e8f0',
            50, color,
            100, '#4a5568',
            200, '#2d3748'
          ],
          color
        ],
        'fill-extrusion-height': [
          'case',
          ['has', 'height'],
          ['get', 'height'],
          minHeight
        ],
        'fill-extrusion-base': [
          'case',
          ['has', 'min_height'],
          ['get', 'min_height'],
          0
        ],
        'fill-extrusion-opacity': opacity
      }
    });
  }
}

/**
 * 地形の誇張係数を動的に変更
 */
export function updateTerrainExaggeration(
  map: mapboxgl.Map,
  exaggeration: number
): void {
  if (map.getTerrain()) {
    map.setTerrain({
      source: 'mapbox-dem',
      exaggeration: Math.max(0, Math.min(3, exaggeration))
    });
  }
}

/**
 * 建物レイヤーの透明度を動的に変更
 */
export function updateBuildingOpacity(
  map: mapboxgl.Map,
  opacity: number
): void {
  if (map.getLayer('3d-buildings')) {
    map.setPaintProperty('3d-buildings', 'fill-extrusion-opacity', opacity);
  }
}

/**
 * レイヤーの表示/非表示を切り替え
 */
export function toggleLayerVisibility(
  map: mapboxgl.Map,
  layerId: string,
  visible: boolean
): void {
  if (map.getLayer(layerId)) {
    map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
  }
}

/**
 * 3D地形と建物の初期設定
 */
export function initialize3DTerrain(
  map: mapboxgl.Map,
  terrainOptions?: TerrainOptions,
  buildingOptions?: BuildingOptions
): void {
  // マップが読み込まれた後に実行
  if (map.isStyleLoaded()) {
    addTerrainLayer(map, terrainOptions);
    addBuildingsLayer(map, buildingOptions);
  } else {
    map.on('style.load', () => {
      addTerrainLayer(map, terrainOptions);
      addBuildingsLayer(map, buildingOptions);
    });
  }
}

/**
 * 日本の地形表示に最適化された設定でマップを初期化
 */
export function initializeJapanTerrain(map: mapboxgl.Map): void {
  initialize3DTerrain(
    map,
    {
      exaggeration: 2.0,  // 日本の起伏を強調
      hillshade: true,
      contours: false
    },
    {
      minHeight: 5,       // 日本の建物に適した最小高さ
      color: '#718096',
      opacity: 0.75
    }
  );
}

/**
 * 地形レイヤーをクリーンアップ
 */
export function removeTerrain(map: mapboxgl.Map): void {
  // 地形の無効化
  map.setTerrain(null);
  
  // レイヤーの削除
  const layersToRemove = ['hillshade', 'contours', '3d-buildings'];
  layersToRemove.forEach(layerId => {
    if (map.getLayer(layerId)) {
      map.removeLayer(layerId);
    }
  });
  
  // ソースの削除
  const sourcesToRemove = ['mapbox-dem', 'contours'];
  sourcesToRemove.forEach(sourceId => {
    if (map.getSource(sourceId)) {
      map.removeSource(sourceId);
    }
  });
}

/**
 * 地形表示の品質レベルを設定
 */
export function setTerrainQuality(
  map: mapboxgl.Map,
  quality: 'low' | 'medium' | 'high'
): void {
  const qualitySettings = {
    low: { exaggeration: 1.0, hillshade: false, contours: false },
    medium: { exaggeration: 1.5, hillshade: true, contours: false },
    high: { exaggeration: 2.0, hillshade: true, contours: true }
  };
  
  const settings = qualitySettings[quality];
  updateTerrainExaggeration(map, settings.exaggeration);
  toggleLayerVisibility(map, 'hillshade', settings.hillshade);
  toggleLayerVisibility(map, 'contours', settings.contours);
}