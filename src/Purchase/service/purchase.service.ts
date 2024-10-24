import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma/prisma.service';
import { Purchase } from '@prisma/client';
import { PurchaseDto } from '../dtos/purchase.dto';

@Injectable()
export class PurchaseService {
  PurchaseService: any;
  constructor(private prisma: PrismaService) {}

  async purchase(
    data: PurchaseDto,
    buyer_id: string,
    //role_id: string,
  ): Promise<Purchase> {
    const { description, partIds } = data;
    console.log("buyer: " + buyer_id);
    const partList = partIds.map((part) => part.id);
    const buyerExists = await this.prisma.buyer.findUnique({
      where: { user_id: parseInt(buyer_id) },
    });

    if (!buyerExists) {
      throw new NotFoundException('The specified buyer does not exist.');
    }
    const existingParts = await this.prisma.part.findMany({
      where: { id: { in: partList } },
      select: {
        id: true,
        car: {
          select: {
            seller_id: true,
          },
        },
      },
    });

    if (existingParts.length !== partIds.length) {
      throw new NotFoundException(
        'Some of the provided parts do not exist in the database.',
      );
    }

    const purchase = await this.prisma.purchase.create({
      data: {
        //purchase_status_id,
        description,
        purchase_parts: {
          create: existingParts.map((part) => ({
            seller: {
              connect: { user_id: part.car.seller_id },
            },
            buyer: {
              connect: {
                user_id: parseInt(buyer_id),
              },
            },
            part: {
              connect: { id: part.id },
            },
          })),
        },
      },
      include: {
        purchase_parts: true,
      },
    });
    return purchase;
  }
}
