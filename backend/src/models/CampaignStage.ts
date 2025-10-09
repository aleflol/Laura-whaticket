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
import CampaignBoard from "./CampaignBoard";
import ContactListItem from "./ContactListItem";

@Table({ tableName: "CampaignStages" })
class CampaignStage extends Model<CampaignStage> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string; // 'Enviado', 'Não Respondeu', 'Respondeu', 'Produtos', etc.

  @Column
  slug: string; // 'sent', 'no_response', 'responded', 'products'

  @Column(DataType.TEXT)
  description: string;

  @Column
  color: string; // Cor da coluna no Kanban

  @Column
  icon: string; // Ícone da coluna

  @Column
  order: number; // Ordem da coluna

  @Column
  isDefault: boolean; // Se é uma coluna padrão do sistema

  @Column(DataType.JSON)
  autoMoveRules: any; // Regras para mover contatos automaticamente

  @Column(DataType.JSON)
  actions: any; // Ações disponíveis para contatos nesta coluna

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => CampaignBoard)
  @Column
  campaignBoardId: number;

  @BelongsTo(() => CampaignBoard)
  campaignBoard: CampaignBoard;

  // Relacionamento many-to-many com ContactListItem via tabela pivot
  // Será criado via CampaignContactStage
}

export default CampaignStage;