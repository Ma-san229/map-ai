'use client';

import React from 'react';
import { useMapStore } from '../stores/mapStore';

interface LayerToggleProps {
  layerId: string;
  label: string;
  description?: string;
}

const LayerToggle: React.FC<LayerToggleProps> = ({ layerId, label, description }) => {
  const { layerVisibility, layerOpacity, toggleLayer, setLayerOpacity } = useMapStore();
  
  const isVisible = layerVisibility[layerId] || false;
  const opacity = layerOpacity[layerId] || 1;

  const handleToggle = () => {
    toggleLayer(layerId);
  };

  const handleOpacityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newOpacity = parseFloat(event.target.value);
    setLayerOpacity(layerId, newOpacity);
  };

  return (
    <div className="flex flex-col space-y-2 p-3 border border-gray-200 rounded-lg bg-white shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-900">{label}</label>
          {description && (
            <span className="text-xs text-gray-500">{description}</span>
          )}
        </div>
        <button
          onClick={handleToggle}
          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
            isVisible ? 'bg-blue-600' : 'bg-gray-200'
          }`}
          role="switch"
          aria-checked={isVisible}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              isVisible ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
      
      {isVisible && (
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-500">透明度:</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={opacity}
            onChange={handleOpacityChange}
            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          />
          <span className="text-xs text-gray-500 w-8">{Math.round(opacity * 100)}%</span>
        </div>
      )}
    </div>
  );
};

export default LayerToggle;