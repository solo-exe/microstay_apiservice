import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { ChatMessageEntity } from '../entities/chat-message.entity';

@Injectable()
export class ChatMessageRepository extends BaseRepository<ChatMessageEntity> {
  constructor(private dataSource: DataSource) {
    super(ChatMessageEntity, dataSource);
  }

  async findRoomMessages(
    roomId: number,
    limit: number,
    offset: number,
  ): Promise<ChatMessageEntity[]> {
    return this.find({
      where: { roomId },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
      relations: ['sender'],
    });
  }

  async markMessagesAsRead(
    memberId: number,
    roomId: number,
  ): Promise<{ total: number; totalRead: number }> {
    const result = await this.createQueryBuilder('msg')
      .update(ChatMessageEntity)
      .set({
        readBy: () => `
          CASE
            WHEN "readBy" IS NULL
              THEN to_jsonb(ARRAY[${memberId}]::int[])
            WHEN NOT (to_jsonb(${memberId}::int) = ANY (SELECT jsonb_array_elements("readBy")))
              THEN "readBy" || to_jsonb(${memberId}::int)
            ELSE "readBy"
          END
        `,
      })
      .where('"roomId" = :roomId', { roomId })
      .andWhere(
        `NOT (to_jsonb(:memberId::int) = ANY (SELECT jsonb_array_elements(COALESCE("readBy", '[]'::jsonb))))`,
        { memberId },
      )
      .execute();

    const total = await this.createQueryBuilder('msg')
      .where('"msg"."roomId" = :roomId', { roomId })
      .getCount();

    const totalRead = result.affected ?? 0;
    return { total, totalRead };
  }

  /**
   * Fetches the total count of unread messages for a given member.
   * A message is considered unread by the member if:
   * 1. The member's ID is not present in the 'readBy' JSONB array.
   * 2. The message was not sent by the member themselves.
   *
   * @param memberId The ID of the member to check for unread messages.
   * @returns A promise that resolves to the total count of unread messages.
   */
  async getUnreadMessagesCount(memberId: number): Promise<number> {
    return (
      this.createQueryBuilder('chatMessage')
        // Exclude messages sent by the member themselves
        .where('chatMessage.senderId != :memberId', { memberId })
        // Check if the memberId is NOT in the readBy array
        .andWhere(
          `NOT (to_jsonb(:memberId::int) = ANY (SELECT jsonb_array_elements(COALESCE("chatMessage"."readBy", '[]'::jsonb))))`,
          { memberId }, // Re-pass memberId for the raw SQL part
        )
        .getCount()
    ); // This executes the SELECT COUNT(*) query
  }
}
