import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "../../lib/utils"

const AccordionContext = React.createContext()

const Accordion = React.forwardRef(({ className, type = "single", collapsible = false, ...props }, ref) => {
  const [openItems, setOpenItems] = React.useState(new Set())
  
  const toggleItem = (value) => {
    if (type === "single") {
      setOpenItems(prev => 
        prev.has(value) && collapsible 
          ? new Set() 
          : new Set([value])
      )
    } else {
      setOpenItems(prev => {
        const newSet = new Set(prev)
        if (newSet.has(value)) {
          newSet.delete(value)
        } else {
          newSet.add(value)
        }
        return newSet
      })
    }
  }
  
  return (
    <AccordionContext.Provider value={{ openItems, toggleItem }}>
      <div ref={ref} className={cn("", className)} {...props} />
    </AccordionContext.Provider>
  )
})
Accordion.displayName = "Accordion"

const AccordionItem = React.forwardRef(({ className, value, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("border-b", className)}
    data-value={value}
    {...props}
  />
))
AccordionItem.displayName = "AccordionItem"

const AccordionTrigger = React.forwardRef(
  ({ className, children, ...props }, ref) => {
    const { openItems, toggleItem } = React.useContext(AccordionContext)
    const value = React.useContext(AccordionItemContext)
    const isOpen = openItems.has(value)
    
    return (
      <button
        ref={ref}
        className={cn(
          "flex w-full items-center justify-between py-4 px-6 text-left font-medium transition-all hover:bg-gray-50 [&[data-state=open]>svg]:rotate-180",
          className
        )}
        onClick={() => toggleItem(value)}
        data-state={isOpen ? "open" : "closed"}
        {...props}
      >
        {children}
        <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" style={{ color: '#5E5E5E' }} />
      </button>
    )
  }
)
AccordionTrigger.displayName = "AccordionTrigger"

const AccordionItemContext = React.createContext()

const AccordionItemProvider = ({ value, children }) => (
  <AccordionItemContext.Provider value={value}>
    {children}
  </AccordionItemContext.Provider>
)

const AccordionContent = React.forwardRef(
  ({ className, children, ...props }, ref) => {
    const { openItems } = React.useContext(AccordionContext)
    const value = React.useContext(AccordionItemContext)
    const isOpen = openItems.has(value)
    
    if (!isOpen) return null
    
    return (
      <div
        ref={ref}
        className={cn(
          "overflow-hidden text-sm transition-all duration-200",
          className
        )}
        data-state={isOpen ? "open" : "closed"}
        {...props}
      >
        <div className="pb-4 pt-0 px-6">{children}</div>
      </div>
    )
  }
)
AccordionContent.displayName = "AccordionContent"

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent, AccordionItemProvider }