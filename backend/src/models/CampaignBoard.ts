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
import Campaign from "./Campaign";
import Company from "./Company";
import CampaignStage from "./CampaignStage";

@Table({ tableName: "CampaignBoards" })
class CampaignBoard extends Model<CampaignBoard> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column(DataType.TEXT)
  description: string;

  @Column(DataType.JSON)
  settings: any; // Configurações do board (cores, regras de auto-move, etc.)

  @Column
  isActive: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => Campaign)
  @Column
  campaignId: number;

  @BelongsTo(() => Campaign)
  campaign: Campaign;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @HasMany(() => CampaignStage)
  stages: CampaignStage[];
}

export default CampaignBoard;