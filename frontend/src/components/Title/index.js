import React from "react";
import Typography from "@material-ui/core/Typography";

export default function Title(props) {
	return (
		<Typography 
			variant="h5" 
			style={{ 
				color: "#00142a",
				fontWeight: "600",
				fontSize: "1.25rem"
			}}
		>
			{props.children}
		</Typography>
	);
}
