import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SharedModule } from './shared/shared.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { SellerModule } from './seller/seller.module';
import { BuyerModule } from './buyer/buyer.module';
import { APP_GUARD } from '@nestjs/core';
import { CarModule } from './car/car.module';
import { AuthGuard } from './auth/auth.guard';

@Module({
  imports: [
    UserModule,
    SharedModule,
    AuthModule,
    UserModule,
    SellerModule,
    BuyerModule,
    CarModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AppModule {}
