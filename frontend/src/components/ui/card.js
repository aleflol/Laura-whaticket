import * as React from "react"

const Card = React.forwardRef(({ className = "", style = {}, children, ...props }, ref) => {
  const baseStyles = {
    borderRadius: '8px',
    border: '1px solid #DDDDDD',
    backgroundColor: '#FFFFFF',
    textAlign: 'left',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    ...style
  };

  return (
    <div 
      ref={ref}
      className={className} 
      style={baseStyles} 
      {...props}
    >
      {children}
    </div>
  )
});

Card.displayName = "Card";

const CardHeader = React.forwardRef(({ className = "", style = {}, children, ...props }, ref) => {
  const baseStyles = {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    padding: '24px 24px 0 24px',
    ...style
  };

  return (
    <div 
      ref={ref}
      className={className} 
      style={baseStyles} 
      {...props}
    >
      {children}
    </div>
  )
});

CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef(({ className = "", style = {}, children, ...props }, ref) => {
  const baseStyles = {
    fontSize: '18px',
    fontWeight: '600',
    lineHeight: '1.25',
    color: '#1E1E1E',
    ...style
  };

  return (
    <h3 
      ref={ref}
      className={className} 
      style={baseStyles} 
      {...props}
    >
      {children}
    </h3>
  )
});

CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef(({ className = "", style = {}, children, ...props }, ref) => {
  const baseStyles = {
    fontSize: '14px',
    color: '#5E5E5E',
    lineHeight: '1.5',
    ...style
  };

  return (
    <p 
      ref={ref}
      className={className} 
      style={baseStyles} 
      {...props}
    >
      {children}
    </p>
  )
});

CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef(({ className = "", style = {}, children, ...props }, ref) => {
  return (
    <div 
      ref={ref}
      className={className} 
      style={style} 
      {...props}
    >
      {children}
    </div>
  )
});

CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef(({ className = "", style = {}, children, ...props }, ref) => {
  const baseStyles = {
    display: 'flex',
    alignItems: 'center',
    padding: '0 24px 24px 24px',
    ...style
  };

  return (
    <div 
      ref={ref}
      className={className} 
      style={baseStyles} 
      {...props}
    >
      {children}
    </div>
  )
});

CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }