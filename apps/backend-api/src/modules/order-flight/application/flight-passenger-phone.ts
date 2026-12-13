import { ConflictException } from '@nestjs/common';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

export type FlightPassengerPhone = { countryCode: string; areaCode: string; phone: string };

export function parseFlightPassengerPhone(value: string): FlightPassengerPhone {
  const number = parsePhoneNumberFromString(value);
  if (!number?.isValid()) throw new ConflictException({code: 'FLIGHT_PASSENGER_PHONE_INVALID'});
  const areaLength = number.countryCallingCode === '7' ? 3 : number.countryCallingCode === '998' ? 2 : 0;
  return {countryCode: number.countryCallingCode, areaCode: number.nationalNumber.slice(0, areaLength), phone: number.nationalNumber.slice(areaLength)};
}

export function validateFlightPassengerPhones(passengers: ReadonlyArray<{phone: string | null}>): void {
  for (const passenger of passengers) {
    if (passenger.phone?.trim()) parseFlightPassengerPhone(passenger.phone);
  }
}
