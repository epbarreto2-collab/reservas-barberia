import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EstadoPedido } from '@prisma/client';
import { randomInt } from 'crypto';

export interface ItemPedido {
  nombreProducto: string;
  cantidad: number;
}

@Injectable()
export class PedidosService {
  constructor(private readonly prisma: PrismaService) {}

  // 1. CREAR PEDIDO
  async crearPedido(nombreCliente: string, productos: ItemPedido[]) {
    if (!productos || productos.length === 0) {
      throw new BadRequestException('El pedido debe contener al menos un producto.');
    }

    // Regla: Un cliente no puede tener/recibir un pedido si ya tiene otro pedido pendiente
    const pedidoPendiente = await this.prisma.pedido.findFirst({
      where: {
        nombreCliente: nombreCliente,
        estado: EstadoPedido.PENDIENTE,
      },
    });

    if (pedidoPendiente) {
      throw new BadRequestException(
        `El cliente "${nombreCliente}" ya tiene un pedido en estado PENDIENTE.`,
      );
    }

    // Transacción para validar existencia, stock y descontar de forma segura
    return this.prisma.$transaction(async (tx) => {
      for (const item of productos) {
        if (item.cantidad <= 0) {
          throw new BadRequestException(
            `La cantidad para "${item.nombreProducto}" debe ser mayor a 0.`,
          );
        }

        // Regla: El producto debe existir
        const productoDB = await tx.producto.findUnique({
          where: { nombre: item.nombreProducto },
        });

        if (!productoDB) {
          throw new NotFoundException(
            `El producto "${item.nombreProducto}" no existe.`,
          );
        }

        // Regla: No se pueden hacer pedidos si no hay suficiente stock
        if (productoDB.stock < item.cantidad) {
          throw new BadRequestException(
            `Stock insuficiente para "${productoDB.nombre}". Disponible: ${productoDB.stock}, solicitado: ${item.cantidad}.`,
          );
        }

        // Regla: Cuando un pedido se realiza, el stock del producto baja
        await tx.producto.update({
          where: { id: productoDB.id },
          data: { stock: productoDB.stock - item.cantidad },
        });
      }

      // Regla: El código de verificación debe ser generado por el sistema (randomizador)
      const codigoVerificacion = this.generarCodigoVerificacion();

      // Crear el pedido en estado PENDIENTE sin tabla intermedia (usando JSON)
      return tx.pedido.create({
        data: {
          nombreCliente,
          productos: productos as any,
          estado: EstadoPedido.PENDIENTE,
          codigoVerificacion,
        },
      });
    });
  }

  // 2. CAMBIAR A ENVIADO (Pendiente -> Enviado)
  async enviarPedido(id: number) {
    const pedido = await this.prisma.pedido.findUnique({ where: { id } });

    if (!pedido) {
      throw new NotFoundException(`El pedido con ID ${id} no existe.`);
    }

    if (pedido.estado !== EstadoPedido.PENDIENTE) {
      throw new BadRequestException(
        `Solo se pueden enviar pedidos en estado PENDIENTE. Estado actual: ${pedido.estado}.`,
      );
    }

    return this.prisma.pedido.update({
      where: { id },
      data: { estado: EstadoPedido.ENVIADO },
    });
  }

  // 3. MARCAR COMO RECIBIDO / ENTREGADO (Enviado -> Recibido + Código de verificación)
  async recibirPedido(id: number, codigoVerificacion: string) {
    const pedido = await this.prisma.pedido.findUnique({ where: { id } });

    if (!pedido) {
      throw new NotFoundException(`El pedido con ID ${id} no existe.`);
    }

    // Regla: Antes de marcar como recibido tiene que estar en estado enviado
    if (pedido.estado !== EstadoPedido.ENVIADO) {
      throw new BadRequestException(
        `El pedido debe estar en estado ENVIADO antes de marcarse como RECIBIDO. Estado actual: ${pedido.estado}.`,
      );
    }

    // Regla: Solo se puede marcar como entregado cuando se ingresa el código correcto
    if (pedido.codigoVerificacion !== codigoVerificacion) {
      throw new BadRequestException('El código de verificación es incorrecto.');
    }

    return this.prisma.pedido.update({
      where: { id },
      data: { estado: EstadoPedido.RECIBIDO },
    });
  }

  // Randomizador seguro para generar un código numérico de 6 dígitos
  private generarCodigoVerificacion(): string {
    return randomInt(100000, 999999).toString();
  }
}