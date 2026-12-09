import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina campos extra que no estén en el DTO
      forbidNonWhitelisted: true, // Lanza error si envían campos no permitidos
      transform: true, // Convierte tipos automáticamente (ej. strings a números)
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
