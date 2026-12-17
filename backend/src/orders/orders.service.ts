import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Customer, InventoryMovement, InventoryMovementType, Order, OrderItem, OrderStatus, PaymentStatus, Product, ProductVariant, Tenant } from '../database/entities';
import { CreateStoreOrderDto } from './dto/create-store-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
@Injectable()
export class OrdersService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource, @InjectRepository(Order) private readonly orders: Repository<Order>) {}
  async createPublic(storeSlug: string, dto: CreateStoreOrderDto) {
    return this.dataSource.transaction(async manager => {
      const tenant = await manager.getRepository(Tenant).findOne({ where: { slug: storeSlug.toLowerCase(), isActive: true } });
      if (!tenant) throw new NotFoundException('Tienda no encontrada');
      const customerRepo = manager.getRepository(Customer);
      let customer = await customerRepo.findOne({ where: { tenantId: tenant.id, phone: dto.phone } });
      if (customer) { customer.fullName = dto.fullName.trim(); customer = await customerRepo.save(customer); }
      else customer = await customerRepo.save(customerRepo.create({ tenantId: tenant.id, fullName: dto.fullName.trim(), phone: dto.phone }));
      const items: OrderItem[] = [];
      let total = 0;
      for (const requested of dto.items) {
        const product = await manager.getRepository(Product).findOne({ where: { id: requested.productId, tenantId: tenant.id, isPublished: true } });
        if (!product) throw new BadRequestException('Uno de los productos no está disponible');
        let variant: ProductVariant | null = null;
        const hasVariants = await manager.getRepository(ProductVariant).count({ where: { productId: product.id } });
        if (hasVariants > 0 && !requested.variantId) throw new BadRequestException(`Seleccioná una variante para ${product.name}`);
        if (requested.variantId) {
          variant = await manager.getRepository(ProductVariant).findOne({ where: { id: requested.variantId, productId: product.id } });
          if (!variant) throw new BadRequestException('Variante no válida');
          if (variant.stock < requested.quantity) throw new BadRequestException(`Stock insuficiente para ${product.name}`);
        }
        const unitPrice = Number(variant?.price ?? product.price);
        const lineTotal = unitPrice * requested.quantity;
        total += lineTotal;
        items.push(manager.getRepository(OrderItem).create({ productId: product.id, variantId: variant?.id ?? null, productName: product.name, variantSku: variant?.sku ?? null, size: variant?.size ?? null, color: variant?.color ?? null, quantity: requested.quantity, unitPrice: unitPrice.toFixed(2), lineTotal: lineTotal.toFixed(2) }));
      }
      const orderRepo = manager.getRepository(Order);
      const order = orderRepo.create({ tenantId: tenant.id, customerId: customer.id, status: OrderStatus.NEW, paymentStatus: PaymentStatus.UNPAID, deliveryMethod: null, customerNotes: dto.notes?.trim() ?? null, total: total.toFixed(2), items });
      return this.withContact(await orderRepo.save(order), customer);
    });
  }
  private withContact(order: Order, customer: Customer) {
    const phone = customer.phone.replace(/\D/g, '');
    return { ...order, customer, whatsappUrl: `https://wa.me/${phone}?text=${encodeURIComponent(`Hola ${customer.fullName}, te contacto por tu pedido #${order.id.slice(0, 8)}.`)}` };
  }
  async findAll(tenantId: string, status?: OrderStatus) {
    const [items, total] = await this.orders.findAndCount({ where: { tenantId, ...(status ? { status } : {}) }, relations: { customer: true, items: true }, order: { createdAt: 'DESC' }, take: 100 });
    return { items: items.map(order => this.withContact(order, order.customer)), total };
  }
  async findOne(tenantId: string, id: string) {
    const order = await this.orders.findOne({ where: { id, tenantId }, relations: { customer: true, items: true } });
    if (!order) throw new NotFoundException('Pedido no encontrado');
    return this.withContact(order, order.customer);
  }
  async updateStatus(tenantId: string, id: string, dto: UpdateOrderStatusDto) {
    return this.dataSource.transaction(async manager => {
      const repo = manager.getRepository(Order);
      const order = await repo.findOne({ where: { id, tenantId }, relations: { items: true }, lock: { mode: 'pessimistic_write' } });
      if (!order) throw new NotFoundException('Pedido no encontrado');
      if (order.status === OrderStatus.CANCELLED || order.status === OrderStatus.DELIVERED) throw new BadRequestException('El pedido ya está cerrado');
      if (dto.status === OrderStatus.CONFIRMED && order.status === OrderStatus.NEW) {
        for (const item of order.items) {
          if (!item.variantId) continue;
          const variant = await manager.getRepository(ProductVariant).findOne({ where: { id: item.variantId }, lock: { mode: 'pessimistic_write' } });
          if (!variant || variant.stock < item.quantity) throw new BadRequestException(`Stock insuficiente para ${item.productName}`);
          const previousStock = variant.stock; variant.stock -= item.quantity;
          await manager.getRepository(ProductVariant).save(variant);
          await manager.getRepository(InventoryMovement).save(manager.getRepository(InventoryMovement).create({ tenantId, variantId: variant.id, type: InventoryMovementType.ORDER_CONFIRMATION, quantity: item.quantity, previousStock, newStock: variant.stock, orderId: order.id, reason: 'Confirmación de pedido' }));
        }
      }
      if (dto.status === OrderStatus.CONFIRMED && order.status !== OrderStatus.NEW) throw new BadRequestException('Solo se puede confirmar un pedido nuevo');
      if (dto.status === OrderStatus.CANCELLED && order.status !== OrderStatus.NEW) {
        for (const item of order.items) {
          if (!item.variantId) continue;
          const variant = await manager.getRepository(ProductVariant).findOne({ where: { id: item.variantId }, lock: { mode: 'pessimistic_write' } });
          if (!variant) continue;
          const previousStock = variant.stock; variant.stock += item.quantity;
          await manager.getRepository(ProductVariant).save(variant);
          await manager.getRepository(InventoryMovement).save(manager.getRepository(InventoryMovement).create({ tenantId, variantId: variant.id, type: InventoryMovementType.IN, quantity: item.quantity, previousStock, newStock: variant.stock, orderId: order.id, reason: 'Reintegro por cancelación de pedido' }));
        }
      }
      order.status = dto.status;
      if (dto.deliveryMethod !== undefined) order.deliveryMethod = dto.deliveryMethod;
      const saved = await repo.save(order);
      const full = await repo.findOneOrFail({ where: { id: saved.id }, relations: { customer: true, items: true } });
      return this.withContact(full, full.customer);
    });
  }
  async summary(tenantId: string) {
    const rows = await this.orders.createQueryBuilder('o').select('o.status', 'status').addSelect('COUNT(*)', 'count').where('o.tenantId = :tenantId', { tenantId }).groupBy('o.status').getRawMany();
    const total = await this.orders.count({ where: { tenantId } });
    return { total, byStatus: rows.reduce((acc, row) => ({ ...acc, [row.status]: Number(row.count) }), {} as Record<string, number>) };
  }
}