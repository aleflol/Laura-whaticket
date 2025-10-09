import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Box
} from "@material-ui/core";
import {
  Person as PersonIcon,
  Phone as PhoneIcon,
  Check as CheckIcon,
  Schedule as ScheduleIcon,
  Edit as EditIcon
} from "@material-ui/icons";
import { makeStyles } from "@material-ui/core/styles";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const useStyles = makeStyles((theme) => ({
  contactCard: {
    marginBottom: theme.spacing(1),
    cursor: "pointer",
    transition: "transform 0.2s, box-shadow 0.2s",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: theme.shadows[4]
    }
  },
  contactHeader: {
    display: "flex",
    alignItems: "center",
    marginBottom: theme.spacing(1)
  },
  contactInfo: {
    marginLeft: theme.spacing(1),
    flex: 1
  },
  contactName: {
    fontWeight: "bold",
    fontSize: "0.9rem"
  },
  contactNumber: {
    fontSize: "0.8rem",
    color: theme.palette.text.secondary
  },
  statusChip: {
    fontSize: "0.7rem",
    height: 20
  },
  messagePreview: {
    fontSize: "0.75rem",
    color: theme.palette.text.secondary,
    backgroundColor: "#f5f5f5",
    padding: theme.spacing(0.5),
    borderRadius: theme.spacing(0.5),
    marginTop: theme.spacing(0.5),
    fontStyle: "italic"
  },
  timestamps: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: theme.spacing(0.5)
  },
  timestamp: {
    fontSize: "0.7rem",
    color: theme.palette.text.secondary
  },
  cardActions: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: theme.spacing(0.5)
  }
}));

const ContactCard = ({ contact, shipping, stageData, onEdit }) => {
  const classes = useStyles();

  const getStatusInfo = () => {
    if (shipping?.deliveredAt) {
      return {
        label: "Entregue",
        color: "primary",
        icon: <CheckIcon style={{ fontSize: 14 }} />
      };
    }
    if (shipping?.confirmationRequestedAt) {
      return {
        label: "Aguard. Confirm.",
        color: "secondary",
        icon: <ScheduleIcon style={{ fontSize: 14 }} />
      };
    }
    return {
      label: "Pendente",
      color: "default",
      icon: <ScheduleIcon style={{ fontSize: 14 }} />
    };
  };

  const status = getStatusInfo();

  const formatDate = (date) => {
    if (!date) return "—";
    return format(new Date(date), "dd/MM HH:mm", { locale: ptBR });
  };

  const getMessagePreview = () => {
    if (shipping?.message) {
      return shipping.message.replace(/\u200c/g, '').substring(0, 50) + "...";
    }
    return "Sem mensagem";
  };

  return (
    <Card className={classes.contactCard} elevation={2}>
      <CardContent style={{ padding: "12px" }}>
        {/* Header com avatar e info básica */}
        <div className={classes.contactHeader}>
          <Avatar style={{ width: 32, height: 32, backgroundColor: "#1976d2" }}>
            <PersonIcon style={{ fontSize: 18 }} />
          </Avatar>
          
          <div className={classes.contactInfo}>
            <Typography className={classes.contactName}>
              {contact.name}
            </Typography>
            <Typography className={classes.contactNumber}>
              <PhoneIcon style={{ fontSize: 12, marginRight: 4 }} />
              {contact.number}
            </Typography>
          </div>

          <IconButton size="small" onClick={() => onEdit(contact)}>
            <EditIcon style={{ fontSize: 16 }} />
          </IconButton>
        </div>

        {/* Status */}
        <div className={classes.cardActions}>
          <Chip
            label={status.label}
            color={status.color}
            size="small"
            icon={status.icon}
            className={classes.statusChip}
          />
        </div>

        {/* Preview da mensagem */}
        {shipping?.message && (
          <div className={classes.messagePreview}>
            "{getMessagePreview()}"
          </div>
        )}

        {/* Timestamps */}
        <div className={classes.timestamps}>
          <Typography className={classes.timestamp}>
            Enviado: {formatDate(shipping?.deliveredAt)}
          </Typography>
          {stageData?.movedAt && (
            <Typography className={classes.timestamp}>
              Movido: {formatDate(stageData.movedAt)}
            </Typography>
          )}
        </div>

        {/* Notas da stage */}
        {stageData?.notes && (
          <Box mt={0.5}>
            <Typography variant="caption" color="textSecondary">
              📝 {stageData.notes}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default ContactCard;