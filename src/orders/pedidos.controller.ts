import {
  Controller,
  Post,
  Patch,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { PedidosService, ItemPedido } from './pedidos.service';

@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}

  @Post()
  crearPedido(
    @Body() body: { nombreCliente: string; productos: ItemPedido[] },
  ) {
    return this.pedidosService.crearPedido(body.nombreCliente, body.productos);
  }

  @Patch(':id/enviar')
  enviarPedido(@Param('id', ParseIntPipe) id: number) {
    return this.pedidosService.enviarPedido(id);
  }

  @Patch(':id/recibir')
  recibirPedido(
    @Param('id', ParseIntPipe) id: number,
    @Body('codigoVerificacion') codigoVerificacion: string,
  ) {
    return this.pedidosService.recibirPedido(id, codigoVerificacion);
  }
}