import React from "react";
import { useParams } from "react-router-dom";
import Grid from "@material-ui/core/Grid";
import Paper from "@material-ui/core/Paper";
import { makeStyles } from "@material-ui/core/styles";

import TicketsManager from "../../components/TicketsManagerTabs/";
import Ticket from "../../components/Ticket/";
import { DrawerProvider, useDrawer } from "../../context/DrawerContext";

import { i18n } from "../../translate/i18n";

const useStyles = makeStyles(theme => ({
	chatContainer: {
		flex: 1,
		// backgroundColor: "#eee",
		padding: theme.spacing(1.25), // 10px instead of 32px
		height: `calc(100% - 48px)`,
	},

	chatPapper: {
		// backgroundColor: "red",
		display: "flex",
		height: "100%",
	},

	contactsWrapper: {
		display: "flex",
		height: "100%",
		flexDirection: "column",
		overflowY: "hidden",
	},
	messagesWrapper: {
		display: "flex",
		height: "100%",
		flexDirection: "column",
	},
	welcomeMsg: {
		backgroundColor: "#eee",
		display: "flex",
		justifyContent: "space-evenly",
		alignItems: "center",
		height: "100%",
		textAlign: "center",
	},
}));

const TicketsCustomContent = () => {
	const classes = useStyles();
	const { ticketId } = useParams();
	const { isDrawerOpen } = useDrawer();

	return (
		<div className={classes.chatContainer}>
			<div className={classes.chatPapper}>
				<Grid container spacing={0}>
					<Grid 
						item 
						xs={isDrawerOpen ? 3 : 4} 
						className={classes.contactsWrapper}
						style={{ transition: 'all 0.3s ease-in-out' }}
					>
						<TicketsManager />
					</Grid>
					<Grid 
						item 
						xs={isDrawerOpen ? 9 : 8} 
						className={classes.messagesWrapper}
						style={{ transition: 'all 0.3s ease-in-out' }}
					>
						{ticketId ? (
							<>
								<Ticket />
							</>
						) : (
							<Paper square variant="outlined" className={classes.welcomeMsg}>
								<span>{i18n.t("chat.noTicketMessage")}</span>
							</Paper>
						)}
					</Grid>
				</Grid>
			</div>
		</div>
	);
};

const TicketsCustom = () => {
	return (
		<DrawerProvider>
			<TicketsCustomContent />
		</DrawerProvider>
	);
};

export default TicketsCustom;
