import React from "react";
import { cn } from "../../lib/utils";

const TicketAdvancedLayout = ({ className, children, ...props }) => {
  return (
    <div
      className={cn(
        "h-[calc(100%-48px)] grid grid-rows-[56px_1fr]",
        className
      )}
      style={{
        backgroundColor: '#F9F9F9',
        borderColor: '#DDDDDD'
      }}
      {...props}
    >
      {children}
    </div>
  );
};

export default TicketAdvancedLayout;