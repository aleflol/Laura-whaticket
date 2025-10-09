import React from "react";
import { makeStyles } from "@material-ui/core/styles";

import LeadListsManager from "../../components/LeadLists";

const useStyles = makeStyles((theme) => ({
  container: {
    height: "100vh",
    overflow: "auto"
  }
}));

const LeadListsPage = () => {
  const classes = useStyles();

  return (
    <div className={classes.container}>
      <LeadListsManager />
    </div>
  );
};

export default LeadListsPage;