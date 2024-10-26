import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma/prisma.service';
import { Part, Purchase } from '@prisma/client';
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
  async update(purchase_id: number): Promise<Part[]> {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id: purchase_id },
    });
    if (!purchase) {
      throw new NotFoundException(
        'The purchase does not exist in the database',
      );
    }
    // Update the status of all parts associated with the purchase
    const updatedParts = await this.prisma.part.updateMany({
      where: {
        purchase_part: {
          some: {
            purchase_id: purchase_id,
          },
        },
      },
      data: {
        part_status_id: 1,
      },
    });

    return updatedParts;
  }
}
