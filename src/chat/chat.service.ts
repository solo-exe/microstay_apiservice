import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { ChatRoomEntity, ChatRoomType } from 'src/db/entities/chat-room.entity';
import { ChatRoomRole } from 'src/db/entities/chat-room-member.entity';
import { ChatRoomRepository } from 'src/db/repositories/chat-room.repository';
import { ChatMessageRepository } from 'src/db/repositories/chat-message.repository';
import { ChatRoomMemberRepository } from 'src/db/repositories/chat-room-member.repository';
import { UserRepository } from 'src/db/repositories/user.repository';
import {
  ChatMessageResponseDto,
  ChatRoomMemberResponseDto,
  ChatRoomMemberUserResponseDto,
  ChatRoomResponseDto,
  UpdateMessagesToReadResponseDTO,
} from './dtos';
import { UserEntity } from 'src/db/entities/user.entity';
import { ResponseDTO, ResponseFormatter } from 'src/helpers';

@Injectable()
export class ChatService {
  constructor(
    private readonly chatRoomRepo: ChatRoomRepository,
    private readonly chatMessageRepo: ChatMessageRepository,
    private readonly chatRoomMemberRepo: ChatRoomMemberRepository,
    private readonly userRepo: UserRepository,
    private readonly dataSource: DataSource,
  ) {}

  async createDirectMessageRoom(
    user: UserEntity,
    recipientId: number,
  ): Promise<ResponseDTO<ChatRoomResponseDto>> {
    if (user.id === recipientId) {
      throw new BadRequestException('Cannot create a DM room with yourself.');
    }

    // Check if a DM room already exists between these two users
    let room = await this.chatRoomRepo.findDirectMessage(user.id, recipientId);

    if (!room) {
      // Fetch recipient to validate it exists
      const recipient = await this.userRepo.fetchOne({ id: recipientId });
      if (!recipient) throw new NotFoundException('Chat recipient not found.');

      // Create room with members in a single optimized database operation
      room = await this.chatRoomRepo.createDirectMessageWithMembers(user.id, recipientId);
    }

    const members = room.members.map((member) => {
      const memberUser = new ChatRoomMemberUserResponseDto(member.user);
      return new ChatRoomMemberResponseDto({ ...member, user: memberUser });
    });
    const data = new ChatRoomResponseDto({ ...room, members });

    // throw new Error('test');
    return ResponseFormatter.success('Success.', data);
  }

  async createGroupRoom(
    creatorId: number,
    name: string,
    memberIds: number[],
  ): Promise<ChatRoomEntity> {
    const uniqueMemberIds = [...new Set([creatorId, ...memberIds])];

    if (uniqueMemberIds.length < 2) {
      throw new BadRequestException('Group chat must have at least two members.');
    }

    const members = await this.userRepo.findByIds(uniqueMemberIds);
    if (members.length !== uniqueMemberIds.length) {
      throw new NotFoundException('One or more members not found.');
    }

    let room = await this.chatRoomRepo.createOne({
      name,
      type: ChatRoomType.GROUP,
      creatorId,
    });

    const roomMembersData = uniqueMemberIds.map((userId) => ({
      roomId: room.id,
      userId,
      role: userId === creatorId ? ChatRoomRole.ADMIN : ChatRoomRole.MEMBER,
    }));
    await this.chatRoomMemberRepo.createMany(roomMembersData);

    room = (await this.chatRoomRepo.fetchById(room.id, [
      'members',
      'members.user',
      'creator',
    ])) as ChatRoomEntity;

    return room;
  }

  async sendMessage(
    senderId: number,
    roomId: number,
    content: string,
  ): Promise<ChatMessageResponseDto> {
    const roomMember = await this.chatRoomMemberRepo.findOneBy({ roomId, userId: senderId });
    if (!roomMember) {
      throw new ForbiddenException('You are not a member of this room.');
    }

    const message = await this.chatMessageRepo.createOne({
      senderId,
      roomId,
      content,
      readBy: [roomMember.id],
    });
    return new ChatMessageResponseDto(message);
  }

  async getRoomMessages(
    roomId: number,
    userId: number,
    limit = 10,
    offset = 0,
  ): Promise<ChatMessageResponseDto[]> {
    const roomMember = await this.chatRoomMemberRepo.findOneBy({ roomId, userId });
    if (!roomMember) {
      throw new ForbiddenException('You are not a member of this room.');
    }

    const messages = await this.chatMessageRepo.findRoomMessages(roomId, limit, offset);
    return messages.map((message) => {
      return new ChatMessageResponseDto(message);
    });
  }

  async getUserRooms(userId: number): Promise<ResponseDTO<ChatRoomResponseDto[]>> {
    const data = await this.chatRoomRepo.findUserRooms(userId);
    const result = data.map((room) => {
      return new ChatRoomResponseDto({
        ...room,
        members: room.members.map((member: any) => {
          member.user = new ChatRoomMemberUserResponseDto(member.user);
          return new ChatRoomMemberResponseDto(member);
        }),
        latestMessage: room.latestMessage
          ? new ChatMessageResponseDto(room.latestMessage)
          : undefined,
      });
    });
    return ResponseFormatter.success('Success.', result);
  }

  async getChatRoom(user: UserEntity, roomId: number): Promise<ChatRoomResponseDto> {
    const room = await this.chatRoomRepo.fetchById(roomId, ['members', 'members.user']);

    if (!room) throw new NotFoundException('Room not found.');

    const isMember = room.members.find((member) => member.userId === user.id);
    if (!isMember) throw new ForbiddenException('You are not a member of this room.');

    return new ChatRoomResponseDto({
      ...room,
      members: room.members.map((member) => {
        const memberUser = new ChatRoomMemberUserResponseDto(member.user);
        return new ChatRoomMemberResponseDto({ ...member, user: memberUser });
      }),
    });
  }

  async getChatRoomByUserId(
    user: UserEntity,
    recipientId: number,
  ): Promise<ResponseDTO<ChatRoomResponseDto>> {
    const room = await this.chatRoomRepo.findDirectMessage(user.id, recipientId);

    if (!room) throw new NotFoundException('Room not found.');

    const isMember = room.members.find((member) => member.userId === user.id);
    if (!isMember) throw new ForbiddenException('You are not a member of this room.');

    const data = new ChatRoomResponseDto({
      ...room,
      members: room.members.map((member) => {
        const memberUser = new ChatRoomMemberUserResponseDto(member.user);
        return new ChatRoomMemberResponseDto({ ...member, user: memberUser });
      }),
    });

    return ResponseFormatter.success('Success.', data);
  }

  async isUserRoomMember(userId: number, roomId: number): Promise<boolean> {
    const member = await this.chatRoomMemberRepo.findOneBy({ userId, roomId });
    return !!member;
  }

  async addMemberToGroup(
    roomId: number,
    userIdToAdd: number,
    currentUserId: number,
  ): Promise<ChatRoomEntity> {
    const room = await this.chatRoomRepo.fetchById(roomId, ['members']);
    if (!room || room.type !== ChatRoomType.GROUP) {
      throw new NotFoundException('Group room not found.');
    }

    const currentUserMember = room.members.find((m) => m.userId === currentUserId);
    if (!currentUserMember || currentUserMember.role !== ChatRoomRole.ADMIN) {
      throw new ForbiddenException('Only admins can add members.');
    }

    const userToAdd = await this.userRepo.fetchById(userIdToAdd);
    if (!userToAdd) {
      throw new NotFoundException('User to add not found.');
    }

    const existingMember = room.members.find((m) => m.userId === userIdToAdd);
    if (existingMember) {
      throw new BadRequestException('User is already a member of this group.');
    }

    await this.chatRoomMemberRepo.createOne({
      roomId,
      userId: userIdToAdd,
      role: ChatRoomRole.MEMBER,
    });

    return (await this.chatRoomRepo.fetchById(roomId, [
      'members',
      'members.user',
      'creator',
    ])) as ChatRoomEntity;
  }

  async removeMemberFromGroup(
    roomId: number,
    userIdToRemove: number,
    currentUserId: number,
  ): Promise<ChatRoomEntity | null> {
    const room = await this.chatRoomRepo.fetchById(roomId, ['members']);
    if (!room || room.type !== ChatRoomType.GROUP) {
      throw new NotFoundException('Group room not found.');
    }

    const currentUserMember = room.members.find((m) => m.userId === currentUserId);
    const memberToRemove = room.members.find((m) => m.userId === userIdToRemove);

    if (!memberToRemove) {
      throw new NotFoundException('User to remove is not in this group.');
    }

    // Admin can remove anyone. Member can remove themselves.
    if (
      !(currentUserMember && currentUserMember.role === ChatRoomRole.ADMIN) &&
      currentUserId !== userIdToRemove
    ) {
      throw new ForbiddenException('You do not have permission to remove this member.');
    }

    // Prevent last admin from leaving/being removed if they are the only admin
    if (memberToRemove.role === ChatRoomRole.ADMIN) {
      const adminCount = room.members.filter((m) => m.role === ChatRoomRole.ADMIN).length;
      if (adminCount <= 1 && room.members.length > 1) {
        throw new ForbiddenException(
          'Cannot remove the last admin from the group if other members exist. Assign another admin first.',
        );
      }
    }

    await this.chatRoomMemberRepo.delete({ roomId, userId: userIdToRemove });

    // If the room becomes empty after removal, consider deleting it or marking as inactive
    const remainingMembers = await this.chatRoomMemberRepo.count({ where: { roomId } });
    if (remainingMembers === 0) {
      await this.chatRoomRepo.delete(roomId);
      return null; // Indicate room was deleted
    }

    return this.chatRoomRepo.fetchById(roomId, ['members', 'members.user', 'creator']);
  }

  async updateGroupDetails(
    roomId: number,
    name: string | undefined,
    currentUserId: number,
  ): Promise<ChatRoomEntity | null> {
    const room = await this.chatRoomRepo.fetchById(roomId, ['members']);
    if (!room || room.type !== ChatRoomType.GROUP) {
      throw new NotFoundException('Group room not found.');
    }

    const currentUserMember = room.members.find((m) => m.userId === currentUserId);
    if (!currentUserMember || currentUserMember.role !== ChatRoomRole.ADMIN) {
      throw new ForbiddenException('Only admins can update group details.');
    }

    if (name !== undefined) {
      room.name = name;
    }

    await this.chatRoomRepo.save(room);
    return this.chatRoomRepo.fetchById(roomId, ['members', 'members.user', 'creator']);
  }

  async markMessagesAsRead(
    roomId: number,
    userId: number,
  ): Promise<ResponseDTO<{ total: number; totalRead: number }>> {
    const roomMember = await this.chatRoomMemberRepo.findOneBy({ roomId, userId });
    if (!roomMember) {
      throw new ForbiddenException('You are not a member of this room.');
    }
    const data = await this.chatMessageRepo.markMessagesAsRead(roomId, roomMember.id);
    console.log(data);
    return ResponseFormatter.success(
      'Messages marked as read successfully.',
      new UpdateMessagesToReadResponseDTO(data),
    );
  }
}
