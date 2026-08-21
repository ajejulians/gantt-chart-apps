import React from 'react';
import type { Marker } from '../types/task';

export const MarkerBadge: React.FC<{ marker: Marker }> = ({ marker }) => {
  const getIcon = () => {
    switch (marker.type) {
      case 'milestone': return '♦';
      case 'sprint-boundary': return '🚩';
      case 'note': return '●';
      default: return '●';
    }
  };

  const getColorClass = () => {
    switch (marker.type) {
      case 'milestone': return 'bg-amber-500 text-white';
      case 'sprint-boundary': return 'bg-purple-500 text-white';
      case 'note': return 'bg-gray-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div 
      className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-xs cursor-pointer shadow-sm ${getColorClass()}`}
      title={marker.label}
    >
      {getIcon()}
    </div>
  );
};
