import { Controller, Get, Post, Body } from '@nestjs/common';
import { ProductosService } from './productos.service';

@Controller('productos')
export class ProductosController {
  constructor(private readonly productosService: ProductosService) {}

  @Post()
  crear(@Body() body: { nombre: string; descripcion?: string; stock: number }) {
    return this.productosService.crear(body);
  }

  @Get()
  listar() {
    return this.productosService.listar();
  }
}