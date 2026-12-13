import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  GetFlightOrderForPaymentUseCase,
  FlightOrderStatus,
  RefreshFlightOrderUseCase,
  UpdateFlightOrderPaymentStatusUseCase,
} from '@modules/order-flight';
import { TourBookingStatus, TourBookingsService } from '@modules/order-tour';
import type {
  PaymentSubjectContract,
  PaymentSubjectReaderPort,
} from '@modules/payments/application/payment-subject-reader.port';
import { PaymentPayableType } from '@modules/payments/domain/payment.types';

@Injectable()
export class PaymentSubjectReaderAdapter implements PaymentSubjectReaderPort {
  constructor(
    private readonly tours: TourBookingsService,
    private readonly getFlight: GetFlightOrderForPaymentUseCase,
    private readonly refreshFlight: RefreshFlightOrderUseCase,
    private readonly flightPayment: UpdateFlightOrderPaymentStatusUseCase,
    private readonly config: ConfigService,
  ) {}

  async get(
    type: PaymentPayableType,
    id: string,
  ): Promise<PaymentSubjectContract | null> {
    if (type === PaymentPayableType.TOUR_BOOKING) {
      const booking = await this.tours.get(id);
      return {
        id,
        type,
        customerId: booking.customerId,
        title: `Оплата тура ${booking.bookingNumber}`,
        amount: booking.totalPrice.amount,
        currency: booking.totalPrice.currency,
        payable: [
          TourBookingStatus.CONFIRMED,
          TourBookingStatus.AWAITING_PAYMENT,
        ].includes(booking.status),
        expiresAt: null,
      };
    }
    let order = await this.getFlight.execute(id);
    if (!order) return null;
    const mockCheckout = this.config.get<string>('PAYMENT_PROVIDER') === 'mock' &&
      this.config.get<string>('NODE_ENV') !== 'production';
    if (!mockCheckout && [FlightOrderStatus.BOOKED, FlightOrderStatus.PAYMENT_PENDING].includes(order.status) && order.providerBookingToken) {
      order = await this.refreshFlight.execute(order.customerId.toString(), id);
    }
    return {
      id,
      type,
      customerId: order.customerId.toString(),
      title: `Оплата авиабилетов ${id}`,
      amount: order.offerSnapshot.totalAmount,
      currency: order.offerSnapshot.currency,
      payable: (mockCheckout || Boolean(order.providerBookingToken)) && [
        FlightOrderStatus.BOOKED,
        FlightOrderStatus.PAYMENT_PENDING,
      ].includes(order.status),
      expiresAt: order.bookingExpiresAt?.toISOString() ?? null,
    };
  }

  async startPayment(type: PaymentPayableType, id: string): Promise<void> {
    if (type === PaymentPayableType.TOUR_BOOKING) {
      await this.tours.changeStatus(id, TourBookingStatus.AWAITING_PAYMENT);
      return;
    }
    await this.flightPayment.startPayment(id);
  }
}
