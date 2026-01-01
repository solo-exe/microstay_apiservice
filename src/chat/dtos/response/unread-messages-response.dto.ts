import { ApiProperty } from '@nestjs/swagger';

export class UnreadMessagesResponseDto {
  @ApiProperty({
    description: 'Total number of unread messages across all chats',
    example: 15,
  })
  totalUnreadCount: number;

  @ApiProperty({
    description: 'Unread count per room',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        roomId: { type: 'number', example: 1 },
        unreadCount: { type: 'number', example: 5 },
        roomName: { type: 'string', example: 'Project Team' },
        roomType: { type: 'string', example: 'GROUP' },
      },
    },
  })
  unreadByRoom: Array<{
    roomId: number;
    unreadCount: number;
    roomName?: string;
    roomType: string;
  }>;
}
