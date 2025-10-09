import React from "react";
import {
  Grid,
  Paper,
  Typography,
  Box,
  LinearProgress
} from "@material-ui/core";
import {
  TrendingUp as TrendingUpIcon,
  Send as SendIcon,
  Reply as ReplyIcon,
  ShoppingCart as ShoppingCartIcon,
  People as PeopleIcon
} from "@material-ui/icons";
import { makeStyles } from "@material-ui/core/styles";

const useStyles = makeStyles((theme) => ({
  metricsContainer: {
    marginBottom: theme.spacing(2)
  },
  metricCard: {
    padding: theme.spacing(2),
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center"
  },
  metricIcon: {
    fontSize: 40,
    marginBottom: theme.spacing(1)
  },
  metricValue: {
    fontSize: "1.8rem",
    fontWeight: "bold",
    marginBottom: theme.spacing(0.5)
  },
  metricLabel: {
    fontSize: "0.9rem",
    color: theme.palette.text.secondary
  },
  progressContainer: {
    width: "100%",
    marginTop: theme.spacing(1)
  },
  progressLabel: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: theme.spacing(0.5),
    fontSize: "0.8rem"
  }
}));

const StageMetrics = ({ metrics }) => {
  const classes = useStyles();

  const formatPercent = (value) => {
    return `${value.toFixed(1)}%`;
  };

  const getProgressColor = (value) => {
    if (value >= 70) return "primary";
    if (value >= 40) return "secondary";
    return "inherit";
  };

  return (
    <div className={classes.metricsContainer}>
      <Grid container spacing={2}>
        {/* Total de Contatos */}
        <Grid item xs={12} md={2}>
          <Paper className={classes.metricCard} elevation={2}>
            <PeopleIcon 
              className={classes.metricIcon} 
              style={{ color: "#666" }}
            />
            <Typography className={classes.metricValue}>
              {metrics.totalContacts}
            </Typography>
            <Typography className={classes.metricLabel}>
              Total Contatos
            </Typography>
          </Paper>
        </Grid>

        {/* Mensagens Enviadas */}
        <Grid item xs={12} md={2}>
          <Paper className={classes.metricCard} elevation={2}>
            <SendIcon 
              className={classes.metricIcon} 
              style={{ color: "#4caf50" }}
            />
            <Typography className={classes.metricValue}>
              {metrics.sentCount}
            </Typography>
            <Typography className={classes.metricLabel}>
              Enviadas
            </Typography>
          </Paper>
        </Grid>

        {/* Respostas */}
        <Grid item xs={12} md={2}>
          <Paper className={classes.metricCard} elevation={2}>
            <ReplyIcon 
              className={classes.metricIcon} 
              style={{ color: "#2196f3" }}
            />
            <Typography className={classes.metricValue}>
              {metrics.respondedCount}
            </Typography>
            <Typography className={classes.metricLabel}>
              Responderam
            </Typography>
          </Paper>
        </Grid>

        {/* Conversões */}
        <Grid item xs={12} md={2}>
          <Paper className={classes.metricCard} elevation={2}>
            <ShoppingCartIcon 
              className={classes.metricIcon} 
              style={{ color: "#9c27b0" }}
            />
            <Typography className={classes.metricValue}>
              {metrics.convertedCount}
            </Typography>
            <Typography className={classes.metricLabel}>
              Convertidos
            </Typography>
          </Paper>
        </Grid>

        {/* Taxa de Resposta */}
        <Grid item xs={12} md={2}>
          <Paper className={classes.metricCard} elevation={2}>
            <TrendingUpIcon 
              className={classes.metricIcon} 
              style={{ color: "#ff9800" }}
            />
            <Typography className={classes.metricValue}>
              {formatPercent(metrics.responseRate)}
            </Typography>
            <Typography className={classes.metricLabel}>
              Taxa Resposta
            </Typography>
            <div className={classes.progressContainer}>
              <LinearProgress
                variant="determinate"
                value={Math.min(metrics.responseRate, 100)}
                color={getProgressColor(metrics.responseRate)}
                style={{ height: 6, borderRadius: 3 }}
              />
            </div>
          </Paper>
        </Grid>

        {/* Taxa de Conversão */}
        <Grid item xs={12} md={2}>
          <Paper className={classes.metricCard} elevation={2}>
            <TrendingUpIcon 
              className={classes.metricIcon} 
              style={{ color: "#4caf50" }}
            />
            <Typography className={classes.metricValue}>
              {formatPercent(metrics.conversionRate)}
            </Typography>
            <Typography className={classes.metricLabel}>
              Taxa Conversão
            </Typography>
            <div className={classes.progressContainer}>
              <LinearProgress
                variant="determinate"
                value={Math.min(metrics.conversionRate, 100)}
                color={getProgressColor(metrics.conversionRate)}
                style={{ height: 6, borderRadius: 3 }}
              />
            </div>
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
};

export default StageMetrics;