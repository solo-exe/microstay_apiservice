import { MigrationInterface, QueryRunner } from 'typeorm';
import { AmenityEntity, AmenityType } from '../entities/amenity.entity';
import { VehicleTypeEntity } from '../entities/vehicle-type.entity';

export class Migration1755301374597 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const vehicleAmenities: Partial<AmenityEntity>[] = [
      { name: 'Air Conditioning', slug: 'air-conditioning', type: AmenityType.VEHICLE },
      { name: 'Bluetooth Audio', slug: 'bluetooth-audio', type: AmenityType.VEHICLE },
      { name: 'USB Charging', slug: 'usb-charging', type: AmenityType.VEHICLE },
      { name: 'GPS Navigation', slug: 'gps-navigation', type: AmenityType.VEHICLE },
      { name: 'Backup Camera', slug: 'backup-camera', type: AmenityType.VEHICLE },
      { name: 'Cruise Control', slug: 'cruise-control', type: AmenityType.VEHICLE },
      { name: 'Power Windows', slug: 'power-windows', type: AmenityType.VEHICLE },
      { name: 'Power Locks', slug: 'power-locks', type: AmenityType.VEHICLE },
      { name: 'Keyless Entry', slug: 'keyless-entry', type: AmenityType.VEHICLE },
      { name: 'Push Start', slug: 'push-start', type: AmenityType.VEHICLE },
      { name: 'Leather Seats', slug: 'leather-seats', type: AmenityType.VEHICLE },
      { name: 'Heated Seats', slug: 'heated-seats', type: AmenityType.VEHICLE },
      { name: 'Sunroof', slug: 'sunroof', type: AmenityType.VEHICLE },
      { name: 'Alloy Wheels', slug: 'alloy-wheels', type: AmenityType.VEHICLE },
      { name: 'Spare Tire', slug: 'spare-tire', type: AmenityType.VEHICLE },
      { name: 'First Aid Kit', slug: 'first-aid-kit', type: AmenityType.VEHICLE },
      { name: 'Emergency Kit', slug: 'emergency-kit', type: AmenityType.VEHICLE },
      { name: 'Child Seat', slug: 'child-seat', type: AmenityType.VEHICLE },
      { name: 'Roof Rack', slug: 'roof-rack', type: AmenityType.VEHICLE },
      { name: 'Towing Package', slug: 'towing-package', type: AmenityType.VEHICLE },
      { name: '4WD/AWD', slug: '4wd-awd', type: AmenityType.VEHICLE },
    ];

    const eventAmenities: Partial<AmenityEntity>[] = [
      { name: 'Massage', slug: 'massage', type: AmenityType.EVENT },
      { name: 'Swimming Pool', slug: 'swimming-pool', type: AmenityType.EVENT },
      { name: 'Lunch Included', slug: 'lunch-included', type: AmenityType.EVENT },
      { name: 'Dinner Included', slug: 'dinner-included', type: AmenityType.EVENT },
      { name: 'Refreshments', slug: 'refreshments', type: AmenityType.EVENT },
      { name: 'WiFi Access', slug: 'wifi-access', type: AmenityType.EVENT },
      { name: 'Parking Available', slug: 'parking-available', type: AmenityType.EVENT },
      { name: 'Guided Tour', slug: 'guided-tour', type: AmenityType.EVENT },
      { name: 'Audio Guide', slug: 'audio-guide', type: AmenityType.EVENT },
      { name: 'Wheelchair Accessible', slug: 'wheelchair-accessible', type: AmenityType.EVENT },
      { name: 'Child Friendly', slug: 'child-friendly', type: AmenityType.EVENT },
      { name: 'Photography Allowed', slug: 'photography-allowed', type: AmenityType.EVENT },
      { name: 'VIP Access', slug: 'vip-access', type: AmenityType.EVENT },
      { name: 'Meet & Greet', slug: 'meet-greet', type: AmenityType.EVENT },
      { name: 'Backstage Pass', slug: 'backstage-pass', type: AmenityType.EVENT },
      { name: 'Souvenir Shop', slug: 'souvenir-shop', type: AmenityType.EVENT },
      { name: 'Restaurant', slug: 'restaurant', type: AmenityType.EVENT },
      { name: 'Bar Service', slug: 'bar-service', type: AmenityType.EVENT },
      { name: 'Live Music', slug: 'live-music', type: AmenityType.EVENT },
      { name: 'Outdoor Seating', slug: 'outdoor-seating', type: AmenityType.EVENT },
      { name: 'Indoor Seating', slug: 'indoor-seating', type: AmenityType.EVENT },
      { name: 'Air Conditioning', slug: 'event-ac', type: AmenityType.EVENT },
      { name: 'Heating', slug: 'event-heating', type: AmenityType.EVENT },
      { name: 'Security', slug: 'event-security', type: AmenityType.EVENT },
      { name: 'First Aid Station', slug: 'first-aid-station', type: AmenityType.EVENT },
    ];

    const amenities = [...vehicleAmenities, ...eventAmenities];

    const vehicleTypes: Partial<VehicleTypeEntity>[] = [
      { name: 'SUV', slug: 'suv' },
      { name: 'Saloon', slug: 'saloon' },
      { name: 'Sedan', slug: 'sedan' },
      { name: 'Luxury', slug: 'luxury' },
      { name: 'Commercial', slug: 'commercial' },
      { name: 'Van', slug: 'van' },
      { name: 'Bus', slug: 'bus' },
      { name: 'Truck', slug: 'truck' },
      { name: 'Motorcycle', slug: 'motorcycle' },
    ];

    const eventTypes: Partial<VehicleTypeEntity>[] = [
      { name: 'Spa', slug: 'spa' },
      { name: 'Restaurant', slug: 'restaurant' },
      { name: 'Zoo', slug: 'zoo' },
      { name: 'Museum', slug: 'museum' },
      { name: 'Concert', slug: 'concert' },
      { name: 'Theater', slug: 'theater' },
      { name: 'Amusement Park', slug: 'amusement-park' },
      { name: 'Aquarium', slug: 'aquarium' },
      { name: 'Botanical Garden', slug: 'botanical-garden' },
      { name: 'Sports Event', slug: 'sports-event' },
      { name: 'Comedy Show', slug: 'comedy-show' },
      { name: 'Dance Performance', slug: 'dance-performance' },
      { name: 'Art Exhibition', slug: 'art-exhibition' },
      { name: 'Food Festival', slug: 'food-festival' },
      { name: 'Wine Tasting', slug: 'wine-tasting' },
      { name: 'Cooking Class', slug: 'cooking-class' },
      { name: 'Yoga Class', slug: 'yoga-class' },
      { name: 'Fitness Class', slug: 'fitness-class' },
      { name: 'Workshop', slug: 'workshop' },
      { name: 'Conference', slug: 'conference' },
      { name: 'Seminar', slug: 'seminar' },
      { name: 'Tour', slug: 'tour' },
      { name: 'Adventure Activity', slug: 'adventure-activity' },
      { name: 'Water Park', slug: 'water-park' },
      { name: 'Cinema', slug: 'cinema' },
      { name: 'Escape Room', slug: 'escape-room' },
      { name: 'Bowling', slug: 'bowling' },
      { name: 'Karaoke', slug: 'karaoke' },
      { name: 'Nightclub', slug: 'nightclub' },
    ];

    if (amenities.length > 0) {
      const values = amenities
        .map(
          (amenity) =>
            `('${amenity.name?.replace(/'/g, "''")}', '${amenity.slug?.replace(/'/g, "''")}', '${amenity.type}')`,
        )
        .join(', ');
      await queryRunner.query(`INSERT INTO "amenities" ("name", "slug", "type") VALUES ${values}`);
    }

    if (vehicleTypes.length > 0) {
      const values = vehicleTypes
        .map((type) => `('${type.name?.replace(/'/g, "''")}', '${type.slug?.replace(/'/g, "''")}')`)
        .join(', ');
      await queryRunner.query(`INSERT INTO "vehicle-types" ("name", "slug") VALUES ${values}`);
    }

    if (eventTypes.length > 0) {
      const values = eventTypes
        .map((type) => `('${type.name?.replace(/'/g, "''")}', '${type.slug?.replace(/'/g, "''")}')`)
        .join(', ');
      await queryRunner.query(`INSERT INTO "event-types" ("name", "slug") VALUES ${values}`);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove vehicle amenities
    const vehicleAmenitySlugs = [
      'air-conditioning',
      'bluetooth-audio',
      'usb-charging',
      'gps-navigation',
      'backup-camera',
      'cruise-control',
      'power-windows',
      'power-locks',
      'keyless-entry',
      'push-start',
      'leather-seats',
      'heated-seats',
      'sunroof',
      'alloy-wheels',
      'spare-tire',
      'first-aid-kit',
      'emergency-kit',
      'child-seat',
      'roof-rack',
      'towing-package',
      '4wd-awd',
    ];

    // Remove event amenities
    const eventAmenitySlugs = [
      'massage',
      'swimming-pool',
      'lunch-included',
      'dinner-included',
      'refreshments',
      'wifi-access',
      'parking-available',
      'guided-tour',
      'audio-guide',
      'wheelchair-accessible',
      'child-friendly',
      'photography-allowed',
      'vip-access',
      'meet-greet',
      'backstage-pass',
      'souvenir-shop',
      'restaurant',
      'bar-service',
      'live-music',
      'outdoor-seating',
      'indoor-seating',
      'event-ac',
      'event-heating',
      'event-security',
      'first-aid-station',
    ];

    // Remove vehicle types
    const vehicleTypeSlugs = [
      'suv',
      'saloon',
      'sedan',
      'luxury',
      'commercial',
      'van',
      'bus',
      'truck',
      'motorcycle',
    ];

    // Remove event types
    const eventTypeSlugs = [
      'spa',
      'restaurant',
      'zoo',
      'museum',
      'concert',
      'theater',
      'amusement-park',
      'aquarium',
      'botanical-garden',
      'sports-event',
      'comedy-show',
      'dance-performance',
      'art-exhibition',
      'food-festival',
      'wine-tasting',
      'cooking-class',
      'yoga-class',
      'fitness-class',
      'workshop',
      'conference',
      'seminar',
      'tour',
      'adventure-activity',
      'water-park',
      'cinema',
      'escape-room',
      'bowling',
      'karaoke',
      'nightclub',
    ];

    // Delete vehicle amenities
    if (vehicleAmenitySlugs.length > 0) {
      const placeholders = vehicleAmenitySlugs.map((_, index) => `$${index + 1}`).join(', ');
      await queryRunner.query(
        `DELETE FROM "amenities" WHERE "slug" IN (${placeholders})`,
        vehicleAmenitySlugs,
      );
    }

    // Delete event amenities
    if (eventAmenitySlugs.length > 0) {
      const placeholders = eventAmenitySlugs.map((_, index) => `$${index + 1}`).join(', ');
      await queryRunner.query(
        `DELETE FROM "amenities" WHERE "slug" IN (${placeholders})`,
        eventAmenitySlugs,
      );
    }

    // Delete vehicle types
    if (vehicleTypeSlugs.length > 0) {
      const placeholders = vehicleTypeSlugs.map((_, index) => `$${index + 1}`).join(', ');
      await queryRunner.query(
        `DELETE FROM "vehicle-types" WHERE "slug" IN (${placeholders})`,
        vehicleTypeSlugs,
      );
    }

    // Delete event types
    if (eventTypeSlugs.length > 0) {
      const placeholders = eventTypeSlugs.map((_, index) => `$${index + 1}`).join(', ');
      await queryRunner.query(
        `DELETE FROM "event-types" WHERE "slug" IN (${placeholders})`,
        eventTypeSlugs,
      );
    }
  }
}
