import { IsNotEmpty, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDirectMessageRoomDto {
  @ApiProperty({
    description: 'ID of the user to create a direct message room with',
    example: 1,
    type: Number,
  })
  @IsNumber()
  @IsNotEmpty()
  recipientId: number;
}
