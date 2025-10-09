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
import CampaignStage from "./CampaignStage";
import ContactListItem from "./ContactListItem";
import User from "./User";

@Table({ tableName: "CampaignContactStages" })
class CampaignContactStage extends Model<CampaignContactStage> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column(DataType.JSON)
  metadata: any; // Dados extras (tags, observações, score, etc.)

  @Column
  movedAt: Date; // Quando foi movido para esta coluna

  @Column
  previousStageId: number; // ID da coluna anterior

  @Column(DataType.TEXT)
  notes: string; // Observações sobre o contato nesta etapa

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => CampaignStage)
  @Column
  campaignStageId: number;

  @BelongsTo(() => CampaignStage)
  campaignStage: CampaignStage;

  @ForeignKey(() => ContactListItem)
  @Column
  contactListItemId: number;

  @BelongsTo(() => ContactListItem)
  contact: ContactListItem;

  @ForeignKey(() => User)
  @Column
  movedByUserId: number; // Usuário que moveu (manual) ou null (automático)

  @BelongsTo(() => User)
  movedBy: User;
}

export default CampaignContactStage;