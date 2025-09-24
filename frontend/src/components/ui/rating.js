import React from 'react';
import { cn } from "../../lib/utils";

// Ícones de estrela SVG
const StarIcon = ({ filled, className }) => (
  <svg
    className={cn("w-4 h-4", className)}
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
    />
  </svg>
);

const Rating = ({ 
  value = 0, 
  max = 3, 
  readOnly = false, 
  onChange, 
  size = "sm",
  className 
}) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5", 
    lg: "w-6 h-6"
  };

  const handleClick = (rating) => {
    if (!readOnly && onChange) {
      onChange(rating);
    }
  };

  return (
    <div className={cn("flex items-center space-x-1", className)}>
      {Array.from({ length: max }, (_, index) => {
        const starValue = index + 1;
        const filled = starValue <= value;
        
        return (
          <button
            key={index}
            type="button"
            disabled={readOnly}
            onClick={() => handleClick(starValue)}
            className={cn(
              "focus:outline-none focus:ring-2 focus:ring-primary-600 focus:ring-offset-1 rounded",
              !readOnly && "hover:scale-110 transition-transform",
              readOnly && "cursor-default",
              filled ? "text-secondary-600" : "text-gray-300"
            )}
          >
            <StarIcon 
              filled={filled} 
              className={sizeClasses[size]}
            />
          </button>
        );
      })}
    </div>
  );
};

export { Rating };