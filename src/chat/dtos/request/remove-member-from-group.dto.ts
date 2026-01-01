import { IsNotEmpty, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RemoveMemberFromGroupDto {
  @ApiProperty({
    description: 'ID of the group chat room',
    example: 1,
    type: Number,
  })
  @IsNumber()
  @IsNotEmpty()
  roomId: number;

  @ApiProperty({
    description: 'ID of the user to remove from the group',
    example: 5,
    type: Number,
  })
  @IsNumber()
  @IsNotEmpty()
  userIdToRemove: number;
}
