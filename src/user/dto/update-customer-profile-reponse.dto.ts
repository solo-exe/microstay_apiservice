import { Expose } from 'class-transformer';
import { GenderEnum } from 'src/db/entities/user.entity';

export class UpdateCustomerProfileResDTO {
  constructor(partial: UpdateCustomerProfileResDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  id: number;

  @Expose()
  firstName: string;

  @Expose()
  lastName: string;

  @Expose()
  photo: string;

  @Expose()
  gender: GenderEnum;

  @Expose()
  dob: string;
}
