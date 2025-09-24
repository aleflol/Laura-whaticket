import React, { useState, useEffect } from "react";

import Paper from "@material-ui/core/Paper";
import Container from "@material-ui/core/Container";
import Grid from "@material-ui/core/Grid";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import InputLabel from "@material-ui/core/InputLabel";
import Select from "@material-ui/core/Select";
import TextField from "@material-ui/core/TextField";
import FormHelperText from "@material-ui/core/FormHelperText";
import Menu from "@material-ui/core/Menu";
import Button from "@material-ui/core/Button";
import Popover from "@material-ui/core/Popover";

import { makeStyles } from "@material-ui/core/styles";
import Icon from "../../components/Icon";
import { grey, blue } from "@material-ui/core/colors";
import { toast } from "react-toastify";

import Chart from "./Chart";
import ButtonWithSpinner from "../../components/ButtonWithSpinner";

import CardCounter from "../../components/Dashboard/CardCounter";
import TableAttendantsStatus from "../../components/Dashboard/TableAttendantsStatus";
import { isArray } from "lodash";

import useDashboard from "../../hooks/useDashboard";
import useCompanies from "../../hooks/useCompanies";

import { isEmpty } from "lodash";
import moment from "moment";

const useStyles = makeStyles((theme) => ({
  container: {
    paddingTop: theme.spacing(4),
    paddingBottom: theme.spacing(4),
  },
  fixedHeightPaper: {
    padding: theme.spacing(2),
    display: "flex",
    flexDirection: "column",
    height: 240,
    overflowY: "auto",
    ...theme.scrollbarStyles,
  },
  cardAvatar: {
    fontSize: "55px",
    color: grey[500],
    backgroundColor: "#ffffff",
    width: theme.spacing(7),
    height: theme.spacing(7),
  },
  cardTitle: {
    fontSize: "18px",
    color: blue[700],
  },
  cardSubtitle: {
    color: grey[600],
    fontSize: "14px",
  },
  alignRight: {
    textAlign: "right",
  },
  fullWidth: {
    width: "100%",
  },
  selectContainer: {
    width: "100%",
    textAlign: "left",
  },
}));

const Dashboard = () => {
  const classes = useStyles();
  const [counters, setCounters] = useState({});
  const [attendants, setAttendants] = useState([]);
  const [filterType, setFilterType] = useState(1);
  const [period, setPeriod] = useState(0);
  const [companyDueDate, setCompanyDueDate] = useState();
  const [dateFrom, setDateFrom] = useState(
    moment("1", "D").format("YYYY-MM-DD")
  );
  const [dateTo, setDateTo] = useState(moment().format("YYYY-MM-DD"));
  const [loading, setLoading] = useState(false);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState(null);
  const { find } = useDashboard();
  const { finding } = useCompanies();
  useEffect(() => {
    async function firstLoad() {
      await fetchData();
    }
    setTimeout(() => {
      firstLoad();
    }, 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleChangePeriod(value) {
    setPeriod(value);
  }

  async function handleChangeFilterType(value) {
    setFilterType(value);
    if (value === 1) {
      setPeriod(0);
    } else {
      setDateFrom("");
      setDateTo("");
    }
  }

  async function fetchData() {
    setLoading(true);

    let params = {};

    if (period > 0) {
      params = {
        days: period,
      };
    }

    if (!isEmpty(dateFrom) && moment(dateFrom).isValid()) {
      params = {
        ...params,
        date_from: moment(dateFrom).format("YYYY-MM-DD"),
      };
    }

    if (!isEmpty(dateTo) && moment(dateTo).isValid()) {
      params = {
        ...params,
        date_to: moment(dateTo).format("YYYY-MM-DD"),
      };
    }

    if (Object.keys(params).length === 0) {
      toast.error("Parametrize o filtro");
      setLoading(false);
      return;
    }

    const data = await find(params);



    setCounters(data.counters);
    if (isArray(data.attendants)) {
      setAttendants(data.attendants);
    } else {
      setAttendants([]);
    }

    setLoading(false);
  }

  useEffect(() => {
    async function fetchData() {
      await loadCompanies();
    }
    fetchData();
  }, [])
  //let companyDueDate = localStorage.getItem("companyDueDate");
  //const companyDueDate = localStorage.getItem("companyDueDate").toString();
  const companyId = localStorage.getItem("companyId");
  const loadCompanies = async () => {
    setLoading(true);
    try {
      const companiesList = await finding(companyId);
      setCompanyDueDate(moment(companiesList.dueDate).format("DD/MM/yyyy"));
    } catch (e) {
      // toast.error("Não foi possível carregar a lista de registros");
    }
    setLoading(false);
  };

  function formatTime(minutes) {
    return moment()
      .startOf("day")
      .add(minutes, "minutes")
      .format("HH[h] mm[m]");
  }

  function renderFilters() {
    if (filterType === 1) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <TextField
            label="Data Inicial"
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            fullWidth
            InputLabelProps={{
              shrink: true,
            }}
            style={{
              width: '100%'
            }}
          />
          <TextField
            label="Data Final"
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            fullWidth
            InputLabelProps={{
              shrink: true,
            }}
            style={{
              width: '100%'
            }}
          />
        </div>
      );
    } else {
      return (
        <div style={{ width: '100%' }}>
          <FormControl fullWidth className={classes.selectContainer}>
            <InputLabel id="period-selector-label">Período</InputLabel>
            <Select
              labelId="period-selector-label"
              id="period-selector"
              value={period}
              onChange={(e) => handleChangePeriod(e.target.value)}
              fullWidth
            >
              <MenuItem value={0}>Nenhum selecionado</MenuItem>
              <MenuItem value={3}>Últimos 3 dias</MenuItem>
              <MenuItem value={7}>Últimos 7 dias</MenuItem>
              <MenuItem value={15}>Últimos 15 dias</MenuItem>
              <MenuItem value={30}>Últimos 30 dias</MenuItem>
              <MenuItem value={60}>Últimos 60 dias</MenuItem>
              <MenuItem value={90}>Últimos 90 dias</MenuItem>
            </Select>
            <FormHelperText>Selecione o período desejado</FormHelperText>
          </FormControl>
        </div>
      );
    }
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F9F9F9' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Cards de Resumo Principal com Gráfico */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Gráfico - 2 colunas (primeiro) */}
            <div className="md:col-span-2">
              <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #DDDDDD' }}>
                {/* Header do Gráfico */}
                <div className="px-6 py-4 border-b" style={{ backgroundColor: '#F9F9F9', borderColor: '#DDDDDD' }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-base font-semibold" style={{ color: '#1E1E1E' }}>
                        Análise de Atendimentos
                      </h3>
                      <p className="text-sm mt-1" style={{ color: '#5E5E5E' }}>
                        Visão geral do desempenho ao longo do tempo
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Icon name="bar-chart-01" className="w-5 h-5" style={{ filter: 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)' }} />
                    </div>
                  </div>
                </div>
                
                {/* Conteúdo do Gráfico */}
                <div className="p-6">
                  <div 
                    className="w-full overflow-hidden"
                    style={{ 
                      height: '320px',
                      minHeight: '320px',
                      maxHeight: '320px'
                    }}
                  >
                    <div className="w-full h-full">
                      <Chart />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Data de Vencimento - 1 coluna (segundo) */}
            <div className="md:col-span-1">
              <CardCounter
                icon={<Icon name="calendar" className="w-7 h-7" style={{ filter: 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)' }} />}
                title="Data Vencimento"
                value={companyDueDate}
                loading={loading}
              />
            </div>
          </div>
        </div>

        {/* Metrics Cards Grid */}
        <div className="mb-8">
          <div className="mb-4 flex justify-between items-center">
            <h3 className="text-base font-semibold" style={{ color: '#1E1E1E' }}>
              Métricas de Atendimento
            </h3>
            
            {/* Compact Filter Button */}
            <div>
              <Button
                variant="contained"
                onClick={(e) => setFilterMenuAnchor(e.currentTarget)}
                startIcon={
                  <Icon 
                    name="filter-lines" 
                    className="w-4 h-4" 
                    style={{ 
                      filter: 'brightness(0) invert(1)'
                    }} 
                  />
                }
                style={{
                  backgroundColor: '#00142a',
                  color: '#FFFFFF',
                  textTransform: 'none',
                  padding: '10px 20px',
                  borderRadius: '100px',
                  fontSize: '14px',
                  fontWeight: '500',
                  border: 'none',
                  boxShadow: '0 2px 4px rgba(0, 20, 42, 0.1)',
                  height: '40px'
                }}
              >
                Filtros
              </Button>
              
              <Popover
                open={Boolean(filterMenuAnchor)}
                anchorEl={filterMenuAnchor}
                onClose={() => setFilterMenuAnchor(null)}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right',
                }}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                PaperProps={{
                  style: {
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                    border: '1px solid #DDDDDD',
                    marginTop: '8px'
                  }
                }}
              >
                <div style={{ padding: '24px', width: '320px' }}>
                  <h3 style={{ 
                    color: '#1E1E1E',
                    fontSize: '16px',
                    fontWeight: '600',
                    marginBottom: '16px',
                    margin: '0 0 16px 0'
                  }}>
                    Filtros
                  </h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <FormControl fullWidth className={classes.selectContainer}>
                      <InputLabel id="period-selector-label">Tipo de Filtro</InputLabel>
                      <Select
                        labelId="period-selector-label"
                        value={filterType}
                        onChange={(e) => handleChangeFilterType(e.target.value)}
                      >
                        <MenuItem value={1}>Filtro por Data</MenuItem>
                        <MenuItem value={2}>Filtro por Período</MenuItem>
                      </Select>
                      <FormHelperText>Selecione o período desejado</FormHelperText>
                    </FormControl>

                    <div>
                      {renderFilters()}
                    </div>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'flex-end', 
                    gap: '12px', 
                    marginTop: '24px' 
                  }}>
                    <Button
                      onClick={() => setFilterMenuAnchor(null)}
                      style={{
                        textTransform: 'none',
                        color: '#5E5E5E',
                        fontSize: '14px',
                        borderRadius: '100px',
                        padding: '10px 20px'
                      }}
                    >
                      Cancelar
                    </Button>
                    <ButtonWithSpinner
                      loading={loading}
                      onClick={() => {
                        fetchData();
                        setFilterMenuAnchor(null);
                      }}
                      variant="contained"
                      color="primary"
                      className="btn-primary"
                      style={{
                        borderRadius: '100px',
                        height: '40px'
                      }}
                    >
                      Aplicar
                    </ButtonWithSpinner>
                  </div>
                </div>
              </Popover>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <CardCounter
              icon={<Icon name="users-01" className="w-7 h-7" style={{ filter: 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)' }} />}
              title="Atd. Pendentes"
              value={counters.supportPending}
              loading={loading}
            />
            <CardCounter
              icon={<Icon name="users-03" className="w-7 h-7" style={{ filter: 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)' }} />}
              title="Atd. Acontecendo"
              value={counters.supportHappening}
              loading={loading}
            />
            <CardCounter
              icon={<Icon name="check-done-01" className="w-7 h-7" style={{ filter: 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)' }} />}
              title="Atd. Realizados"
              value={counters.supportFinished}
              loading={loading}
            />
            <CardCounter
              icon={<Icon name="user-plus-01" className="w-7 h-7" style={{ filter: 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)' }} />}
              title="Leads"
              value={counters.leads}
              loading={loading}
            />
            <CardCounter
              icon={<Icon name="clock" className="w-7 h-7" style={{ filter: 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)' }} />}
              title="T.M. de Atendimento"
              value={formatTime(counters.avgSupportTime)}
              loading={loading}
            />
            <CardCounter
              icon={<Icon name="clock-stopwatch" className="w-7 h-7" style={{ filter: 'invert(49%) sepia(48%) saturate(1458%) hue-rotate(22deg) brightness(91%) contrast(88%)' }} />}
              title="T.M. de Espera"
              value={formatTime(counters.avgWaitTime)}
              loading={loading}
            />
          </div>
        </div>

        {/* Attendants Status Table */}
        {attendants.length ? (
          <div className="mb-8">
            <div className="mb-4">
              <h3 className="text-lg font-semibold" style={{ color: '#1E1E1E' }}>
                Status dos Atendentes
              </h3>
            </div>
            <TableAttendantsStatus
              attendants={attendants}
              loading={loading}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Dashboard;
