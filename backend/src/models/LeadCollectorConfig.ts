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
import Company from "./Company";

@Table({ tableName: "LeadCollectorConfigs" })
class LeadCollectorConfig extends Model<LeadCollectorConfig> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  source: string; // 'n8n', 'apify', 'google_maps', 'instagram', 'facebook', 'linkedin'

  @Column(DataType.JSON)
  config: any; // Configurações específicas da fonte

  @Column
  isActive: boolean;

  @Column
  webhookUrl: string; // URL do webhook para receber dados

  @Column
  apiKey: string; // Chave de API se necessário

  @Column(DataType.JSON)
  fieldMapping: any; // Mapeamento de campos (nome, telefone, email, etc.)

  @Column(DataType.JSON)
  filters: any; // Filtros para coleta (localização, palavras-chave, etc.)

  @Column
  lastSyncAt: Date;

  @Column
  totalCollected: number;

  @Column
  errorCount: number;

  @Column(DataType.TEXT)
  lastError: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;
}

export default LeadCollectorConfig;