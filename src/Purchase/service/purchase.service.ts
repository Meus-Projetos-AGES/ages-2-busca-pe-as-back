import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma/prisma.service';
import { Purchase, Part } from '@prisma/client';
import { Part_listDto } from '../dtos/part_list.dto';
import { connect } from 'rxjs';

@Injectable()
export class PurchaseService {
  PurchaseService: any;
  constructor(private prisma: PrismaService) {}

  async purchase(
    data: Part_listDto,
    buyer_id: string,
    role_id: string,
  ): Promise<Purchase> {
    const { purchase_status_id, description, partIds } = data;

    const partList = partIds.map((part) => part.id);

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

    //connect: partList.map((id) => ({ id })),
    const purchase = await this.prisma.purchase.create({
      data: {
        purchase_status_id,
        description,
        PurchasePart: {
          create: existingParts.map((part) => ({
            seller_id: part.car.seller_id,
            buyer_id: buyer_id,
            part_id: part.id,
          })),
        },
      },
      include: {
        PurchasePart: true,
      },
    });
    return purchase;
  }
}
