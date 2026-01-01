import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class ChatMessageResponseDto {
  constructor(partial: Partial<ChatMessageResponseDto>) {
    Object.assign(this, partial);
  }

  @Expose()
  @ApiProperty({
    description: 'Message ID',
    example: 1,
  })
  id: number;

  @Expose()
  @ApiProperty({
    description: 'Message content',
    example: 'Hello! How are you?',
  })
  content: string;

  @Expose()
  @ApiProperty({
    description: 'ID of the message sender',
    example: 1,
  })
  senderId: number;

  @Expose()
  @ApiProperty({
    description: 'ID of the chat room',
    example: 1,
  })
  roomId: number;

  @Expose()
  @ApiProperty({
    description: 'When the message was created',
    example: '2024-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @Expose()
  @ApiProperty({
    description: 'When the message was last updated',
    example: '2024-01-01T00:00:00.000Z',
  })
  updatedAt: Date;
}

export class UpdateMessagesToReadResponseDTO {
  constructor(partial: Partial<UpdateMessagesToReadResponseDTO>) {
    Object.assign(this, partial);
  }

  @Expose()
  @ApiProperty({
    description: 'Total number of messages in the room',
    example: 25,
  })
  total: number;

  @Expose()
  @ApiProperty({
    description: 'Total number of messages updated to read',
    example: 25,
  })
  totalRead: number;
}
