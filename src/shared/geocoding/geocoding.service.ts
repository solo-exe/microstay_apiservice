import { GeocodedAddress } from './dto/geocoded-address.dto';

// This is our abstract "token" for dependency injection
export const GEOCODING_SERVICE = 'GeocodingService';

export interface GeocodingService {
  /**
   * Takes a string address and returns a standardized geocoded address object.
   * @param address The address to geocode (e.g., "1600 Amphitheatre Parkway, Mountain View, CA")
   * @returns A Promise that resolves to a GeocodedAddress or null if not found.
   */
  geocode(address: string): Promise<GeocodedAddress[] | null>;
}
