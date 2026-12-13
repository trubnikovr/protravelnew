import { ApiProperty } from '@nestjs/swagger';
import { PAYMENT_METHODS, type PaymentMethod } from '@modules/payments';

export class PaymentOptionResponseDto {
  @ApiProperty({ enum: PAYMENT_METHODS })
  method!: PaymentMethod;

  @ApiProperty({ example: 'СБП' })
  title!: string;

  @ApiProperty({ enum: ['sbp', 'bank-card'], example: 'sbp' })
  imageKey!: string;
}
