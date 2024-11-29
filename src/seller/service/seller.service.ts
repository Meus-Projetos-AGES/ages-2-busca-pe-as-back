import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma/prisma.service';
import { UserService } from 'src/user/service/user.service';
import { Car, Part, PurchasePart, Seller } from '@prisma/client';
import { SellerDTO } from '../dtos/seller.dto';

@Injectable()
export class SellerService {
  constructor(
    private prisma: PrismaService,
    private userService: UserService,
  ) {}

  async create(data: SellerDTO): Promise<Seller> {
    const user = await this.userService.create({
      username: data.user.username,
      email: data.user.email,
      password: data.user.password,
      document_number: data.user.document_number,
      role_id: 2,
    });

    const seller = await this.prisma.seller.create({
      data: {
        user_id: user.id,
        seller_code: data.seller_code,
        company_name: data.company_name,
        trading_name: data.trading_name,
        document_number: data.document_number,
        email: data.email,
        phone_country_code: data.phone_country_code,
        phone_area_code: data.phone_area_code,
        phone_number: data.phone_number,
        street: data.street,
        neighborhood: data.neighborhood,
        number: data.number,
        city: data.city,
        state: data.state,
        complement: data.complement,
        postal_code: data.postal_code,
      },
    });

    return seller;
  }

  async stock(seller_id: number, statuses?: string[] | null): Promise<Car[]> {
    return this.prisma.car.findMany({
      where: {
        seller_id: parseInt(seller_id.toString()),
        ...(statuses
          ? {
              parts: {
                every: {
                  part_status: {
                    enumerator: { in: statuses },
                  },
                },
              },
            }
          : {
              parts: {
                some: {
                  part_status: {
                    enumerator: { notIn: ['sold'] },
                  },
                },
              },
            }),
      },
      include: {
        parts: true,
        model: {
          include: {
            brand: true,
          },
        },
      },
    });
  }

  async parts(
    user_id: string,
    seller_id: string,
    car_id: number,
  ): Promise<Car & { parts: Part[] }> {
    if (user_id != seller_id) {
      throw new HttpException(
        {
          status: HttpStatus.UNAUTHORIZED,
          error: 'User_id does not match Seller_id',
        },
        HttpStatus.NOT_FOUND,
      );
    }
    return this.prisma.car
      .findUnique({
        where: {
          seller_id: parseInt(seller_id.toString()),
          id: parseInt(car_id.toString()),
        },
        include: {
          parts: {
            include: {
              part_status: true,
              car: {
                include: {
                  model: {
                    include: {
                      brand: true,
                    },
                  },
                },
              },
              part_type: true,
            },
          },
          model: {
            include: {
              brand: true,
            },
          },
        },
      })
      .then((car: (Car & { parts: Part[] }) | null) => {
        if (!car) {
          throw new HttpException(
            {
              status: HttpStatus.NOT_FOUND,
              error: 'car not found',
            },
            HttpStatus.NOT_FOUND,
          );
        }
        return car;
      });
  }

  async listPurchases(
    user_id: string,
    seller_id: string,
  ): Promise<PurchasePart[]> {
    if (user_id != seller_id) {
      throw new HttpException(
        {
          status: HttpStatus.UNAUTHORIZED,
          error: 'User_id does not match Seller_id',
        },
        HttpStatus.NOT_FOUND,
      );
    }

    const purchaseParts = await this.prisma.purchasePart.findMany({
      where: {
        seller_id: parseInt(seller_id.toString()),
      },
      include: {
        part: {
          include: {
            part_status: true,
            car: {
              include: {
                model: {
                  include: {
                    brand: true,
                  },
                },
              },
            },
            part_type: true,
          },
        },
        purchase: {
          include: {
            buyer: true,
          },
        },
      },
    });
    if (!purchaseParts) {
      throw new HttpException(
        { error: 'Purchase not found' },
        HttpStatus.NOT_FOUND,
      );
    }
    return purchaseParts;
  }

  async spending(
    id: number,
    seller_id: string,
    ano: number,
  ): Promise<number[]> {
    if (id != parseInt(seller_id.toString())) {
      throw new HttpException(
        {
          status: HttpStatus.UNAUTHORIZED,
          error: 'User_id does not match Seller_id',
        },
        HttpStatus.NOT_FOUND,
      );
    }
    const year = Array(12).fill(0);
    const seller_cars = await this.prisma.car.findMany({
      where: {
        updated_at: {
          gte: new Date(ano, 1, 1),
          lte: new Date(ano, 12, 31),
        },
        seller_id: parseInt(seller_id.toString()),
      },
    });
    for (let i = 1; i < 13; i++) {
      for (const sellerCar of seller_cars) {
        if (sellerCar.updated_at.getMonth() == i) {
          year[i] += sellerCar.cost;
        }
      }
    }
    return year;
  }

  async revenue(id: number, seller_id: string, ano: number): Promise<number[]> {
    if (id != parseInt(seller_id.toString())) {
      throw new HttpException(
        {
          status: HttpStatus.UNAUTHORIZED,
          error: 'User_id does not match Seller_id',
        },
        HttpStatus.NOT_FOUND,
      );
    }
    const year = Array(12).fill(0);
    const seller_parts = await this.prisma.part.findMany({
      where: {
        updated_at: {
          gte: new Date(ano, 1, 1),
          lte: new Date(ano, 12, 31),
        },
        car: {
          seller_id: parseInt(seller_id.toString()),
        },
        part_status_id: 2,
      },
    });
    for (let i = 1; i < 13; i++) {
      for (const sellerPart of seller_parts) {
        if (sellerPart.updated_at.getMonth() == i) {
          year[i] += sellerPart.price;
        }
      }
    }
    return year;
  }

  async findAllsellers(): Promise<Seller[]> {
    return await this.prisma.seller.findMany();
  }

  async findById(id: number): Promise<Seller> {
    const seller = await this.prisma.seller.findUnique({
      where: {
        user_id: Number(id),
      },
    });

    if (!seller) {
      throw new HttpException(
        {
          status: HttpStatus.NOT_FOUND,
          error: 'Seller not found',
        },
        HttpStatus.NOT_FOUND,
      );
    }
    return seller;
  }

  async delete_purchase(
    part_id: number,
    seller_id: string,
  ): Promise<PurchasePart> {
    const target_purchase_part = await this.prisma.purchasePart.findUnique({
      where: {
        part_id: parseInt(String(part_id)),
      },
    });
    if (!target_purchase_part) {
      throw new HttpException(
        {
          status: HttpStatus.NOT_FOUND,
          error: 'Purchase not found',
        },
        HttpStatus.NOT_FOUND,
      );
    }
    if (target_purchase_part.seller_id != parseInt(seller_id)) {
      throw new HttpException(
        {
          status: HttpStatus.UNAUTHORIZED,
          error: 'User_id does not match Seller_id',
        },
        HttpStatus.NOT_FOUND,
      );
    }

    //deixar a peça disponivel denovo
    await this.prisma.part.update({
      where: {
        id: target_purchase_part.part_id,
      },
      data: {
        part_status_id: 1, //altera a peça para "disponivel
      },
    });

    //pode deixar o fantasma existir até o buyer ver que foi cancelado????????
    // talvez depois deleta todas purchase_parts as quais a respectiva parte tem status 1
    await this.prisma.purchasePart.delete({
      where: {
        part_id: target_purchase_part.part_id, //deleta
      },
    });

    await this.prisma.canceled_purchase_part.create({
      data: {
        part_id: target_purchase_part.part_id,
        purchase_id: target_purchase_part.purchase_id,
      },
    });

    return target_purchase_part;
  }
}
