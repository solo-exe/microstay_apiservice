import { IsNotEmpty, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddMemberToGroupDto {
  @ApiProperty({
    description: 'ID of the group chat room',
    example: 1,
    type: Number,
  })
  @IsNumber()
  @IsNotEmpty()
  roomId: number;

  @ApiProperty({
    description: 'ID of the user to add to the group',
    example: 5,
    type: Number,
  })
  @IsNumber()
  @IsNotEmpty()
  userIdToAdd: number;
}
