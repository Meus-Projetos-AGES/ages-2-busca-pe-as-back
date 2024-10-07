import {
    Body,
        Controller,
        Get,
        Param,
        Post,
} from '@nestjs/common';
import { CarService } from '../service/car.service'; 
import { CarDTO } from '../dtos/car.dto'; 
import { BrandDTO } from '../dtos/brand.dto';
import { ApiBody, ApiOperation } from '@nestjs/swagger';
import { Brand } from '@prisma/client';

@Controller()
export class CarController {
    constructor(private carService: CarService) {}

    @ApiOperation({ summary: 'Post a new car with your parts' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                model: {
                    type: 'object',
                    properties: {
                        enumerator: {
                            type: 'string',
                            example: 'Mustang',
                        },
                        brand: {
                            type: 'string',
                            example: 'Ford'
                        }
                    },
                },
                release_year: {
                    type: 'string',
                    example: '2021',
                },
                cost: {
                    type: 'number',
                    example: '12000',
                },
                purchase_date: {
                    type: 'string',
                    example: '17/08/2024',
                },
                parts: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            part_status: {
                                type: "string",
                                enum: ["Available", "Unavailable"],
                                example: "Available"
                            },
                            part_type: {
                                type: "string",
                                enum: ["Porta", "Lanterna", "Freio"],
                                example: "Porta"
                            },
                            description: {
                                type: "string",
                                example: "Em bom estado"
                            },
                            price: {
                                type: "string",
                                example: "310"
                            }
                        },
                    },
                },
            },
        }
    })
    @Post('seller/:seller_id/cars')
    async create(@Param('seller_id') seller_id: number, @Body() data: CarDTO): Promise<{ car_id: number }> {
        return this.carService.create(Number(seller_id), data);
    }

    @ApiOperation({ summary: 'Get all brands' })
    @Get('brand')
    async findAll(): Promise<Brand[]>{
        return this.carService.findBrands();
    }

}
  