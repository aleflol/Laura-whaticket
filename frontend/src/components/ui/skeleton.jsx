import { cn } from "../../lib/utils"

function Skeleton({
  className,
  ...props
}) {
  return (
    <div 
      className={cn("animate-pulse rounded-md", className)} 
      style={{ backgroundColor: '#DDDDDD' }}
      {...props} 
    />
  );
}

export { Skeleton }
