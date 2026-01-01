import { Expose } from 'class-transformer';

export class BankAccountResponseDTO {
  constructor(partial: BankAccountResponseDTO) {
    Object.assign(this, partial);
  }

  @Expose()
  id: number;

  @Expose()
  accountNumber: string;

  @Expose()
  accountName: string;

  @Expose()
  bankCode: string;
}
