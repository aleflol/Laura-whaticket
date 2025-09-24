import React from "react";

import { makeStyles } from "@material-ui/core/styles";

const useStyles = makeStyles(theme => ({
	MainHeaderButtonsWrapper: {
		flex: "none",
		marginLeft: "auto",
		display: "flex",
		alignItems: "center",
		gap: "12px",
		"& > *": {
			margin: "4px",
		},
		"& .MuiButton-root": {
			backgroundColor: "#00142a",
			color: "#ffffff",
			borderRadius: "100px",
			fontWeight: "500",
			textTransform: "none",
			"&:hover": {
				backgroundColor: "#b48032",
			},
		},
		"& .MuiSvgIcon-root": {
			color: "#b48032",
		},
		"& .MuiTextField-root .MuiOutlinedInput-root": {
			borderRadius: "100px",
			"& fieldset": {
				borderColor: "#00142a",
			},
			"&:hover fieldset": {
				borderColor: "#b48032",
			},
			"&.Mui-focused fieldset": {
				borderColor: "#b48032",
			},
		},
	},
}));

const MainHeaderButtonsWrapper = ({ children }) => {
	const classes = useStyles();

	return <div className={classes.MainHeaderButtonsWrapper}>{children}</div>;
};

export default MainHeaderButtonsWrapper;
