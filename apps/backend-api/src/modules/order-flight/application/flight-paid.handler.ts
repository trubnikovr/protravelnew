import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { FlightPaidDomainEvent } from '../domain/flight-order.events';
import { IssueFlightTicketsUseCase } from './use-cases/issue-flight-tickets.use-case';

@Injectable()
export class FlightPaidHandler {
  constructor(private readonly issueTickets: IssueFlightTicketsUseCase) {}

  @OnEvent('flight_paid.v1', { suppressErrors: false })
  handle(event: FlightPaidDomainEvent): Promise<void> {
    return this.issueTickets.execute(event.payload.orderId);
  }
}
