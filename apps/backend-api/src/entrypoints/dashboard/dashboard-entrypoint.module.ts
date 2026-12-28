import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AdminModule } from '@modules/admin';
import { AdminAuthController } from './auth/admin-auth.controller';
import { AdminJwtAuthGuard } from './auth/admin-jwt-auth.guard';
import { AdminJwtStrategy } from './auth/admin-jwt.strategy';
import { AdminAuthService } from './auth/admin-auth.service';
import { AdminProfileController } from './profile/admin-profile.controller';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { ToursModule } from '@modules/tours';
import { AdminToursController } from './tours/admin-tours.controller';
import { CustomerTravelersModule } from '@modules/customers/submodules/customer-travelers';
import { AdminCustomerTravelersController } from './customers/admin-customer-travelers.controller';
import { CustomersModule } from '@modules/customers';
import { AdminCustomersController } from './customers/admin-customers.controller';
import { FilesModule } from '@core/submodules/files';
import { AdminFilesController } from './files/admin-files.controller';
import { OrderTourModule } from '@modules/order-tour';
import { AdminTourBookingsController } from './tour-bookings/admin-tour-bookings.controller';
import { ContentModule } from '@modules/content';
import { AdminSystemMessagesController } from './system-messages/admin-system-messages.controller';
import { AdminNewsController } from './news/admin-news.controller';
import { ReferenceModule } from '@core/submodules/reference';
import { AdminFeaturedFlightLocationsController } from './reference/admin-featured-flight-locations.controller';
import { AdminTravelFactsController } from './travel-facts/admin-travel-facts.controller';
import { AppSettingsModule } from '@modules/app-settings';
import { AdminSettingsController } from './settings/admin-settings.controller';
import { TtbookingIntegrationModule } from '@app/integrations/ttbooking/ttbooking-integration.module';
import { AdminTtbookingExchangesController } from './ttbooking-exchanges/admin-ttbooking-exchanges.controller';
import { AdminOrdersController } from './orders/admin-orders.controller';
import { OrderReviewService } from '@modules/order-review/order-review.service';
import { HealthScoreModule } from '@core/health/health-score.module';
import { HotelsModule } from '@modules/hotels/hotels.module';
import { AdminHotelsController } from './hotels/admin-hotels.controller';
import { AuditModule } from '@modules/audit/audit.module';
import { AdminBookingAuditController } from './booking-audit/admin-booking-audit.controller';

@Module({
  imports: [
    AdminModule,
    ToursModule,
    HotelsModule,
    AuditModule,
    CustomerTravelersModule,
    CustomersModule,
    FilesModule,
    OrderTourModule,
    ContentModule,
    ReferenceModule,
    PassportModule,
    JwtModule.register({}),
    AppSettingsModule,
    TtbookingIntegrationModule,
    HealthScoreModule,
  ],
  controllers: [
    AdminAuthController,
    AdminProfileController,
    AdminToursController,
    AdminHotelsController,
    AdminBookingAuditController,
    AdminCustomerTravelersController,
    AdminCustomersController,
    AdminFilesController,
    AdminTourBookingsController,
    AdminSystemMessagesController,
    AdminNewsController,
    AdminFeaturedFlightLocationsController,
    AdminTravelFactsController,
    AdminSettingsController,
    AdminTtbookingExchangesController,
    AdminOrdersController,
  ],
  providers: [
    AdminAuthService,
    AdminJwtStrategy,
    AdminJwtAuthGuard,
    PermissionsGuard,
    OrderReviewService,
  ],
})
export class DashboardEntrypointModule {}
