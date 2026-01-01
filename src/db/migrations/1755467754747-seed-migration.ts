import { MigrationInterface, QueryRunner } from 'typeorm';
import { faker } from '@faker-js/faker';
import { ImageTypeEnum } from '../entities/image.entity';

const IMAGES_PER_EVENT = 3;
const IMAGES_PER_VEHICLE = 4;

export class Migration1755467754747 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Get all existing events
    const events = await queryRunner.manager.query(
      'SELECT id FROM events WHERE "deletedAt" IS NULL',
    );
    console.log('✅ Found events:', events.length);

    // Get all existing vehicles
    const vehicles = await queryRunner.manager.query(
      'SELECT id FROM vehicles WHERE "deletedAt" IS NULL',
    );
    console.log('✅ Found vehicles:', vehicles.length);

    // Add images for events
    await this.addEventImages(queryRunner, events);
    console.log('✅ Added images for events');

    // Add images for vehicles
    await this.addVehicleImages(queryRunner, vehicles);
    console.log('✅ Added images for vehicles');
  }

  private async addEventImages(queryRunner: QueryRunner, events: any[]): Promise<void> {
    for (const event of events) {
      for (let i = 0; i < IMAGES_PER_EVENT; i++) {
        await queryRunner.manager
          .createQueryBuilder()
          .insert()
          .into('images')
          .values({
            imageUrl: this.getRandomEventImageUrl(),
            isVisible: true,
            eventId: event.id,
            type: ImageTypeEnum.EVENT,
            createdAt: new Date(),
            updatedAt: new Date(),
          })
          .execute();
      }
    }
  }

  private async addVehicleImages(queryRunner: QueryRunner, vehicles: any[]): Promise<void> {
    for (const vehicle of vehicles) {
      for (let i = 0; i < IMAGES_PER_VEHICLE; i++) {
        await queryRunner.manager
          .createQueryBuilder()
          .insert()
          .into('images')
          .values({
            imageUrl: this.getRandomVehicleImageUrl(),
            isVisible: true,
            vehicleId: vehicle.id,
            type: ImageTypeEnum.VEHICLE,
            createdAt: new Date(),
            updatedAt: new Date(),
          })
          .execute();
      }
    }
  }

  private getRandomEventImageUrl(): string {
    // Array of realistic event venue image URLs
    const eventImageUrls = [
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&h=600&fit=crop',
    ];

    return faker.helpers.arrayElement(eventImageUrls);
  }

  private getRandomVehicleImageUrl(): string {
    // Array of realistic vehicle image URLs
    const vehicleImageUrls = [
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=600&fit=crop',
    ];

    return faker.helpers.arrayElement(vehicleImageUrls);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    console.log(queryRunner);
  }
}
