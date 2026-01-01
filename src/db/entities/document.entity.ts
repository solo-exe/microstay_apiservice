import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base';
import { DefinitionEntity } from './definition.entity';
import { UserEntity } from './user.entity';
import { VehicleEntity } from './vehicle.entity';

@Entity({ name: 'documents' })
export class DocumentEntity extends BaseEntity {
  @Column({ name: 'typeId', type: 'integer', nullable: false })
  typeId: number;
  @ManyToOne(() => DefinitionEntity)
  @JoinColumn({ name: 'typeId' })
  type: DefinitionEntity;

  @Column({ name: 'userId', type: 'integer', nullable: true, default: null })
  userId: number;
  @ManyToOne(() => UserEntity, (user) => user.documents)
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column({ name: 'vehicleId', type: 'integer', nullable: true, default: null })
  vehicleId: number;
  @ManyToOne(() => VehicleEntity, (vehicle) => vehicle.documents)
  @JoinColumn({ name: 'vehicleId' })
  vehicle: VehicleEntity;

  @Column({ name: 'listingId', type: 'integer', nullable: true, default: null })
  listingId: number;
  @ManyToOne(() => VehicleEntity, (vehicle) => vehicle.documents)
  @JoinColumn({ name: 'listingId' })
  listing: VehicleEntity;

  @Column({ name: 'url', type: 'text', nullable: false })
  url: string;

  @Column({ name: 'docId', type: 'varchar', nullable: true })
  docId: string;

  @Column({ name: 'expiryDate', type: 'varchar', nullable: true })
  expiryDate: string;
}
