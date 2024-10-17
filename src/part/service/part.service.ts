import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma/prisma.service';
import { Car, Model, Part, PartType } from '@prisma/client';
import { parseYearStringToDate } from 'src/utils/date_handlers';

@Injectable()
export class PartService {
  constructor(private prisma: PrismaService) {}

  async findAllParts(
    brand_id: number | undefined,
    model_id: number | undefined,
    year_from: string | undefined,
    year_to: string | undefined,
  ): Promise<(Part & { car: Car & { model: Model }; part_type: PartType })[]> {
    return await this.prisma.part.findMany({
      where: {
        part_status_id: 1,
        car: {
          model: {
            brand_id: brand_id ?? undefined,
            id: model_id ?? undefined,
          },
          release_year: {
            gte: year_from ? parseYearStringToDate(year_from) : undefined,
            lte: year_to ? parseYearStringToDate(year_to) : undefined,
          },
        },
      },
      include: {
        car: {
          include: {
            model: true,
          },
        },
        part_type: true,
      },
    });
  }
}
