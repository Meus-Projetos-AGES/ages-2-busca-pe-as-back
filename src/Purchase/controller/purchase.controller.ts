import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import { PurchaseService } from '../service/purchase.service';
import { ApiBody, ApiOperation } from '@nestjs/swagger';
import { Purchase } from '@prisma/client';
import { Public } from '../../auth/public.decorator';
import { PurchaseDto } from '../dtos/purchase.dto';
import { Auth } from '../../auth/auth.decorator';
import { Request } from 'express';

@Controller('purchase')
export class PurchaseController {
  constructor(private purchaseService: PurchaseService) {}
  @Post()
  @HttpCode(200)
  @Auth('buyer')
  async purchase(
    @Body() data: PurchaseDto,
    @Req() request: Request,
  ): Promise<Purchase> {
    return this.purchaseService.purchase(
      data,
      request.user.id,
      //request.user.role,
    );
  }
}
