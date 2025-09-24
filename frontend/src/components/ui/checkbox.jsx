import * as React from "react"
import { Check } from "lucide-react"
import { cn } from "../../lib/utils"

const Checkbox = React.forwardRef(({ className, checked, onCheckedChange, ...props }, ref) => {
  const [internalChecked, setInternalChecked] = React.useState(false)
  
  const isChecked = checked !== undefined ? checked : internalChecked
  
  const handleClick = () => {
    const newChecked = !isChecked
    setInternalChecked(newChecked)
    if (onCheckedChange) {
      onCheckedChange(newChecked)
    }
  }

  return (
    <button
      type="button"
      ref={ref}
      role="checkbox"
      aria-checked={isChecked}
      onClick={handleClick}
      className={cn(
        "peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        isChecked && "bg-primary text-primary-foreground",
        className
      )}
      style={{
        borderColor: isChecked ? '#00142a' : '#DDDDDD',
        backgroundColor: isChecked ? '#00142a' : 'transparent',
        color: isChecked ? 'white' : 'transparent'
      }}
      {...props}
    >
      {isChecked && (
        <Check className="h-3 w-3" style={{ color: 'white' }} />
      )}
    </button>
  )
})
Checkbox.displayName = "Checkbox"

export { Checkbox }