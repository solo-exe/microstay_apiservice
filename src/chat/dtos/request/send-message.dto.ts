import { IsNumber, IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendMessageDto {
  @ApiProperty({
    description: 'ID of the group chat room',
    example: 1,
    type: Number,
  })
  @IsNumber()
  @IsNotEmpty()
  roomId: number;

  @ApiProperty({
    description: 'Content of the message',
    example: 'Hello! How are you?',
  })
  @IsString()
  @IsNotEmpty()
  content: string;
}
