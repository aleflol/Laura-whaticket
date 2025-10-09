import React from "react";

const TicketsSkeleton = () => {
	return (
		<div>
			{[1, 2, 3].map((item) => (
				<div key={item} className="flex items-center p-4 border-b border-[#DDDDDD] animate-pulse">
					{/* Color indicator skeleton */}
					<div className="absolute left-0 top-0 w-1 h-full bg-gray-300 rounded-r-sm" />
					
					{/* Avatar skeleton */}
					<div className="ml-2 mr-4">
						<div className="h-10 w-10 bg-gray-300 rounded-full" />
					</div>
					
					{/* Content skeleton */}
					<div className="flex-1 min-w-0">
						<div className="flex items-center justify-between mb-1">
							<div className="h-4 bg-gray-300 rounded w-24" />
							<div className="h-3 bg-gray-300 rounded w-12" />
						</div>
						<div className="h-3 bg-gray-300 rounded w-32 mb-2" />
						<div className="flex items-center justify-between">
							<div className="h-3 bg-gray-300 rounded w-16" />
							<div className="h-6 bg-gray-300 rounded w-8" />
						</div>
					</div>
				</div>
			))}
		</div>
	);
};

export default TicketsSkeleton;
