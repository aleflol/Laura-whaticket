import React from 'react';

const Icon = ({ name, className = "w-6 h-6", color = "currentColor", style = {} }) => {
  return (
    <img 
      src={`/Icons/${name}.svg`} 
      alt={name}
      className={className}
      style={style}
    />
  );
};

export default Icon;