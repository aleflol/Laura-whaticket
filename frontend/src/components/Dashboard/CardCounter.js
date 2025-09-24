import React from "react";
import { Skeleton } from "../ui/skeleton";

export default function CardCounter(props) {
    const { icon, title, value, loading } = props;
    
    return ( !loading ? 
        <div className="bg-white rounded-xl border shadow-sm p-6 hover:shadow-md transition-shadow duration-200" 
             style={{ borderColor: '#DDDDDD' }}>
            <div className="flex items-start space-x-4">
                {/* Avatar/Icon Container */}
                <div className="flex-shrink-0">
                    <div className="w-14 h-14 rounded-full flex items-center justify-center"
                         style={{ backgroundColor: '#E6F2FF' }}>
                        <div className="text-2xl" style={{ color: '#00142a' }}>
                            {icon}
                        </div>
                    </div>
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                    {/* Title */}
                    <h3 className="text-lg font-medium leading-tight mb-1"
                        style={{ color: '#1E1E1E' }}>
                        {title}
                    </h3>
                    
                    {/* Value */}
                    <p className="text-2xl font-bold leading-tight"
                       style={{ color: '#00142a' }}>
                        {value}
                    </p>
                </div>
            </div>
        </div>
        : <Skeleton className="h-[88px] rounded-xl" />
    );
}