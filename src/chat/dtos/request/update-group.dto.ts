import { IsOptional, IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateGroupDto {
  @ApiProperty({
    description: 'ID of the group chat room',
    example: 1,
    type: Number,
  })
  @IsNumber()
  roomId: number;

  @ApiProperty({
    description: 'New name for the group (optional)',
    example: 'Updated Project Team',
    type: String,
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;
}
