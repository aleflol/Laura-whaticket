import React from 'react';

const Icon = ({ name, className = "w-6 h-6", color = "currentColor", style = {}, white = false }) => {
  const whiteFilter = white ? {
    filter: 'brightness(0) saturate(100%) invert(100%) sepia(0%) saturate(0%) hue-rotate(93deg) brightness(103%) contrast(103%)'
  } : {};

  // Se color for "currentColor", usar CSS mask para herdar a cor do texto
  const maskStyle = color === "currentColor" && !white ? {
    maskImage: `url(/Icons/${name}.svg)`,
    WebkitMaskImage: `url(/Icons/${name}.svg)`,
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskPosition: 'center',
    WebkitMaskPosition: 'center',
    maskSize: 'contain',
    WebkitMaskSize: 'contain',
    backgroundColor: 'currentColor'
  } : {};

  // Se estiver usando mask, renderizar uma div ao invés de img
  if (color === "currentColor" && !white) {
    return (
      <div
        className={className}
        style={{
          ...style,
          ...maskStyle
        }}
      />
    );
  }

  // Caso contrário, usar img como antes
  return (
    <img 
      src={`/Icons/${name}.svg`} 
      alt={name}
      className={className}
      style={{
        ...style, 
        ...whiteFilter
      }}
    />
  );
};

export default Icon;