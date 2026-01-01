import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1756054090729 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Seed data arrays
    const colors = [
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Black', hex: '#000000' },
      { name: 'Silver', hex: '#C0C0C0' },
      { name: 'Gray', hex: '#808080' },
      { name: 'Blue', hex: '#0066CC' },
      { name: 'Red', hex: '#DC143C' },
      { name: 'Green', hex: '#228B22' },
      { name: 'Brown', hex: '#8B4513' },
      { name: 'Yellow', hex: '#FFD700' },
      { name: 'Orange', hex: '#FF8C00' },
      { name: 'Purple', hex: '#800080' },
      { name: 'Gold', hex: '#FFD700' },
      { name: 'Maroon', hex: '#800000' },
      { name: 'Navy', hex: '#000080' },
    ];

    const brands = [
      'Toyota',
      'Honda',
      'Ford',
      'Chevrolet',
      'Nissan',
      'BMW',
      'Mercedes-Benz',
      'Audi',
      'Volkswagen',
      'Hyundai',
      'Kia',
      'Mazda',
      'Subaru',
      'Lexus',
      'Infiniti',
      'Acura',
      'Cadillac',
      'Buick',
      'Chrysler',
      'Dodge',
      'Jeep',
      'Ram',
      'GMC',
      'Lincoln',
      'Volvo',
      'Jaguar',
      'Land Rover',
      'Porsche',
      'Tesla',
      'Mini',
      'Mitsubishi',
      'Suzuki',
      'Isuzu',
      'Peugeot',
      'Renault',
    ];

    const modelsByBrand = {
      Toyota: [
        'Camry',
        'Corolla',
        'Prius',
        'RAV4',
        'Highlander',
        'Tacoma',
        'Tundra',
        'Sienna',
        '4Runner',
        'Avalon',
      ],
      Honda: [
        'Civic',
        'Accord',
        'CR-V',
        'Pilot',
        'Fit',
        'HR-V',
        'Passport',
        'Ridgeline',
        'Odyssey',
        'Insight',
      ],
      Ford: [
        'F-150',
        'Escape',
        'Explorer',
        'Focus',
        'Mustang',
        'Edge',
        'Fusion',
        'Expedition',
        'Transit',
        'Ranger',
      ],
      Chevrolet: [
        'Silverado',
        'Equinox',
        'Malibu',
        'Traverse',
        'Tahoe',
        'Suburban',
        'Camaro',
        'Corvette',
        'Impala',
        'Cruze',
      ],
      Nissan: [
        'Altima',
        'Sentra',
        'Rogue',
        'Pathfinder',
        'Murano',
        'Titan',
        'Frontier',
        'Versa',
        'Maxima',
        'Armada',
      ],
      BMW: ['3 Series', '5 Series', '7 Series', 'X3', 'X5', 'X7', 'Z4', 'i3', 'i8', '2 Series'],
      'Mercedes-Benz': [
        'C-Class',
        'E-Class',
        'S-Class',
        'GLE',
        'GLC',
        'GLA',
        'A-Class',
        'CLA',
        'SL',
        'G-Class',
      ],
      Audi: ['A4', 'A6', 'A8', 'Q5', 'Q7', 'Q3', 'A3', 'TT', 'R8', 'e-tron'],
      Volkswagen: [
        'Jetta',
        'Passat',
        'Golf',
        'Tiguan',
        'Atlas',
        'Beetle',
        'Arteon',
        'ID.4',
        'Touareg',
        'CC',
      ],
      Hyundai: [
        'Elantra',
        'Sonata',
        'Tucson',
        'Santa Fe',
        'Palisade',
        'Veloster',
        'Kona',
        'Ioniq',
        'Genesis',
        'Accent',
      ],
    };

    // Get all existing vehicles
    const vehicles = await queryRunner.query('SELECT id FROM vehicles');

    for (const vehicle of vehicles) {
      // Generate random plate number (format: ABC-1234)
      const plateNumber = this.generatePlateNumber();

      // Random color
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      // Random brand
      const randomBrand = brands[Math.floor(Math.random() * brands.length)];

      // Random model based on brand (fallback to generic models if brand not in our detailed list)
      const brandModels = modelsByBrand[randomBrand] || [
        'Sedan',
        'SUV',
        'Hatchback',
        'Coupe',
        'Wagon',
        'Convertible',
        'Pickup',
        'Van',
      ];
      const randomModel = brandModels[Math.floor(Math.random() * brandModels.length)];

      // Update the vehicle
      await queryRunner.query(
        `UPDATE vehicles 
         SET "plateNumber" = $1, 
             "colourName" = $2, 
             "colourHex" = $3, 
             "brand" = $4, 
             "model" = $5 
         WHERE id = $6`,
        [plateNumber, randomColor.name, randomColor.hex, randomBrand, randomModel, vehicle.id],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Clear the seeded data
    await queryRunner.query(
      `UPDATE vehicles 
       SET "plateNumber" = NULL, 
           "colourName" = NULL, 
           "colourHex" = NULL, 
           "brand" = NULL, 
           "model" = NULL`,
    );
  }

  private generatePlateNumber(): string {
    // Generate format: ABC-1234
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';

    let plate = '';
    // 3 random letters
    for (let i = 0; i < 3; i++) {
      plate += letters[Math.floor(Math.random() * letters.length)];
    }
    plate += '-';
    // 4 random numbers
    for (let i = 0; i < 4; i++) {
      plate += numbers[Math.floor(Math.random() * numbers.length)];
    }

    return plate;
  }
}
