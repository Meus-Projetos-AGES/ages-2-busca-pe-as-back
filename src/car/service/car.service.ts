import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma/prisma.service';
import { CarDTO } from 'src/car/dtos/car.dto';
import { PartDTO } from '../dtos/part.dto';
import { HttpException, HttpStatus } from '@nestjs/common'; // Importações NestJS, se estiver usando
import { Brand } from '@prisma/client';

@Injectable()
export class CarService {
  carService: any;
  constructor(private prisma: PrismaService) {}

  async create(seller_id: number, data: CarDTO): Promise<{ car_id: number }> {
    if (!seller_id) {
      throw new HttpException(
        { error: 'ID do seller não pode ser nulo' },
        HttpStatus.BAD_REQUEST,
      );
    }
    if (!data.model.model_id) {
      throw new HttpException(
        { error: 'ID do modelo não pode ser nulo' },
        HttpStatus.BAD_REQUEST,
      );
    }
    if (!data.release_year) {
      throw new HttpException(
        { error: 'Data de fabricação não pode ser nulo' },
        HttpStatus.BAD_REQUEST,
      );
    }
    if (!data.cost) {
      throw new HttpException(
        { error: 'Custo não pode ser nulo' },
        HttpStatus.BAD_REQUEST,
      );
    }
    if (!data.purchase_date) {
      throw new HttpException(
        { error: 'Data da compra não pode ser nulo' },
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      console.log('aqui agr');
      console.log('seller_id', seller_id);
      console.log('model_id', data.model.model_id);
      console.log('release_year', data.release_year);
      console.log('cost', data.cost);
      console.log('purchase_date', data.purchase_date);

      const car = await this.prisma.car.create({
        data: {
          seller_id: seller_id,
          model_id: data.model.model_id,
          release_year: new Date(`${data.release_year}-01-01`),
          cost: data.cost,
          purchase_date: new Date(data.purchase_date),
        },
      });

      console.log('car criado', car);

      const partsData: PartDTO[] = data.parts.map((pData: PartDTO) => ({
        car_id: car.id,
        part_status_id: 1,
        part_type_id: pData.part_type_id,
        description: pData.description,
        price: pData.price,
      }));

      console.log('partsData', partsData);

      const parts = await this.prisma.part.createMany({
        data: partsData,
      });

      console.log('partes criadas', parts);
      return { car_id: car.id };
    } catch (error) {
      throw new HttpException(
        { error: error, message: 'Erro ao criar carro' },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async findBrands(): Promise<Brand[]> {
    return await this.prisma.brand.findMany();
  }
}
