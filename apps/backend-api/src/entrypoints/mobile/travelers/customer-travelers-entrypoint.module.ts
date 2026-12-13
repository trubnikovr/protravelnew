import { Module } from '@nestjs/common';
import { CustomerTravelersModule } from '@modules/customers/submodules/customer-travelers';
import { CustomerAuthModule } from '@modules/customer-auth';
import { CustomerTravelersController } from './customer-travelers.controller';
import {CustomerDocumentsController} from './customer-documents.controller';

@Module({
  imports: [CustomerAuthModule, CustomerTravelersModule],
  controllers: [CustomerTravelersController, CustomerDocumentsController],
})
export class CustomerTravelersEntrypointModule {}
