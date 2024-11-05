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

    if (cars.length === 0) {
      throw new HttpException('no cars found', HttpStatus.NOT_FOUND);
    }
    return cars;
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
        include: { parts: true },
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
      include: { purchase: {} },
    });
    if (!purchaseParts) {
      throw new HttpException(
        { error: 'Purchase not found' },
        HttpStatus.NOT_FOUND,
      );
    }
    return purchaseParts;
  }
}
