import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from 'src/shared/prisma/prisma.service';
import { Purchase,Part } from "@prisma/client";
import { Part_listDto } from "../dtos/part_list.dto";

@Injectable()
export class PurchaseService {
  PurchaseService: any;
  constructor(private prisma: PrismaService) {}

  async purchase(data: Part_listDto): Promise<Purchase> {
    const { purchase_status_id, description, partIds } = data;

    const partList = partIds.map((part) => part.id);

    const existingParts = await this.prisma.part.findMany({
      where: { id: { in: partList } },
    });

    if (existingParts.length !== partIds.length) {
      throw new NotFoundException(
        'Some of the provided parts do not exist in the database.',
      );
    }

    const purchase = await this.prisma.purchase.create({
      data: {
        purchase_status_id,
        description,
        parts: {
          connect: partList.map((id) => ({ id })),
        },
      },
      include: {
        parts: true,
        purchase_status: true,
      },
    });
    return purchase;
  }
}
