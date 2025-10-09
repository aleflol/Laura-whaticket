import React, { useState, useEffect } from "react";
import { User, Phone, Mail, Edit, FileText } from "lucide-react";
import Typography from "@material-ui/core/Typography";
import InputLabel from "@material-ui/core/InputLabel";
import Avatar from "@material-ui/core/Avatar";
import Button from "@material-ui/core/Button";
import Paper from "@material-ui/core/Paper";
import Link from "@material-ui/core/Link";
import { CardHeader } from "@material-ui/core";
import CreateIcon from '@material-ui/icons/Create';

import { ContactForm } from "../ContactForm";
import ContactModal from "../ContactModal";
import { ContactNotes } from "../ContactNotes";
import MarkdownWrapper from "../MarkdownWrapper";
import { i18n } from "../../translate/i18n";

const ContactInfoAccordion = ({ contact, ticket }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [openForm, setOpenForm] = useState(false);

  useEffect(() => {
    setOpenForm(false);
  }, [contact]);

  return (
    <div className="space-y-4">
      {/* Header do contato */}
      <Paper square variant="outlined" className="p-3">
        <CardHeader
          onClick={() => {}}
          style={{ cursor: "pointer", width: '100%', padding: '8px' }}
          titleTypographyProps={{ noWrap: true }}
          subheaderTypographyProps={{ noWrap: true }}
          avatar={
            <Avatar 
              src={contact.profilePicUrl} 
              alt="contact_image" 
              style={{ width: 50, height: 50 }} 
            />
          }
          title={
            <div className="flex items-center gap-2">
              <Typography 
                onClick={() => setOpenForm(true)}
                style={{ cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}
              >
                {contact.name}
              </Typography>
              <CreateIcon style={{fontSize: 14}} />
            </div>
          }
          subheader={
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                <Phone className="h-3 w-3 text-gray-500" />
                <Typography style={{fontSize: 11}}>
                  <Link href={`tel:${contact.number}`}>{contact.number}</Link>
                </Typography>
              </div>
              {contact.email && (
                <div className="flex items-center gap-1">
                  <Mail className="h-3 w-3 text-gray-500" />
                  <Typography style={{fontSize: 11}}>
                    <Link href={`mailto:${contact.email}`}>{contact.email}</Link>
                  </Typography>
                </div>
              )}
            </div>
          }
        />
        
        <div className="mt-2 space-y-2">
          <Button
            variant="outlined"
            color="primary"
            onClick={() => setModalOpen(!openForm)}
            style={{fontSize: 11, padding: '4px 8px'}}
            size="small"
          >
            {i18n.t("contactDrawer.buttons.edit")}
          </Button>
          
          {(contact.id && openForm) && (
            <ContactForm 
              initialContact={contact} 
              onCancel={() => setOpenForm(false)} 
            />
          )}
        </div>
      </Paper>

      {/* Observações do contato */}
      <Paper square variant="outlined" className="p-3">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="h-4 w-4 text-gray-600" />
          <Typography variant="subtitle2" style={{fontSize: '12px', fontWeight: 'bold'}}>
            {i18n.t("ticketOptionsMenu.appointmentsModal.title")}
          </Typography>
        </div>
        <ContactNotes ticket={ticket} />
      </Paper>

      {/* Informações extras */}
      {contact?.extraInfo && contact.extraInfo.length > 0 && (
        <Paper square variant="outlined" className="p-3">
          <div className="flex items-center gap-2 mb-3">
            <User className="h-4 w-4 text-gray-600" />
            <Typography variant="subtitle2" style={{fontSize: '12px', fontWeight: 'bold'}}>
              {i18n.t("contactDrawer.extraInfo")}
            </Typography>
          </div>
          
          <div className="space-y-2">
            {contact.extraInfo.map(info => (
              <div
                key={info.id}
                className="p-2 border rounded"
                style={{ borderColor: '#DDDDDD', borderRadius: '100px' }}
              >
                <InputLabel style={{fontSize: '11px', marginBottom: '4px'}}>
                  {info.name}
                </InputLabel>
                <Typography 
                  component="div" 
                  noWrap 
                  style={{ paddingTop: 2, fontSize: '12px' }}
                >
                  <MarkdownWrapper>{info.value}</MarkdownWrapper>
                </Typography>
              </div>
            ))}
          </div>
        </Paper>
      )}

      {/* Modal de edição */}
      <ContactModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        contactId={contact.id}
      />
    </div>
  );
};

export default ContactInfoAccordion;