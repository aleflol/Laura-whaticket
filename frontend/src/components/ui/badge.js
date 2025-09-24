import * as React from "react"

const Badge = React.forwardRef(({ className = "", variant = "default", style = {}, children, ...props }, ref) => {
  const baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: '9999px',
    border: '1px solid transparent',
    paddingLeft: '10px',
    paddingRight: '10px',
    paddingTop: '2px',
    paddingBottom: '2px',
    fontSize: '12px',
    fontWeight: '600',
    lineHeight: '16px',
    transition: 'all 0.2s ease-in-out',
    outline: 'none',
    ...style
  };

  const variantStyles = {
    default: {
      backgroundColor: '#00142a',
      color: '#FFFFFF',
      borderColor: 'transparent'
    },
    secondary: {
      backgroundColor: '#F3F4F6',
      color: '#374151',
      borderColor: 'transparent'
    },
    destructive: {
      backgroundColor: '#DC2626',
      color: '#FFFFFF',
      borderColor: 'transparent'
    },
    outline: {
      backgroundColor: 'transparent',
      color: '#374151',
      borderColor: '#D1D5DB'
    }
  };

  const finalStyles = {
    ...baseStyles,
    ...variantStyles[variant]
  };

  return (
    <div 
      ref={ref}
      className={className} 
      style={finalStyles} 
      {...props}
    >
      {children}
    </div>
  )
});

Badge.displayName = "Badge";

export { Badge }