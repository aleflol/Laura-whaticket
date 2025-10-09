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
  DataType,
  Default
} from "sequelize-typescript";
import Order from "./Order";
import Product from "./Product";

@Table
class OrderItem extends Model<OrderItem> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Default(1)
  @Column
  quantity: number;

  @Column(DataType.DECIMAL(10, 2))
  unitPrice: number;

  @Column(DataType.DECIMAL(10, 2))
  totalPrice: number;

  @Column
  productName: string;

  @Column(DataType.TEXT)
  productDescription: string;

  @Column(DataType.JSON)
  variations: any;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => Order)
  @Column
  orderId: number;

  @BelongsTo(() => Order)
  order: Order;

  @ForeignKey(() => Product)
  @Column({
    allowNull: true
  })
  productId: number;

  @BelongsTo(() => Product)
  product: Product;
}

export default OrderItem;