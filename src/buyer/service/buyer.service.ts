import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma/prisma.service';
import { UserService } from 'src/user/service/user.service';
import { Buyer, Purchase } from "@prisma/client";
import { BuyerDTO } from '../dtos/buyer.dto';
import { Part_listDto } from "../dtos/part_list.dto";
import { connect } from "rxjs";

@Injectable()
export class BuyerService {
  constructor(
    private prisma: PrismaService,
    private userService: UserService,
  ) {}

  async create(data: BuyerDTO): Promise<Buyer> {
    const user = await this.userService.create({
      username: data.user.username,
      email: data.email,
      password: data.user.password,
      document_number: data.document_number,
      role_id: 2,
    });
    const buyer = await this.prisma.buyer.create({
      data: {
        user_id: user.id,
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

    return buyer;
  }

  async purchase(data: Part_listDto): Promise<Purchase> {
    const { partIds } = data;

    const purchase = await this.prisma.purchase.create({
      data:{
        purchase_status,
        purchase_status_id,
        parts: {
          connect: partIds.map((id) => ({ id })),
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
