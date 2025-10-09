import React from "react";

const Switch = React.forwardRef(({ className = "", checked, onCheckedChange, disabled, ...props }, ref) => {
  const handleClick = () => {
    if (!disabled && onCheckedChange) {
      onCheckedChange(!checked);
    }
  };

  return (
    <button
      type="button"
      className={`inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${disabled ? 'cursor-not-allowed opacity-50' : ''} ${className}`}
      onClick={handleClick}
      disabled={disabled}
      ref={ref}
      style={{
        backgroundColor: checked ? '#00142a' : '#E5E7EB',
        borderRadius: '12px',
        transition: 'background-color 0.2s ease-in-out'
      }}
      {...props}
    >
      <span
        className="pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform"
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '50%',
          transition: 'transform 0.2s ease-in-out',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          transform: checked ? 'translateX(20px)' : 'translateX(0px)'
        }}
      />
    </button>
  );
});
Switch.displayName = "Switch";

export { Switch };