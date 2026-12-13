import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { PaymentPayableType, PAYMENT_METHODS, type PaymentMethod } from '@modules/payments';

export class CreatePaymentRequestDto {
  @ApiProperty({ enum: PaymentPayableType })
  @IsEnum(PaymentPayableType)
  payableType!: PaymentPayableType;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  payableId!: string;

  @ApiProperty({ enum: PAYMENT_METHODS, required: false })
  @IsOptional()
  @IsEnum(PAYMENT_METHODS)
  paymentMethod?: PaymentMethod;
}
