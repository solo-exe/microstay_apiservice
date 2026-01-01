import { In, MigrationInterface, QueryRunner } from 'typeorm';

import { EventTypeEntity } from '../entities/event-type.entity';
import { VehicleTypeEntity } from '../entities/vehicle-type.entity';

export class Migration1755462398643 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "ratings" DROP CONSTRAINT "FK_c9260b0a43fe6d076204f4d9a68"
  `);
    await queryRunner.query(`
      ALTER TABLE "ratings"
      ADD CONSTRAINT "FK_c9260b0a43fe6d076204f4d9a68" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
  `);

    // Create event types first
    await this.createEventTypes(queryRunner);
    console.log('✅ Created event types');

    // Create vehicle types
    await this.createVehicleTypes(queryRunner);
    console.log('✅ Created vehicle types');
  }

  private async createEventTypes(queryRunner: QueryRunner): Promise<EventTypeEntity[]> {
    const eventTypeRepository = queryRunner.manager.getRepository(EventTypeEntity);
    const types = [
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
    ];

    const desiredSlugs = types.map((t) => t.slug);
    const existingTypes = await eventTypeRepository.find({ where: { slug: In(desiredSlugs) } });
    const existingSlugs = new Set(existingTypes.map((t) => t.slug));
    const newTypesData = types.filter((t) => !existingSlugs.has(t.slug));

    let newTypes: EventTypeEntity[] = [];
    if (newTypesData.length > 0) {
      const typesToSave = eventTypeRepository.create(newTypesData);
      newTypes = await eventTypeRepository.save(typesToSave);
    }
    return [...existingTypes, ...newTypes];
  }

  private async createVehicleTypes(queryRunner: QueryRunner): Promise<VehicleTypeEntity[]> {
    const vehicleTypeRepository = queryRunner.manager.getRepository(VehicleTypeEntity);
    const types = [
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

    const desiredSlugs = types.map((t) => t.slug);
    const existingTypes = await vehicleTypeRepository.find({ where: { slug: In(desiredSlugs) } });
    const existingSlugs = new Set(existingTypes.map((t) => t.slug));
    const newTypesData = types.filter((t) => !existingSlugs.has(t.slug));

    let newTypes: VehicleTypeEntity[] = [];
    if (newTypesData.length > 0) {
      const typesToSave = vehicleTypeRepository.create(newTypesData);
      newTypes = await vehicleTypeRepository.save(typesToSave);
    }
    return [...existingTypes, ...newTypes];
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "ratings" DROP CONSTRAINT "FK_c9260b0a43fe6d076204f4d9a68"
    `);
    await queryRunner.query(`
      ALTER TABLE "ratings"
      ADD CONSTRAINT "FK_c9260b0a43fe6d076204f4d9a68" FOREIGN KEY ("vehicleId") REFERENCES "events"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }
}
