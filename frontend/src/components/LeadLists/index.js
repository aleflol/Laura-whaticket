import React, { useState, useEffect } from "react";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Button,
  IconButton,
  Chip,
  Box,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress
} from "@material-ui/core";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  GetApp as GetAppIcon,
  Transform as TransformIcon,
  Refresh as RefreshIcon,
  CloudDownload as CloudDownloadIcon
} from "@material-ui/icons";
import { makeStyles } from "@material-ui/core/styles";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "react-toastify";

import {
  getLeadLists,
  createLeadList,
  deleteLeadList,
  convertLeadListToContacts
} from "../../services/leadLists";

const useStyles = makeStyles((theme) => ({
  container: {
    padding: theme.spacing(2)
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing(2)
  },
  searchContainer: {
    display: "flex",
    gap: theme.spacing(2),
    marginBottom: theme.spacing(2)
  },
  table: {
    minWidth: 650
  },
  statusChip: {
    fontWeight: "bold"
  },
  loadingContainer: {
    display: "flex",
    justifyContent: "center",
    padding: theme.spacing(4)
  }
}));

const LeadListsManager = () => {
  const classes = useStyles();
  const [leadLists, setLeadLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParam, setSearchParam] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [convertDialogOpen, setConvertDialogOpen] = useState(false);
  const [selectedLeadList, setSelectedLeadList] = useState(null);
  
  // Form states
  const [newLeadList, setNewLeadList] = useState({
    name: "",
    description: "",
    source: "manual"
  });
  const [convertForm, setConvertForm] = useState({
    contactListName: "",
    qualityThreshold: 5
  });

  useEffect(() => {
    loadLeadLists();
  }, [searchParam]);

  const loadLeadLists = async () => {
    try {
      setLoading(true);
      const { data } = await getLeadLists({ searchParam });
      setLeadLists(data.leadLists);
    } catch (error) {
      console.error("Erro ao carregar listas:", error);
      toast.error("Erro ao carregar listas de leads");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLeadList = async () => {
    try {
      await createLeadList(newLeadList);
      toast.success("Lista criada com sucesso!");
      setCreateDialogOpen(false);
      setNewLeadList({ name: "", description: "", source: "manual" });
      loadLeadLists();
    } catch (error) {
      console.error("Erro ao criar lista:", error);
      toast.error("Erro ao criar lista");
    }
  };

  const handleDeleteLeadList = async (leadListId) => {
    if (!window.confirm("Tem certeza que deseja deletar esta lista?")) {
      return;
    }

    try {
      await deleteLeadList(leadListId);
      toast.success("Lista deletada com sucesso!");
      loadLeadLists();
    } catch (error) {
      console.error("Erro ao deletar lista:", error);
      toast.error("Erro ao deletar lista");
    }
  };

  const handleConvertToContacts = async () => {
    try {
      await convertLeadListToContacts(selectedLeadList.id, convertForm);
      toast.success("Lista convertida com sucesso!");
      setConvertDialogOpen(false);
      setConvertForm({ contactListName: "", qualityThreshold: 5 });
      loadLeadLists();
    } catch (error) {
      console.error("Erro ao converter lista:", error);
      toast.error("Erro ao converter lista");
    }
  };

  const openConvertDialog = (leadList) => {
    setSelectedLeadList(leadList);
    setConvertForm({
      contactListName: `Contatos - ${leadList.name}`,
      qualityThreshold: 5
    });
    setConvertDialogOpen(true);
  };

  const getStatusColor = (status) => {
    const colors = {
      ATIVA: "primary",
      INATIVA: "default",
      COLETANDO: "secondary",
      FINALIZADA: "secondary"
    };
    return colors[status] || "default";
  };

  const getSourceLabel = (source) => {
    const labels = {
      manual: "Manual",
      n8n: "n8n",
      apify: "Apify",
      google_maps: "Google Maps",
      instagram: "Instagram",
      facebook: "Facebook",
      linkedin: "LinkedIn"
    };
    return labels[source] || source;
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return format(new Date(date), "dd/MM/yyyy HH:mm", { locale: ptBR });
  };

  return (
    <div className={classes.container}>
      {/* Header */}
      <div className={classes.header}>
        <Typography variant="h4">
          🎯 Listas de Leads
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setCreateDialogOpen(true)}
        >
          Nova Lista
        </Button>
      </div>

      {/* Busca */}
      <div className={classes.searchContainer}>
        <TextField
          label="Buscar listas"
          value={searchParam}
          onChange={(e) => setSearchParam(e.target.value)}
          variant="outlined"
          size="small"
          style={{ flex: 1 }}
        />
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={loadLeadLists}
        >
          Atualizar
        </Button>
      </div>

      {/* Tabela */}
      {loading ? (
        <div className={classes.loadingContainer}>
          <CircularProgress />
        </div>
      ) : (
        <TableContainer component={Paper}>
          <Table className={classes.table}>
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell>Fonte</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Total Leads</TableCell>
                <TableCell align="center">Convertidos</TableCell>
                <TableCell>Último Sync</TableCell>
                <TableCell align="center">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leadLists.map((leadList) => (
                <TableRow key={leadList.id}>
                  <TableCell>
                    <Box>
                      <Typography variant="subtitle2">
                        {leadList.name}
                      </Typography>
                      {leadList.description && (
                        <Typography variant="caption" color="textSecondary">
                          {leadList.description}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getSourceLabel(leadList.source)}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={leadList.status}
                      color={getStatusColor(leadList.status)}
                      size="small"
                      className={classes.statusChip}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="h6">
                      {leadList.totalLeads}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography 
                      variant="h6" 
                      style={{ 
                        color: leadList.convertedToContacts > 0 ? "#4caf50" : "inherit" 
                      }}
                    >
                      {leadList.convertedToContacts}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {formatDate(leadList.lastSyncAt)}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => console.log("Editar", leadList)}
                      title="Editar"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => openConvertDialog(leadList)}
                      title="Converter para ContactList"
                      disabled={leadList.totalLeads === 0}
                    >
                      <TransformIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => console.log("Exportar", leadList)}
                      title="Exportar"
                    >
                      <GetAppIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteLeadList(leadList.id)}
                      title="Deletar"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Dialog de Criação */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)}>
        <DialogTitle>Nova Lista de Leads</DialogTitle>
        <DialogContent>
          <TextField
            label="Nome"
            fullWidth
            value={newLeadList.name}
            onChange={(e) => setNewLeadList({...newLeadList, name: e.target.value})}
            margin="normal"
          />
          <TextField
            label="Descrição"
            fullWidth
            multiline
            rows={3}
            value={newLeadList.description}
            onChange={(e) => setNewLeadList({...newLeadList, description: e.target.value})}
            margin="normal"
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Fonte</InputLabel>
            <Select
              value={newLeadList.source}
              onChange={(e) => setNewLeadList({...newLeadList, source: e.target.value})}
            >
              <MenuItem value="manual">Manual</MenuItem>
              <MenuItem value="n8n">n8n</MenuItem>
              <MenuItem value="apify">Apify</MenuItem>
              <MenuItem value="google_maps">Google Maps</MenuItem>
              <MenuItem value="instagram">Instagram</MenuItem>
              <MenuItem value="facebook">Facebook</MenuItem>
              <MenuItem value="linkedin">LinkedIn</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleCreateLeadList} color="primary" variant="contained">
            Criar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog de Conversão */}
      <Dialog open={convertDialogOpen} onClose={() => setConvertDialogOpen(false)}>
        <DialogTitle>Converter para Lista de Contatos</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" paragraph>
            Converter leads para uma ContactList que pode ser usada em campanhas.
          </Typography>
          <TextField
            label="Nome da Lista de Contatos"
            fullWidth
            value={convertForm.contactListName}
            onChange={(e) => setConvertForm({...convertForm, contactListName: e.target.value})}
            margin="normal"
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Qualidade Mínima</InputLabel>
            <Select
              value={convertForm.qualityThreshold}
              onChange={(e) => setConvertForm({...convertForm, qualityThreshold: e.target.value})}
            >
              <MenuItem value={1}>1 - Qualquer lead</MenuItem>
              <MenuItem value={3}>3 - Qualidade básica</MenuItem>
              <MenuItem value={5}>5 - Qualidade média</MenuItem>
              <MenuItem value={7}>7 - Boa qualidade</MenuItem>
              <MenuItem value={9}>9 - Excelente qualidade</MenuItem>
            </Select>
          </FormControl>
          {selectedLeadList && (
            <Typography variant="caption" color="textSecondary">
              Total de leads: {selectedLeadList.totalLeads}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConvertDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleConvertToContacts} color="primary" variant="contained">
            <TransformIcon style={{ marginRight: 8 }} />
            Converter
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default LeadListsManager;