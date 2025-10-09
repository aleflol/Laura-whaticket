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
  BelongsTo,
  HasMany
} from "sequelize-typescript";
import Company from "./Company";
import LeadListItem from "./LeadListItem";

@Table({ tableName: "LeadLists" })
class LeadList extends Model<LeadList> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column(DataType.TEXT)
  description: string;

  @Column
  source: string; // 'n8n', 'apify', 'manual', 'google_maps', 'instagram', 'facebook', 'linkedin'

  @Column(DataType.JSON)
  sourceConfig: any; // Configurações específicas da fonte (URLs, credenciais, etc.)

  @Column
  status: string; // 'ATIVA', 'INATIVA', 'COLETANDO', 'FINALIZADA'

  @Column
  totalLeads: number;

  @Column
  convertedToContacts: number;

  @Column
  lastSyncAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @HasMany(() => LeadListItem)
  leads: LeadListItem[];
}

export default LeadList;