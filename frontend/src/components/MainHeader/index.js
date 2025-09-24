import React from "react";

const MainHeader = ({ children }) => {
	return (
		<div 
			className="flex items-center px-1.5 pb-1.5 mb-4 rounded-lg"
			style={{ 
				backgroundColor: "#ffffff",
				boxShadow: "0 2px 4px rgba(0, 20, 42, 0.1)"
			}}
		>
			{children}
		</div>
	);
};

export default MainHeader;
