import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { Injectable, Logger } from '@nestjs/common';

import { GeocodingService } from '../geocoding.service';
import { GeocodedAddress, GeoCodeProvider } from '../dto/geocoded-address.dto';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class OpenStreetMapService implements GeocodingService {
  private readonly logger = new Logger(OpenStreetMapService.name);
  private readonly apiUrl = 'https://nominatim.openstreetmap.org/search';

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async geocode(address: string): Promise<GeocodedAddress[] | null> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(this.apiUrl, {
          params: {
            q: address,
            format: 'json',
            addressdetails: 1,
            limit: 1,
          },
          headers: {
            'User-Agent': this.configService.get<string>('NOMINATIM_USER_AGENT'),
          },
        }),
      );

      if (!response.data || response.data.length === 0) {
        this.logger.warn(`No results found for address: ${address}`);
        return [];
      }

      const geocodeResults: GeocodedAddress[] = [];
      const results: any[] = response.data;
      for (const result of results) {
        const addressDetails = result.address;
        // Map the Nominatim response to our standardized DTO
        const geocodedAddress: GeocodedAddress = {
          latitude: result?.lat ?? parseFloat(result.lat),

          longitude: parseFloat(result.lon),
          formattedAddress: result.display_name,
          country: addressDetails.country,
          countryCode: addressDetails.country_code,
          state: addressDetails.state,
          county: addressDetails.county,
          city: addressDetails.city || addressDetails.town || addressDetails.village,
          postalCode: addressDetails.postcode,
          streetName: addressDetails.road,
          houseNumber: addressDetails.house_number,
          provider: GeoCodeProvider.OPEN_STREET_MAP,
        };
        geocodeResults.push(geocodedAddress);
      }

      return geocodeResults;
    } catch (error) {
      console.log(error);
      this.logger.error(`Failed to geocode address using OpenStreetMap: ${address}`, error.stack);
      return null;
    }
  }
}
