import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class ValidateBankAccountDTO {
  @ApiProperty({
    description: 'The account number',
    example: '2784637110',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  accountNumber: string;

  @ApiProperty({
    description: 'The bank code',
    example: '044',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  bankCode: string;
}

export class AddBankAccountDTO {
  @ApiProperty({
    description: 'The bank ID',
    example: 1,
    type: Number,
  })
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  bankId: number;

  @ApiProperty({
    description: 'The account number',
    example: '2112221212',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  accountNumber: string;

  @ApiProperty({
    description: 'The account name',
    example: 'JOHN DOE MICHEAL',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  accountName: string;

  @ApiProperty({
    description: 'The bank code',
    example: '044',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  bankCode: string;
}
