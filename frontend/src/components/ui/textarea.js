import React from "react"
import { cn } from "../../lib/utils"

const Textarea = React.forwardRef(({ className, style, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "w-full px-3 py-2 text-sm border rounded-md resize-vertical focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
      style={{
        minHeight: '80px',
        borderColor: '#DDDDDD',
        borderRadius: '8px',
        backgroundColor: '#FFFFFF',
        fontFamily: 'Inter, sans-serif',
        fontSize: '14px',
        lineHeight: '1.5',
        ...style
      }}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }