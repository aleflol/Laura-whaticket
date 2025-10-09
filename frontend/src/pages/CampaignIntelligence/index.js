import React, { useState, useEffect } from "react";
import {
  Paper,
  Typography,
  Box,
  Tabs,
  Tab,
  AppBar
} from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";

import CampaignBoard from "../../components/CampaignBoard";
import StageMetrics from "../../components/CampaignBoard/StageMetrics";

const useStyles = makeStyles((theme) => ({
  container: {
    padding: theme.spacing(2),
    height: "100vh"
  },
  header: {
    marginBottom: theme.spacing(2)
  },
  tabContent: {
    height: "calc(100vh - 200px)"
  }
}));

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`campaign-tabpanel-${index}`}
      aria-labelledby={`campaign-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box>
          {children}
        </Box>
      )}
    </div>
  );
}

const CampaignIntelligence = ({ match }) => {
  const classes = useStyles();
  const [currentTab, setCurrentTab] = useState(0);
  const campaignId = match?.params?.campaignId;

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  if (!campaignId) {
    return (
      <Paper className={classes.container}>
        <Typography variant="h6" align="center">
          ID da campanha não encontrado
        </Typography>
      </Paper>
    );
  }

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <Typography variant="h4" gutterBottom>
          🧠 Campanha Inteligente #{campaignId}
        </Typography>
        
        <AppBar position="static" color="transparent" elevation={0}>
          <Tabs 
            value={currentTab} 
            onChange={handleTabChange}
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab label="📊 Board Kanban" />
            <Tab label="📈 Relatórios" />
            <Tab label="🤖 IA & Automação" />
            <Tab label="⚙️ Configurações" />
          </Tabs>
        </AppBar>
      </div>

      <div className={classes.tabContent}>
        <TabPanel value={currentTab} index={0}>
          <CampaignBoard campaignId={campaignId} />
        </TabPanel>

        <TabPanel value={currentTab} index={1}>
          <Paper style={{ padding: 16, textAlign: "center", height: "100%" }}>
            <Typography variant="h6">📈 Relatórios Avançados</Typography>
            <Typography color="textSecondary">
              Relatórios detalhados, funil de conversão, análise de performance...
            </Typography>
          </Paper>
        </TabPanel>

        <TabPanel value={currentTab} index={2}>
          <Paper style={{ padding: 16, textAlign: "center", height: "100%" }}>
            <Typography variant="h6">🤖 IA & Automação</Typography>
            <Typography color="textSecondary">
              Sugestões inteligentes, auto-move, templates dinâmicos...
            </Typography>
          </Paper>
        </TabPanel>

        <TabPanel value={currentTab} index={3}>
          <Paper style={{ padding: 16, textAlign: "center", height: "100%" }}>
            <Typography variant="h6">⚙️ Configurações</Typography>
            <Typography color="textSecondary">
              Regras de automação, intervalos, integrações...
            </Typography>
          </Paper>
        </TabPanel>
      </div>
    </div>
  );
};

export default CampaignIntelligence;