import { AmenityResDTO } from './get-amenities.dto';

export class ListingTypeResDTO extends AmenityResDTO {
  constructor(partial: ListingTypeResDTO) {
    super(partial);
    Object.assign(this, partial);
  }
}

export class EventTypeResDTO extends AmenityResDTO {
  constructor(partial: EventTypeResDTO) {
    super(partial);
    Object.assign(this, partial);
  }
}

export class VehicleTypeResDTO extends AmenityResDTO {
  constructor(partial: VehicleTypeResDTO) {
    super(partial);
    Object.assign(this, partial);
  }
}
