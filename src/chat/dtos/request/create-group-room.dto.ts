import { IsNotEmpty, IsString, IsArray, ArrayMinSize, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateGroupRoomDto {
  @ApiProperty({
    description: 'Name of the group chat',
    example: 'Project Team',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Array of user IDs to add to the group (excluding the creator)',
    example: [2, 3, 4],
    type: [Number],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsNumber({}, { each: true })
  memberIds: number[];
}
