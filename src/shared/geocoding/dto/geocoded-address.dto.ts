export enum GeoCodeProvider {
  GOOGLE_MAPS = 'GOOGLE_MAPS',
  OPEN_STREET_MAP = 'OPEN_STREET_MAP',
}

export interface GeocodedAddress {
  latitude: number;
  longitude: number;
  formattedAddress: string; // e.g., "1600 Amphitheatre Parkway, Mountain View, CA 94043, USA"
  country: string;
  countryCode: string;
  state: string;
  county?: string;
  city: string;
  postalCode: string;
  streetName?: string;
  houseNumber?: string;
  provider: GeoCodeProvider;
}
