import { In, MigrationInterface, QueryRunner } from 'typeorm';

import { AmenityEnum } from '../entities/listing.entity';
import { ListingTypeEntity } from '../entities/listing-type.entity';

const listingTypes = [
  { name: 'Apartment', slug: 'apartment' },
  { name: 'House', slug: 'house' },
  { name: 'Studio', slug: 'studio' },
  { name: 'Villa', slug: 'villa' },
  { name: 'Penthouse', slug: 'penthouse' },
];

export class Migration1750523345728 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create amenities first
    await this.createAmenities(queryRunner);
    console.log('✅ Created amenities');

    // Create listing types
    await this.createListingTypes(queryRunner);
    console.log('✅ Created listing types');
  }

  private async createAmenities(queryRunner: QueryRunner): Promise<any[]> {
    // Prepare amenities data with the type field
    const desiredAmenitiesData = Object.values(AmenityEnum).map((amenity) => {
      return {
        name: amenity
          .replace(/_/g, ' ')
          .toLowerCase()
          .replace(/\b\w/g, (l) => l.toUpperCase()),
        slug: amenity.replace('_', '-').toLowerCase(),
      };
    });

    // Check which amenities already exist using raw query
    const desiredSlugs = desiredAmenitiesData.map((a) => a.slug);
    const placeholders = desiredSlugs.map((_, index) => `$${index + 1}`).join(',');

    const existingAmenities = await queryRunner.query(
      `SELECT * FROM amenities WHERE slug IN (${placeholders})`,
      desiredSlugs,
    );

    const existingSlugs = new Set(existingAmenities.map((a: any) => a.slug));
    const newAmenitiesData = desiredAmenitiesData.filter((a) => !existingSlugs.has(a.slug));

    // Insert new amenities using raw query
    let newAmenities: any[] = [];
    if (newAmenitiesData.length > 0) {
      const values = newAmenitiesData
        .map((amenity) => `('${amenity.name}', '${amenity.slug}', NOW(), NOW())`)
        .join(',');

      const insertResult = await queryRunner.query(`
        INSERT INTO amenities (name, slug, "createdAt", "updatedAt") 
        VALUES ${values} 
        RETURNING *
      `);

      newAmenities = insertResult;
    }

    return [...existingAmenities, ...newAmenities];
  }

  private async createListingTypes(queryRunner: QueryRunner): Promise<ListingTypeEntity[]> {
    const listingTypeRepository = queryRunner.manager.getRepository(ListingTypeEntity);

    const desiredSlugs = listingTypes.map((t) => t.slug);
    const existingTypes = await listingTypeRepository.find({ where: { slug: In(desiredSlugs) } });
    const existingSlugs = new Set(existingTypes.map((t) => t.slug));
    const newTypesData = listingTypes.filter((t) => !existingSlugs.has(t.slug));

    let newTypes: ListingTypeEntity[] = [];
    if (newTypesData.length > 0) {
      const typesToSave = listingTypeRepository.create(newTypesData);
      newTypes = await listingTypeRepository.save(typesToSave);
    }
    return [...existingTypes, ...newTypes];
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM "amenities" WHERE "slug" IN ($1)`, [
      Object.values(AmenityEnum).map((amenity) => amenity.replace('_', '-').toLowerCase()),
    ]);

    await queryRunner.query(`DELETE FROM "listing-types" WHERE "slug" IN ($1)`, [
      Object.values(listingTypes).map((type) => type.slug),
    ]);
  }
}
