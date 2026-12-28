import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  FLIGHT_BOOKING_PROVIDER,
  type FlightBookingProviderPort,
} from '../flight-booking-provider.port';
import {
  FLIGHT_ORDER_REPOSITORY,
  type FlightOrderRepository,
} from '../flight-order.repository';
import type { FlightOrder } from '../../domain/flight-order';
import { ProviderAuditService } from '@modules/audit/application/provider-audit.service';

@Injectable()
export class IssueFlightTicketsUseCase {
  private readonly logger = new Logger(IssueFlightTicketsUseCase.name);

  constructor(
    @Inject(FLIGHT_ORDER_REPOSITORY) private readonly orders: FlightOrderRepository,
    @Inject(FLIGHT_BOOKING_PROVIDER) private readonly provider: FlightBookingProviderPort,
    private readonly providerAudit: ProviderAuditService,
  ) {}

  async execute(orderId: string): Promise<void> {
    const order = await this.orders.findByOrderId(orderId);
    if (!this.canIssue(order)) return;
    order.startTicketIssuance();
    await this.orders.save(order);
    await this.performIssuance(order, orderId);
  }

  private canIssue(order: FlightOrder | null): order is FlightOrder {
    return Boolean(order && order.ticketIssueStatus !== 'issued' && order.ticketIssueStatus !== 'issuing');
  }

  private async performIssuance(order: NonNullable<Awaited<ReturnType<FlightOrderRepository['findByOrderId']>>>, orderId: string): Promise<void> {
    try {
      const result = await this.providerAudit.execute('issue', { entityType: 'flight_order', entityId: orderId, provider: order.provider }, () => this.provider.issueTickets(order.providerBookingToken!));
      order.completeTicketIssuance(result);
      await this.orders.save(order);
      if (!result.issued) {
        this.logger.error({ orderId }, 'Provider did not issue flight tickets after payment');
      }
    } catch (error) {
      order.failTicketIssuance();
      await this.orders.save(order);
      this.logger.error({ orderId }, 'Flight ticket issuance failed after payment');
      throw error;
    }
  }
}
