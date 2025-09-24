import React from "react";

// Shadcn/UI Components
import { Card, CardHeader } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import { Avatar } from "../ui/avatar";

const TicketHeaderSkeleton = () => {
	return (
		<Card 
			className="flex border-b border-[#DDDDDD] rounded-none"
			style={{ 
				backgroundColor: '#F9F9F9',
				borderBottom: '1px solid #DDDDDD',
				flex: 'none'
			}}
		>
			<CardHeader className="flex flex-row items-center space-y-0 space-x-4 p-6">
				<Skeleton className="h-10 w-10 rounded-full" />
				<div className="space-y-2">
					<Skeleton className="h-4 w-20" />
					<Skeleton className="h-3 w-32" />
				</div>
			</CardHeader>
		</Card>
	);
};

export default TicketHeaderSkeleton;
