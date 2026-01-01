import { MigrationInterface, QueryRunner } from 'typeorm';
import { AmenityEntity } from '../entities/amenity.entity';
import { ListingTypeEntity } from '../entities/listing-type.entity';

export class Migration1749676389681 implements MigrationInterface {
  name = 'Migration1749676389681';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const amenities: Partial<AmenityEntity>[] = [
      { name: 'Bed', slug: 'bed' },
      { name: 'WiFi', slug: 'wifi' },
      { name: 'Smart TV', slug: 'smart-tv' },
      { name: 'House Keeping', slug: 'house-keeping' },
      { name: 'Backup Generator', slug: 'backup-generator' },
      { name: 'Security', slug: 'security' },
      { name: 'Parking', slug: 'parking' },
      { name: 'Towels & Linen', slug: 'towels-linen' },
      { name: 'Bath', slug: 'bath' },
      { name: 'Toiletries', slug: 'toiletries' },
      { name: 'Ceiling Fan', slug: 'ceiling-fan' },
      { name: 'King/Queen Bed', slug: 'king-queen-bed' },
      { name: 'Netflix/DSTV', slug: 'netflix-dstv' },
      { name: 'Game Console', slug: 'game-console' },
      { name: 'Fast Internet', slug: 'fast-internet' },
      { name: 'Pool', slug: 'pool' },
      { name: 'Gym', slug: 'gym' },
      { name: 'Balcony', slug: 'balcony' },
      { name: 'Microwave', slug: 'microwave' },
      { name: 'Refrigerator', slug: 'refrigerator' },
      { name: 'Kitchen', slug: 'kitchen' },
      { name: 'AC', slug: 'ac' },
    ];

    const listingTypes: Partial<ListingTypeEntity>[] = [
      { name: 'Apartment', slug: 'apartment' },
      { name: 'Studio', slug: 'studio' },
      { name: 'Shared Space', slug: 'shared-space' },
      { name: 'Luxury Home', slug: 'luxury-home' },
      { name: 'Duplex', slug: 'duplex' },
    ];

    if (amenities.length > 0) {
      const values = amenities
        .map(
          (amenity) =>
            `('${amenity.name?.replace(/'/g, "''")}', '${amenity.slug?.replace(/'/g, "''")}')`,
        )
        .join(', ');
      await queryRunner.query(`INSERT INTO "amenities" ("name", "slug") VALUES ${values}`);
    }

    if (listingTypes.length > 0) {
      const values = listingTypes
        .map((type) => `('${type.name?.replace(/'/g, "''")}', '${type.slug?.replace(/'/g, "''")}')`)
        .join(', ');
      await queryRunner.query(`INSERT INTO "listing-types" ("name", "slug") VALUES ${values}`);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const amenitySlugs = [
      'bed',
      'wifi',
      'smart-tv',
      'house-keeping',
      'backup-generator',
      'security',
      'parking',
      'towels-linen',
      'bath',
      'toiletries',
      'ceiling-fan',
      'king-queen-bed',
      'netflix-dstv',
      'game-console',
      'fast-internet',
      'pool',
      'gym',
      'balcony',
      'microwave',
      'refrigerator',
      'kitchen',
      'ac',
    ];
    const listingTypeSlugs = ['apartment', 'studio', 'shared-space', 'luxury-home', 'duplex'];
    await queryRunner.query(`DELETE FROM "amenities" WHERE "slug" IN ($1)`, [amenitySlugs]);
    await queryRunner.query(`DELETE FROM "listing-types" WHERE "slug" IN ($1)`, [listingTypeSlugs]);
  }
}
