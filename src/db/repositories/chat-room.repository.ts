import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { ChatRoomEntity, ChatRoomType } from '../entities/chat-room.entity';
import { ChatRoomMemberEntity, ChatRoomRole } from '../entities/chat-room-member.entity';
import { ChatMessageEntity } from '../entities/chat-message.entity';

@Injectable()
export class ChatRoomRepository extends BaseRepository<ChatRoomEntity> {
  constructor(private dataSource: DataSource) {
    super(ChatRoomEntity, dataSource);
  }

  async findDirectMessage(
    userId: number,
    recipientId: number,
  ): Promise<(ChatRoomEntity & { totalMessages: number; unreadMessages: number }) | null> {
    const chatTypes: ChatRoomType[] = [ChatRoomType.DIRECT_MESSAGE];

    // First get the rooms
    const room = await this.createQueryBuilder('room')
      .innerJoin('room.members', 'member1')
      .innerJoin('room.members', 'member2')
      .leftJoinAndSelect('room.members', 'members')
      .leftJoinAndSelect('members.user', 'user')
      .where('room.type IN (:...chatTypes)', { chatTypes })
      .andWhere('member1.userId = :userId', { userId })
      .andWhere('member2.userId = :recipientId', { recipientId })
      .orderBy('room.updatedAt', 'DESC')
      .getOne();

    if (!room) return null;

    const totalMessages = await this.dataSource
      .createQueryBuilder()
      .select('COUNT(*)', 'count')
      .from(ChatMessageEntity, 'msg')
      .where('msg.roomId = :roomId', { roomId: room.id })
      .getRawOne();

    const memberId = await this.dataSource
      .createQueryBuilder()
      .select('crm.id')
      .from(ChatRoomMemberEntity, 'crm')
      .where('crm.roomId = :roomId', { roomId: room.id })
      .andWhere('crm.userId = :userId', { userId })
      .getRawOne();

    const unreadMessages = memberId
      ? await this.dataSource
          .createQueryBuilder()
          .select('COUNT(*)', 'count')
          .from(ChatMessageEntity, 'msg')
          .where('msg.roomId = :roomId', { roomId: room.id })
          .andWhere(
            `(msg.readBy IS NULL OR NOT (msg.readBy @> jsonb_build_array(to_jsonb(:memberId::int))))`,
            { memberId: memberId.crm_id },
          )

          .getRawOne()
      : { count: '0' };

    return {
      ...room,
      totalMessages: parseInt(totalMessages?.count) || 0,
      unreadMessages: parseInt(unreadMessages?.count) || 0,
    };

    // const result = await this.createQueryBuilder('room')
    //   .leftJoinAndSelect('room.members', 'member')
    //   .leftJoinAndSelect('member.user', 'user') // ensures user info is loaded with each member
    //   .addSelect((subQuery) => {
    //     return subQuery
    //       .select('COUNT(*)', 'totalMessages')
    //       .from(ChatMessageEntity, 'msg')
    //       .where('msg.roomId = room.id');
    //   }, 'totalMessages')
    //   // .addSelect((subQuery) => {
    //   //   return subQuery
    //   //     .select('COUNT(*)', 'unreadMessages')
    //   //     .from(ChatMessageEntity, 'msg')
    //   //     .where('msg.roomId = room.id')
    //   //     .andWhere((qb) => {
    //   //       const memberSubQuery = qb
    //   //         .subQuery()
    //   //         .select('crm.id')
    //   //         .from(ChatRoomMemberEntity, 'crm')
    //   //         .where('crm.roomId = room.id')
    //   //         .andWhere('crm.userId = :creatorId', { creatorId })
    //   //         .getQuery();
    //   //       return `(msg.readBy IS NULL OR NOT (msg.readBy @> JSONB_BUILD_ARRAY((${memberSubQuery}))))`;
    //   //     });
    //   // }, 'unreadMessages')
    //   .where('room.type IN (:...chatTypes)', { chatTypes })
    //   .andWhere((qb) => {
    //     const creatorSubQuery = qb
    //       .subQuery()
    //       .select('1')
    //       .from(ChatRoomMemberEntity, 'member1')
    //       .where('member1.roomId = room.id')
    //       .andWhere('member1.userId = :creatorId', { creatorId })
    //       .getQuery();

    //     const recipientSubQuery = recipientId
    //       ? qb
    //           .subQuery()
    //           .select('1')
    //           .from(ChatRoomMemberEntity, 'member2')
    //           .where('member2.roomId = room.id')
    //           .andWhere('member2.userId = :recipientId', { recipientId })
    //           .getQuery()
    //       : null;

    //     return `EXISTS (${creatorSubQuery})${recipientId ? ` AND EXISTS (${recipientSubQuery})` : ''}`;
    //   })
    //   .setParameters({ creatorId, recipientId })
    //   .getRawAndEntities();

    // if (result.entities.length === 0) {
    //   return null;
    // }

    // const room = result.entities[0];
    // const raw = result.raw[0];

    // console.log(raw);
  }

  async findUserRooms(userId: number): Promise<
    (ChatRoomEntity & {
      totalMessages: number;
      unreadMessages: number;
      latestMessage?: ChatMessageEntity;
    })[]
  > {
    // First get the rooms
    const rooms = await this.createQueryBuilder('room')
      .innerJoin('room.members', 'member')
      .where('member.userId = :userId', { userId })
      .leftJoinAndSelect('room.members', 'members')
      .leftJoinAndSelect('members.user', 'user')
      // .leftJoinAndSelect('room.messages', 'messages')
      .orderBy('room.updatedAt', 'DESC')
      .getMany();

    // Get latest messages for each room
    const latestMessages = await this.dataSource
      .createQueryBuilder(ChatMessageEntity, 'msg')
      .leftJoinAndSelect('msg.sender', 'sender')
      .where(
        'msg.id IN (SELECT DISTINCT ON (m."roomId") m.id FROM "chat-messages" m WHERE m."roomId" IN (:...roomIds) AND m.deleted = false ORDER BY m."roomId", m."createdAt" DESC)',
        { roomIds: rooms.length ? rooms.map((r) => r.id) : [-1] },
      )
      .getMany();

    // Create a map of roomId to latest message
    const latestMessageMap = new Map();
    latestMessages.forEach((msg) => {
      latestMessageMap.set(msg.roomId, msg);
    });

    // Then get the message counts for each room
    const roomsWithCounts = await Promise.all(
      rooms.map(async (room) => {
        const totalMessages = await this.dataSource
          .createQueryBuilder()
          .select('COUNT(*)', 'count')
          .from(ChatMessageEntity, 'msg')
          .where('msg.roomId = :roomId', { roomId: room.id })
          .getRawOne();

        const memberId = await this.dataSource
          .createQueryBuilder()
          .select('crm.id')
          .from(ChatRoomMemberEntity, 'crm')
          .where('crm.roomId = :roomId', { roomId: room.id })
          .andWhere('crm.userId = :userId', { userId })
          .getRawOne();

        const unreadMessages = memberId
          ? await this.dataSource
              .createQueryBuilder()
              .select('COUNT(*)', 'count')
              .from(ChatMessageEntity, 'msg')
              .where('msg.roomId = :roomId', { roomId: room.id })
              .andWhere(
                `(msg.readBy IS NULL OR NOT (msg.readBy @> jsonb_build_array(to_jsonb(:memberId::int))))`,
                { memberId: memberId.crm_id },
              )

              .getRawOne()
          : { count: '0' };

        return {
          ...room,
          totalMessages: parseInt(totalMessages?.count) || 0,
          unreadMessages: parseInt(unreadMessages?.count) || 0,
          latestMessage: latestMessageMap.get(room.id),
        };
      }),
    );

    return roomsWithCounts;
  }

  async createDirectMessageWithMembers(
    userId: number,
    recipientId: number,
  ): Promise<ChatRoomEntity & { totalMessages: number; unreadMessages: number }> {
    const data = this.create({
      type: ChatRoomType.DIRECT_MESSAGE,
      creatorId: userId,
      members: [
        { userId, role: ChatRoomRole.MEMBER },
        { userId: recipientId, role: ChatRoomRole.MEMBER },
      ],
    });
    await this.save(data);
    const savedRoom = await this.findDirectMessage(userId, recipientId);
    if (!savedRoom) throw new Error('Failed to create direct message');
    return savedRoom;
  }

  async getTotalUnreadMessagesCountForUser(userId: number): Promise<number> {
    const countResult = await this.dataSource
      .createQueryBuilder(ChatMessageEntity, 'message')
      .innerJoin(ChatRoomMemberEntity, 'roomMember', 'message.roomId = roomMember.roomId')
      .where('roomMember.userId = :userId', { userId }) // Filter for messages in rooms where this user is a member
      .andWhere('message.senderId != :userId', { userId }) // Exclude messages sent by the user themselves
      .andWhere(
        // Corrected JSONB check using the @> operator
        // This checks if the 'readBy' array does NOT contain the specific roomMember.id
        `NOT (COALESCE("message"."readBy", '[]'::jsonb) @> jsonb_build_array("roomMember"."id"::int))`,
      )
      .getCount(); // Execute the count query

    return countResult;
  }
}
