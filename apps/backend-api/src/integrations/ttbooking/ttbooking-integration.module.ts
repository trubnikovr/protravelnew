import { Module } from '@nestjs/common';
import { TtbookingExchangeJournal } from './ttbooking-exchange-journal.service';
import { TtbookingExchangeReader } from './ttbooking-exchange-reader.service';

@Module({ providers: [TtbookingExchangeJournal, TtbookingExchangeReader], exports: [TtbookingExchangeJournal, TtbookingExchangeReader] })
export class TtbookingIntegrationModule {}
