import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

import { GeocodingService } from '../geocoding.service';
import { GeocodedAddress, GeoCodeProvider } from '../dto/geocoded-address.dto';

@Injectable()
export class GoogleMapsService implements GeocodingService {
  private readonly logger = new Logger(GoogleMapsService.name);
  private readonly apiUrl = 'https://maps.googleapis.com/maps/api/geocode/json';
  private readonly apiKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.apiKey = String(this.configService.get<string>('geocoding.googleApiKey'));
    if (!this.apiKey) {
      throw new Error('Google Maps API key is not configured.');
    }
  }

  async geocode(address: string): Promise<GeocodedAddress[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(this.apiUrl, {
          params: {
            address: address,
            key: this.apiKey,
          },
        }),
      );

      if (response.data.status !== 'OK' || response.data.results.length === 0) {
        this.logger.warn(
          `No results found for address: ${address}. Status: ${response.data.status}`,
        );
        return [];
      }

      const geocodeResults: GeocodedAddress[] = [];
      const results = response.data.results;
      for (const result of results) {
        const location = result.geometry.location;
        const components = result.address_components;

        // Helper to extract component values
        const getComponent = (type: string) =>
          components.find((c) => c.types.includes(type))?.long_name;
        const getComponentShort = (type: string) =>
          components.find((c) => c.types.includes(type))?.short_name;

        // Map the Google Maps response to our standardized DTO
        const geocodedAddress: GeocodedAddress = {
          latitude: location.lat,
          longitude: location.lng,
          formattedAddress: result.formatted_address,
          country: getComponent('country'),
          countryCode: getComponentShort('country'),
          state: getComponent('administrative_area_level_1'),
          county: getComponent('administrative_area_level_2'),
          city: getComponent('locality') || getComponent('postal_town'),
          postalCode: getComponent('postal_code'),
          streetName: getComponent('route'),
          houseNumber: getComponent('street_number'),
          provider: GeoCodeProvider.GOOGLE_MAPS,
        };

        geocodeResults.push(geocodedAddress);
      }

      return geocodeResults;
    } catch (error) {
      this.logger.error(`Failed to geocode address using Google Maps: ${address}`, error.stack);
      throw new Error('Geocoding service failed.');
    }
  }
}
