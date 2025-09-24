import React from "react";

// Shadcn/UI Components
import { Card } from "../ui/card";

import TicketHeaderSkeleton from "../TicketHeaderSkeleton";

const TicketHeader = ({ loading, children }) => {
	return (
		<>
			{loading ? (
				<TicketHeaderSkeleton />
			) : (
				<Card 
					className="flex border-b border-[#DDDDDD] rounded-none"
					style={{ 
						backgroundColor: '#F9F9F9',
						borderBottom: '1px solid #DDDDDD',
						flex: 'none'
					}}
				>
					{children}
				</Card>
			)}
		</>
	);
};

export default TicketHeader;
