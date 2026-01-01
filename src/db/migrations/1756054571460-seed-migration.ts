import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1756054571460 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Get all existing vehicles
    const vehicles = await queryRunner.query('SELECT id FROM vehicles');

    for (const vehicle of vehicles) {
      // Generate random year between 1995 and 2024
      // Weighted towards more recent years to be more realistic
      const randomYear = this.generateRealisticYear();

      // Update the vehicle with random year
      await queryRunner.query(
        `UPDATE vehicles 
         SET "year" = $1 
         WHERE id = $2`,
        [randomYear, vehicle.id],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Clear the year data
    await queryRunner.query(
      `UPDATE vehicles 
       SET "year" = NULL`,
    );
  }

  private generateRealisticYear(): number {
    // Define year ranges with weights (more recent years are more common)
    const yearRanges = [
      { min: 2020, max: 2024, weight: 30 }, // 30% chance for very recent cars
      { min: 2015, max: 2019, weight: 25 }, // 25% chance for recent cars
      { min: 2010, max: 2014, weight: 20 }, // 20% chance for moderately old cars
      { min: 2005, max: 2009, weight: 15 }, // 15% chance for older cars
      { min: 2000, max: 2004, weight: 7 }, // 7% chance for old cars
      { min: 1995, max: 1999, weight: 3 }, // 3% chance for very old cars
    ];

    // Calculate total weight
    const totalWeight = yearRanges.reduce((sum, range) => sum + range.weight, 0);

    // Generate random number between 0 and total weight
    const random = Math.random() * totalWeight;

    // Find which range the random number falls into
    let currentWeight = 0;
    for (const range of yearRanges) {
      currentWeight += range.weight;
      if (random <= currentWeight) {
        // Generate random year within the selected range
        return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
      }
    }

    // Fallback (should never reach here, but just in case)
    return 2020;
  }
}
