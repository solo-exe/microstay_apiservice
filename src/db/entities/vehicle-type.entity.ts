import { Entity, Column, OneToMany } from 'typeorm';

import { BaseEntity } from './base';
import { Expose } from 'class-transformer';
import { VehicleEntity } from './vehicle.entity';

@Entity('vehicle-types')
export class VehicleTypeEntity extends BaseEntity {
  @Expose()
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Expose()
  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Expose()
  @OneToMany(() => VehicleEntity, (vehicle: VehicleEntity) => vehicle.type)
  vehicles: VehicleEntity[];
}
