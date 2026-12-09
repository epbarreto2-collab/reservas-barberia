import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductosService {
  constructor(private readonly prisma: PrismaService) {}

  async crear(data: { nombre: string; descripcion?: string; stock: number }) {
    const existe = await this.prisma.producto.findUnique({
      where: { nombre: data.nombre },
    });

    if (existe) {
      throw new ConflictException(`El producto "${data.nombre}" ya existe.`);
    }

    return this.prisma.producto.create({
      data: {
        nombre: data.nombre,
        descripcion: data.descripcion,
        stock: data.stock,
      },
    });
  }

  async listar() {
    return this.prisma.producto.findMany();
  }
}