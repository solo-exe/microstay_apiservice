import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsIn, IsOptional, IsString } from 'class-validator';
import { GenderEnum } from 'src/db/entities/user.entity';

//   @ApiPropertyOptional({
//     example: 'johnDoe@gmail.com',
//     description: 'Must be provided if phoneNumber is empty',
//   })
//   @ValidateIf((o) => !o.phoneNumber) // Validate email if phoneNumber is not provided
//   @IsEmail()
//   @IsNotEmpty({ message: 'Email is required if phone number is not provided' }) // Email is required if phoneNumber is not provided
//   email?: string;

//   @ApiPropertyOptional({
//     example: '09077766565',
//     description: 'Must be provided if email is empty',
//   })
//   @ValidateIf((o) => !o.email) // Validate phoneNumber if email is not provided
//   @IsString()
//   @IsNotEmpty({ message: 'Phone number is required if email is not provided' }) // PhoneNumber is required if email is not provided
//   phoneNumber?: string | null;

//   @ApiProperty({ example: '123456', nullable: false })
//   @IsNotEmpty()
//   @IsString()
//   otp: string;

export class UpdateCustomerProfileDTO {
  @ApiProperty({ example: 'John', nullable: true })
  @IsOptional()
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Doe', nullable: true })
  @IsOptional()
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'www.image.com/image', nullable: true })
  @IsOptional()
  @IsString()
  photo: string;

  @ApiProperty({
    example: GenderEnum.FEMALE,
    enum: GenderEnum,
    description: 'Gender (MALE, FEMALE)',
  })
  @IsOptional()
  @IsIn(Object.values(GenderEnum), {
    message: `Gender must be one of the following: ${Object.values(GenderEnum).join(', ')}`,
  })
  gender: GenderEnum;

  @ApiProperty({
    example: '1999-12-30',
    nullable: true,
    description: "Date of birth in format 'YYYY-MM-DD'",
  })
  @IsOptional()
  @IsDateString({ strict: true }, { message: '"dob" must be in the format YYYY-MM-DD' })
  dob: string;
}
