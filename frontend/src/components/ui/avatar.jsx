import * as React from "react"

import { cn } from "../../lib/utils"

const Avatar = React.forwardRef(({ className, src, alt, fallback, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#DDDDDD]",
      className
    )}
    {...props}
  >
    {src ? (
      <img 
        src={src} 
        alt={alt || "avatar"} 
        className="aspect-square h-full w-full object-cover"
      />
    ) : (
      <div className="flex h-full w-full items-center justify-center text-[#5E5E5E] text-sm font-medium">
        {fallback || alt?.charAt(0)?.toUpperCase() || "?"}
      </div>
    )}
  </div>
))
Avatar.displayName = "Avatar"

export { Avatar }