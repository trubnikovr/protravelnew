import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, eq, ilike } from 'drizzle-orm';
import { DRIZZLE_DB } from '@core/database/database.constants';
import type { Database } from '@core/database/database.types';
import { cities, countries } from '@core/submodules/reference/infrastructure/persistence/reference.schema';
import { hotels } from '../infrastructure/persistence/hotel.schema';

@Injectable()
export class HotelsService {
  constructor(@Inject(DRIZZLE_DB) private readonly database: Database) {}

  async list(query?: string, cityId?: string) {
    const search = query?.trim();
    return this.database.select({ id: hotels.id, name: hotels.name, stars: hotels.stars,
      cityId: hotels.cityId, cityName: cities.nameRu, countryName: countries.nameRu,
    }).from(hotels).innerJoin(cities, eq(hotels.cityId, cities.id))
      .innerJoin(countries, eq(cities.countryId, countries.id))
      .where(and(search ? ilike(hotels.name, `%${search}%`) : undefined,
        cityId ? eq(hotels.cityId, cityId) : undefined))
      .orderBy(asc(hotels.name), asc(hotels.id)).limit(50);
  }

  async create(data: { name: string; cityId: string; stars: number | null }) {
    const [city] = await this.database.select({ id: cities.id }).from(cities).where(eq(cities.id, data.cityId)).limit(1);
    if (!city) throw new NotFoundException('City not found');
    const [hotel] = await this.database.insert(hotels).values({ ...data, name: data.name.trim() }).returning({ id: hotels.id });
    return this.listById(hotel.id);
  }

  private async listById(id: string) {
    const [hotel] = await this.database.select({ id: hotels.id, name: hotels.name, stars: hotels.stars,
      cityId: hotels.cityId, cityName: cities.nameRu, countryName: countries.nameRu,
    }).from(hotels).innerJoin(cities, eq(hotels.cityId, cities.id))
      .innerJoin(countries, eq(cities.countryId, countries.id)).where(eq(hotels.id, id)).limit(1);
    return hotel;
  }
}
