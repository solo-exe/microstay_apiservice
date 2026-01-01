import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { ChatRoomType } from 'src/db/entities/chat-room.entity';
import { ChatMessageResponseDto } from './chat-message-response.dto';

export class ChatRoomMemberUserResponseDto {
  constructor(partial: Partial<ChatRoomMemberUserResponseDto>) {
    Object.assign(this, partial);
  }

  @Expose()
  @ApiProperty({
    description: 'User ID',
    example: 1,
  })
  id: number;

  @Expose()
  @ApiProperty({
    description: 'User first name',
    example: 'John',
  })
  firstName: string;

  @Expose()
  @ApiProperty({
    description: 'User last name',
    example: 'Doe',
  })
  lastName: string;

  @Expose()
  @ApiProperty({
    description: 'User photo',
    example: 'https://example.com/photo.jpg',
  })
  photo: string;

  @Expose()
  @ApiProperty({
    description: 'User email',
    example: 'john@example.com',
  })
  email: string;
}

export class ChatRoomMemberResponseDto {
  constructor(partial: Partial<ChatRoomMemberResponseDto>) {
    Object.assign(this, partial);
  }

  @Expose()
  @ApiProperty({
    description: 'User ID',
    example: 1,
  })
  userId: number;

  @Expose()
  @ApiProperty({
    description: 'User role in the room',
    example: 'MEMBER',
    enum: ['MEMBER', 'ADMIN'],
  })
  role: string;

  @Expose()
  @ApiProperty({
    description: 'When the user joined the room',
    example: '2024-01-01T00:00:00.000Z',
  })
  joinedAt: Date;

  @Expose()
  user: ChatRoomMemberUserResponseDto;
}

export class ChatRoomResponseDto {
  constructor(partial: Partial<ChatRoomResponseDto>) {
    Object.assign(this, partial);
  }

  @Expose()
  @ApiProperty({
    description: 'Chat room ID',
    example: 1,
  })
  id: number;

  @Expose()
  @ApiProperty({
    description: 'Chat room name (for group chats)',
    example: 'Project Team',
  })
  name?: string;

  @Expose()
  @ApiProperty({
    description: 'Type of chat room',
    example: 'GROUP',
    enum: ['DM', 'GROUP'],
  })
  type: ChatRoomType;

  @Expose()
  @ApiProperty({
    description: 'ID of the room creator',
    example: 1,
  })
  creatorId?: number;

  @Expose()
  @ApiProperty({
    description: 'Creator information',
    type: 'object',
    properties: {
      id: { type: 'number', example: 1 },
      firstName: { type: 'string', example: 'John' },
      lastName: { type: 'string', example: 'Doe' },
      email: { type: 'string', example: 'john@example.com' },
    },
  })
  creator?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };

  @Expose()
  @ApiProperty({
    description: 'Room members',
    type: [ChatRoomMemberResponseDto],
  })
  members: ChatRoomMemberResponseDto[];

  @Expose()
  @ApiProperty({
    description: 'When the room was created',
    example: '2024-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @Expose()
  @ApiProperty({
    description: 'When the room was last updated',
    example: '2024-01-01T00:00:00.000Z',
  })
  updatedAt: Date;

  @Expose()
  @ApiProperty({
    description: 'Total number of messages in the room',
    example: 25,
  })
  totalMessages: number;

  @Expose()
  @ApiProperty({
    description: 'Number of unread messages for the current user',
    example: 5,
  })
  unreadMessages: number;

  @Expose()
  @ApiProperty({
    description: 'Latest message in the room',
    type: ChatMessageResponseDto,
  })
  latestMessage: ChatMessageResponseDto;
}
