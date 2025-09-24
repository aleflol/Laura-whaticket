import * as React from "react"
import { cn } from "../../lib/utils"

// Simple DropdownMenu implementation without Radix UI for compatibility
const DropdownMenuContext = React.createContext()

const DropdownMenu = ({ open, onOpenChange, children }) => {
  const [internalOpen, setInternalOpen] = React.useState(false)
  
  const isOpen = open !== undefined ? open : internalOpen
  
  const handleOpenChange = (newOpen) => {
    setInternalOpen(newOpen)
    if (onOpenChange) {
      onOpenChange(newOpen)
    }
  }

  return (
    <DropdownMenuContext.Provider value={{ isOpen, onOpenChange: handleOpenChange }}>
      <div className="relative">
        {children}
      </div>
    </DropdownMenuContext.Provider>
  )
}

const DropdownMenuTrigger = React.forwardRef(({ className, children, asChild, ...props }, ref) => {
  const context = React.useContext(DropdownMenuContext)
  
  const handleClick = (e) => {
    e.preventDefault()
    if (context && context.onOpenChange) {
      context.onOpenChange(!context.isOpen)
    }
    if (props.onClick) {
      props.onClick(e)
    }
  }

  return (
    <button
      ref={ref}
      className={cn("outline-none", className)}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  )
})
DropdownMenuTrigger.displayName = "DropdownMenuTrigger"

const DropdownMenuContent = React.forwardRef(({ 
  className, 
  align = "end", 
  side = "bottom", 
  sideOffset = 4,
  children, 
  ...props 
}, ref) => {
  const context = React.useContext(DropdownMenuContext)
  
  if (!context || !context.isOpen) {
    return null
  }

  const alignClass = align === "start" ? "left-0" : align === "center" ? "left-1/2 transform -translate-x-1/2" : "right-0"
  const sideClass = side === "top" ? "bottom-full mb-1" : "top-full mt-1"

  return (
    <div
      ref={ref}
      className={cn(
        "absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        sideClass,
        alignClass,
        className
      )}
      style={{ 
        marginTop: sideOffset,
        backgroundColor: 'white',
        borderColor: '#DDDDDD',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
      }}
      {...props}
    >
      {children}
    </div>
  )
})
DropdownMenuContent.displayName = "DropdownMenuContent"

const DropdownMenuItem = React.forwardRef(({ className, children, ...props }, ref) => {
  const context = React.useContext(DropdownMenuContext)
  
  const handleClick = (e) => {
    if (props.onClick) {
      props.onClick(e)
    }
    // Close menu after item click
    if (context && context.onOpenChange) {
      context.onOpenChange(false)
    }
  }

  return (
    <button
      ref={ref}
      className={cn(
        "relative flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors",
        "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      style={{
        backgroundColor: 'transparent',
        '&:hover': {
          backgroundColor: '#F9F9F9'
        }
      }}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  )
})
DropdownMenuItem.displayName = "DropdownMenuItem"

const DropdownMenuSeparator = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("-mx-1 my-1 h-px bg-muted", className)}
    style={{ backgroundColor: '#DDDDDD' }}
    {...props}
  />
))
DropdownMenuSeparator.displayName = "DropdownMenuSeparator"

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
}