import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  DataType
} from "sequelize-typescript";
import Company from "./Company";

@Table
class Product extends Model<Product> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column(DataType.TEXT)
  description: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true
  })
  image: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true
  })
  storeLink: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true
  })
  priceFrom: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true
  })
  priceTo: number;

  @Column(DataType.JSON)
  variations: any;

  @Column({
    allowNull: true,
    defaultValue: 0
  })
  stock: number;

  @Column
  type: string; // 'product' ou 'service'

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true
  })
  active: boolean;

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

export default Product;