import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma/prisma.service';
import { Prisma, Purchase } from '@prisma/client';
import { PurchaseDto } from '../dtos/purchase.dto';

@Injectable()
export class PurchaseService {
  PurchaseService: any;
  constructor(private prisma: PrismaService) {}

  async purchase(data: PurchaseDto, buyer_id: string): Promise<Purchase> {
    const { description, partIds } = data;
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
        buyer: {
          connect: {
            user_id: parseInt(buyer_id),
          },
        },
        description,
        buyer: {
          connect: {
            user_id: parseInt(buyer_id.toString()),
          },
        },
        purchase_parts: {
          create: existingParts.map((part) => ({
            seller: {
              connect: { user_id: part.car.seller_id },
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

  async update(purchase_id: number): Promise<Prisma.BatchPayload> {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id: parseInt(purchase_id.toString()) },
    });
    if (!purchase) {
      throw new NotFoundException(
        'The purchase does not exist in the database',
      );
    }
    const partIds = await this.prisma.purchasePart.findMany({
      where: { purchase_id: parseInt(purchase_id.toString()) },
      select: { part_id: true },
    });

    const partIdArray = partIds.map((p) => p.part_id);

    if (partIdArray.length === 0) {
      throw new NotFoundException('Not parts registered to this purchase');
    }

    const updatedParts = await this.prisma.part.updateMany({
      where: {
        id: { in: partIdArray },
      },
      data: {
        part_status_id: 2,
      },
    });

    return updatedParts;
  }
}
