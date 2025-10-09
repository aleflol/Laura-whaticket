import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  DataType,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import LeadList from "./LeadList";

@Table({ tableName: "LeadListItems" })
class LeadListItem extends Model<LeadListItem> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  number: string; // Número WhatsApp

  @Column
  email: string;

  @Column(DataType.JSON)
  customFields: any; // Campos extras coletados (empresa, cargo, etc.)

  @Column
  source: string; // Fonte específica (Google Maps, Instagram post, etc.)

  @Column
  sourceUrl: string; // URL original onde foi coletado

  @Column
  isConverted: boolean; // Se já foi convertido para ContactListItem

  @Column
  convertedAt: Date;

  @Column
  quality: number; // Score de qualidade do lead (1-10)

  // @Column
  // kanbanStatus: string; // 'new_leads', 'sent', 'no_response', 'responded', 'products', 'converted'

  // @Column(DataType.TEXT)
  // kanbanNotes: string;

  @ForeignKey(() => LeadList)
  @Column
  leadListId: number;

  @BelongsTo(() => LeadList)
  leadList: LeadList;
}

export default LeadListItem;