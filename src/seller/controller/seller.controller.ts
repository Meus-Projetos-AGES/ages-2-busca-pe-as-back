import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  HttpCode,
  Req,
  Query,
  Delete,
} from '@nestjs/common';

import { SellerService } from '../service/seller.service';
import { Car, Part, Purchase, PurchasePart, Seller } from '@prisma/client';
import { SellerDTO } from '../dtos/seller.dto';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Auth } from '../../auth/auth.decorator';
import { Request } from 'express';

@Controller('seller')
@ApiTags('Seller')
export class SellerController {
  constructor(private sellerService: SellerService) {}

  @ApiOperation({ summary: 'Create a new seller' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            username: {
              type: 'string',
              example: 'name',
            },
            email: {
              type: 'string',
              example: 'name@gmail.com',
            },
            password: {
              type: 'string',
              example: '123',
            },
            document_number: {
              type: 'string',
              example: '333',
            },
            role: {
              type: 'object',
              properties: {
                enumerator: {
                  type: 'string',
                  example: 'seller',
                },
              },
            },
          },
        },
        seller_code: {
          type: 'string',
          example: '11111111111',
        },
        company_name: {
          type: 'string',
          example: 'ferro_velho',
        },
        trading_name: {
          type: 'string',
          example: 'ferro',
        },
        document_number: {
          type: 'string',
          example: '999',
        },
        email: {
          type: 'string',
          example: 'aaa@gmail.com',
        },
        phone_country_code: {
          type: 'string',
          example: '55',
        },
        phone_area_code: {
          type: 'string',
          example: '51',
        },
        phone_number: {
          type: 'string',
          example: '999999999',
        },
        street: {
          type: 'string',
          example: 'Rua 7',
        },
        neighborhood: {
          type: 'string',
          example: 'AAAAA',
        },
        number: {
          type: 'string',
          example: '444',
        },
        city: {
          type: 'string',
          example: 'Porto Alegre',
        },
        state: {
          type: 'string',
          example: 'RS',
        },
        complement: {
          type: 'string',
          example: '4',
        },
        postal_code: {
          type: 'string',
          example: '99999999',
        },
      },
    },
  })
  @Auth('admin')
  @Get('')
  async list_sellers(): Promise<Seller[]> {
    return this.sellerService.findAllsellers();
  }
  @Auth('admin')
  @Post()
  async createSeller(@Body() data: SellerDTO): Promise<Seller> {
    return this.sellerService.create(data);
  }

  @ApiOperation({ summary: 'List cars' })
  @HttpCode(200)
  @Get(':id/cars')
  @Auth('admin', 'seller')
  async listCars(
    @Param('id') id: number,
    @Query('status') status?: string | string[],
  ): Promise<Car[]> {
    const statuses = status
      ? Array.isArray(status)
        ? status
        : [status]
      : null;
    return this.sellerService.stock(id, statuses);
  }

  @ApiOperation({ summary: 'list parts by car' }) //consulta de estoque
  @HttpCode(200)
  @Get(':seller_id/car/:car_id/parts')
  @Auth('seller', 'admin')
  async ListParts(
    @Req() request: Request,
    @Param('seller_id') seller_id: string,
    @Param('car_id') car_id: number,
  ): Promise<Car & { parts: Part[] }> {
    return this.sellerService.parts(request.user.id, seller_id, car_id);
  }
  @ApiOperation({ summary: 'list parts by car' }) //consulta de estoque
  @HttpCode(200)
  @Get(':seller_id/purchases')
  @Auth('seller', 'admin')
  async ListPurchases(
    @Req() request: Request,
    @Param('seller_id') seller_id: string,
  ): Promise<PurchasePart[]> {
    return this.sellerService.listPurchases(request.user.id, seller_id);
  }

  @ApiOperation({ summary: 'computes total revenue' }) //consulta de estoque
  @HttpCode(200)
  @Get(':id/revenue/:ano')
  @Auth('seller', 'admin')
  async revenue(
    @Param('id') id: number,
    @Param('ano') ano: number,
    @Req() request: Request,
  ): Promise<number[]> {
    return this.sellerService.revenue(id, request.user.id, ano);
  }

  @ApiOperation({ summary: 'computes total spending' }) //consulta de estoque
  @HttpCode(200)
  @Get(':id/spending/:ano')
  @Auth('seller', 'admin')
  async spending(
    @Param('id') id: number,
    @Param('ano') ano: number,
    @Req() request: Request,
  ): Promise<number[]> {
    return this.sellerService.spending(id, request.user.id, ano);
  }

  @ApiOperation({ summary: 'deletes the specified purchase' }) //consulta de estoque
  @HttpCode(200)
  @Delete(':part_id/delete_purchase')
  @Auth('seller', 'admin')
  async delete_purchase(
    @Param('part_id') id: number,
    @Req() request: Request,
  ): Promise<PurchasePart> {
    return await this.sellerService.delete_purchase(id, request.user.id);
  }
  
  @ApiOperation({ summary: 'Get seller by ID' })
  @HttpCode(200)
  @Get(':id')
  @Auth('admin', 'seller')
  async getSellerById(@Param('id') id: number): Promise<Seller> {
    return this.sellerService.findById(id);
  }
}
