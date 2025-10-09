import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress
} from "@material-ui/core";
import {
  Send as SendIcon,
  Schedule as ScheduleIcon,
  Computer as PsychologyIcon
} from "@material-ui/icons";
import { Alert } from "@material-ui/lab";
import { makeStyles } from "@material-ui/core/styles";
import { toast } from "react-toastify";

import { bulkSendToStage } from "../../services/campaignBoards";

const useStyles = makeStyles((theme) => ({
  dialogContent: {
    minWidth: 500,
    paddingTop: theme.spacing(2)
  },
  stageInfo: {
    padding: theme.spacing(2),
    backgroundColor: "#f5f5f5",
    borderRadius: theme.spacing(1),
    marginBottom: theme.spacing(2)
  },
  messageInput: {
    marginBottom: theme.spacing(2)
  },
  optionsContainer: {
    display: "flex",
    gap: theme.spacing(2),
    marginBottom: theme.spacing(2)
  },
  aiSuggestion: {
    padding: theme.spacing(1),
    backgroundColor: "#e3f2fd",
    borderRadius: theme.spacing(1),
    marginBottom: theme.spacing(1),
    cursor: "pointer",
    "&:hover": {
      backgroundColor: "#bbdefb"
    }
  },
  previewBox: {
    padding: theme.spacing(2),
    backgroundColor: "#f9f9f9",
    borderRadius: theme.spacing(1),
    marginTop: theme.spacing(2)
  }
}));

const BulkSendDialog = ({ open, onClose, stage, campaignId, onSent }) => {
  const classes = useStyles();
  const [message, setMessage] = useState("");
  const [delay, setDelay] = useState(0);
  const [loading, setLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [showAiSuggestions, setShowAiSuggestions] = useState(false);

  const handleClose = () => {
    setMessage("");
    setDelay(0);
    setAiSuggestions([]);
    setShowAiSuggestions(false);
    onClose();
  };

  const handleSend = async () => {
    if (!message.trim()) {
      toast.error("Digite uma mensagem para enviar");
      return;
    }

    try {
      setLoading(true);
      const { data } = await bulkSendToStage(campaignId, {
        stageId: stage.id,
        message: message.trim(),
        delay: delay * 1000 // Converter para milissegundos
      });

      toast.success(
        `Envio iniciado! ${data.sentCount} mensagens na fila. ${
          data.errorCount > 0 ? `${data.errorCount} erros.` : ""
        }`
      );

      onSent();
      handleClose();
    } catch (error) {
      console.error("Erro ao enviar:", error);
      toast.error("Erro ao iniciar envio em massa");
    } finally {
      setLoading(false);
    }
  };

  // Mover a função useAiSuggestion para fora do componente e criar um callback
  const handleUseAiSuggestion = (suggestion) => {
    setMessage(suggestion);
    setShowAiSuggestions(false);
  };

  const generateAiSuggestions = () => {
    // Simulação de IA - na implementação real, chamar serviço de IA
    const suggestions = {
      no_response: [
        "Olá {nome}! Não consegui sua resposta. Ainda tem interesse em nossos produtos?",
        "Oi {nome}! Talvez não tenha visto nossa mensagem anterior. Posso ajudar com algo?",
        "Olá {nome}! Nossos produtos podem ser exatamente o que você procura. Que tal conversar?"
      ],
      responded: [
        "Que bom que respondeu, {nome}! Vou te enviar nosso catálogo completo.",
        "Perfeito, {nome}! Que tipo de produto mais te interessa?",
        "Ótimo, {nome}! Posso te fazer uma proposta personalizada?"
      ],
      products: [
        "Olá {nome}! Preparei uma proposta especial para você. Quando podemos conversar?",
        "Oi {nome}! Temos condições especiais este mês. Interesse em saber mais?",
        "Olá {nome}! Que tal agendar uma conversa para fechar negócio?"
      ]
    };

    setAiSuggestions(suggestions[stage?.slug] || []);
    setShowAiSuggestions(true);
  };

  if (!stage) return null;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        Enviar Mensagem para Todos - {stage.name}
      </DialogTitle>
      
      <DialogContent className={classes.dialogContent}>
        {/* Informações da Stage */}
        <div className={classes.stageInfo}>
          <Typography variant="h6" gutterBottom>
            {stage.name}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {stage.description}
          </Typography>
          <Box mt={1}>
            <Chip 
              label={`${stage.contactCount || 0} contatos`} 
              size="small" 
              color="primary"
            />
          </Box>
        </div>

        {/* Campo de Mensagem */}
        <TextField
          label="Mensagem"
          placeholder="Digite sua mensagem aqui... Use {nome}, {numero}, {email} para personalizar"
          multiline
          rows={4}
          fullWidth
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={classes.messageInput}
          variant="outlined"
        />

        {/* Botão de IA */}
        <Box mb={2}>
          <Button
            startIcon={<PsychologyIcon />}
            onClick={generateAiSuggestions}
            variant="outlined"
            size="small"
          >
            Sugerir com IA
          </Button>
        </Box>

        {/* Sugestões da IA */}
        {showAiSuggestions && (
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              💡 Sugestões da IA:
            </Typography>
            {aiSuggestions.map((suggestion, index) => (
              <div
                key={index}
                className={classes.aiSuggestion}
                onClick={() => handleUseAiSuggestion(suggestion)}
              >
                <Typography variant="body2">
                  {suggestion}
                </Typography>
              </div>
            ))}
          </Box>
        )}

        {/* Opções de Envio */}
        <div className={classes.optionsContainer}>
          <FormControl style={{ minWidth: 120 }}>
            <InputLabel>Delay (segundos)</InputLabel>
            <Select
              value={delay}
              onChange={(e) => setDelay(e.target.value)}
            >
              <MenuItem value={0}>Imediato</MenuItem>
              <MenuItem value={5}>5 segundos</MenuItem>
              <MenuItem value={10}>10 segundos</MenuItem>
              <MenuItem value={30}>30 segundos</MenuItem>
              <MenuItem value={60}>1 minuto</MenuItem>
              <MenuItem value={300}>5 minutos</MenuItem>
            </Select>
          </FormControl>
        </div>

        {/* Preview da Mensagem */}
        {message && (
          <div className={classes.previewBox}>
            <Typography variant="subtitle2" gutterBottom>
              📱 Preview da mensagem:
            </Typography>
            <Typography variant="body2" style={{ fontStyle: "italic" }}>
              {message.replace(/{nome}/g, "João Silva")
                     .replace(/{numero}/g, "(11) 99999-9999")
                     .replace(/{email}/g, "joao@email.com")}
            </Typography>
          </div>
        )}

        {/* Aviso */}
        <Alert severity="info" style={{ marginTop: 16 }}>
          Esta ação enviará a mensagem para TODOS os contatos desta coluna. 
          O envio respeitará os intervalos configurados na campanha.
        </Alert>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          onClick={handleSend}
          color="primary"
          variant="contained"
          startIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
          disabled={loading || !message.trim()}
        >
          {loading ? "Enviando..." : "Enviar para Todos"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BulkSendDialog;