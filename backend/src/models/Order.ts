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
  HasMany,
  DataType,
  Default
} from "sequelize-typescript";
import Company from "./Company";
import Ticket from "./Ticket";
import Contact from "./Contact";

@Table
class Order extends Model<Order> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Default(DataType.NOW)
  @Column
  orderDate: Date;

  @Default("pending")
  @Column
  status: string; // pending, confirmed, preparing, ready, out_for_delivery, delivered, cancelled

  @Column
  paymentMethod: string;

  @Column(DataType.TEXT)
  deliveryMethod: string;

  @Default(0)
  @Column(DataType.DECIMAL(10, 2))
  totalAmount: number;

  @Column(DataType.TEXT)
  notes: string;

  @Column
  customerName: string;

  @Column
  customerPhone: string;

  @Column
  customerEmail: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @ForeignKey(() => Ticket)
  @Column
  ticketId: number;

  @BelongsTo(() => Ticket)
  ticket: Ticket;

  @ForeignKey(() => Contact)
  @Column
  contactId: number;

  @BelongsTo(() => Contact)
  contact: Contact;

  @HasMany(() => require("./OrderItem").default, {
    foreignKey: "orderId",
    as: "items",
    onDelete: "CASCADE",
    onUpdate: "CASCADE"
  })
  items: any[];
}

export default Order;