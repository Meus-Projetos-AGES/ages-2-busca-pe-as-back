import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { PurchaseService } from '../service/purchase.service';
import { ApiBody, ApiOperation } from '@nestjs/swagger';
import { Purchase } from '@prisma/client';
import { Public } from "../../auth/public.decorator";
import { Part_listDto } from '../dtos/part_list.dto';
import { Auth } from "../../auth/auth.decorator";

@Controller('purchase')
export class PurchaseController {
  constructor(private purchaseService: PurchaseService) {}
  @Post('Purchase')
  @Auth('buyer') //TEMPORARIO
  async purchase(@Body() data: Part_listDto): Promise<Purchase> {
    return this.purchaseService.purchase(data);
  }
}
