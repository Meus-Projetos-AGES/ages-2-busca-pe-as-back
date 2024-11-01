import {
  Body,
  Controller,
  HttpCode,
  Param,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import { PurchaseService } from '../service/purchase.service';
import { ApiBody, ApiOperation } from '@nestjs/swagger';
import { Part, Prisma, Purchase } from '@prisma/client';
import { Public } from '../../auth/public.decorator';
import { PurchaseDto } from '../dtos/purchase.dto';
import { Auth } from '../../auth/auth.decorator';
import { Request } from 'express';

@Controller('purchase')
export class PurchaseController {
  constructor(private purchaseService: PurchaseService) {}
  @Post()
  @Auth('buyer')
  async purchase(
    @Body() data: PurchaseDto,
    @Req() request: Request,
  ): Promise<Purchase> {
    return this.purchaseService.purchase(data, request.user.id);
  }

  @Put(':purchase_id/update_purchase')
  @Auth('buyer')
  @HttpCode(200)
  async update_status(
    @Req() request: Request,
    @Param('purchase_id') purchase_id: number,
  ): Promise<Prisma.BatchPayload> {
    //temporario
    return this.purchaseService.update(purchase_id);
  }
}
