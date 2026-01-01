import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import {
  SecuredPostOperation,
  SecuredGetOperation,
  SecuredPutOperation,
} from 'src/shared/decorators/generic-controller.decorator';
import { ChatService } from './chat.service';
import {
  CreateDirectMessageRoomDto,
  QueryMessagesDto,
  ChatRoomResponseDto,
  ChatMessageResponseDto,
  SendMessageDto,
  UpdateMessagesToReadResponseDTO,
} from './dtos';
import { UserEntity } from 'src/db/entities/user.entity';
import { ResponseDTO } from 'src/helpers';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('users/:receiverId')
  @SecuredGetOperation(
    'Get chat room details by receiver id',
    'Chat room details retrieved successfully.',
    ChatRoomResponseDto,
    true,
    [{ name: 'receiverId', description: 'ID of the chat recipient' }],
  )
  async getChatRoomByUser(
    @CurrentUser() user: UserEntity,
    @Param('receiverId', ParseIntPipe) receiverId: number,
  ): Promise<ResponseDTO<ChatRoomResponseDto>> {
    const room = await this.chatService.getChatRoomByUserId(user, receiverId);
    return room;
  }

  @Post('rooms/direct')
  @SecuredPostOperation(
    'Create a direct message room',
    'Direct message room created successfully.',
    ChatRoomResponseDto,
  )
  async createDirectMessageRoom(
    @CurrentUser() user: UserEntity,
    @Body() body: CreateDirectMessageRoomDto,
  ): Promise<ResponseDTO<ChatRoomResponseDto>> {
    const room = await this.chatService.createDirectMessageRoom(user, body.recipientId);
    return room;
  }

  @Get('rooms')
  @SecuredGetOperation(
    'Get user chat rooms',
    'User chat rooms retrieved successfully.',
    Array<ChatRoomResponseDto>,
  )
  async getUserRooms(@CurrentUser() user: UserEntity): Promise<ResponseDTO<ChatRoomResponseDto[]>> {
    const rooms = await this.chatService.getUserRooms(user.id);
    return rooms;
  }

  @Get('rooms/:roomId')
  @SecuredGetOperation(
    'Get chat room details',
    'Chat room details retrieved successfully.',
    ChatRoomResponseDto,
    true,
    [{ name: 'roomId', description: 'ID of the chat room' }],
  )
  async getChatRoom(
    @CurrentUser() user: UserEntity,
    @Param('roomId', ParseIntPipe) roomId: number,
  ): Promise<ChatRoomResponseDto> {
    const room = await this.chatService.getChatRoom(user, roomId);
    return room;
  }

  @Post('messages')
  @SecuredPostOperation('Send a message', 'Message sent successfully.', ChatMessageResponseDto)
  async sendMessage(
    @CurrentUser() user: UserEntity,
    @Body() sendMessageDto: SendMessageDto,
  ): Promise<ChatMessageResponseDto> {
    const message = await this.chatService.sendMessage(
      user.id,
      sendMessageDto.roomId,
      sendMessageDto.content,
    );
    return message;
  }

  @Get('rooms/:roomId/messages')
  @SecuredGetOperation(
    'Get room messages',
    'Room messages retrieved successfully.',
    Array<ChatMessageResponseDto>,
    true,
    [{ name: 'roomId', description: 'ID of the chat room' }],
  )
  async getRoomMessages(
    @CurrentUser() user: UserEntity,
    @Param('roomId', ParseIntPipe) roomId: number,
    @Query() queryMessagesDto: QueryMessagesDto,
  ): Promise<ChatMessageResponseDto[]> {
    const messages = await this.chatService.getRoomMessages(
      roomId,
      user.id,
      queryMessagesDto.limit,
      queryMessagesDto.offset,
    );
    return messages;
  }

  @Put('rooms/:roomId/mark-read')
  @SecuredPutOperation(
    'Mark messages as read',
    'Messages marked as read successfully.',
    undefined,
    true,
    [{ name: 'roomId', description: 'ID of the chat room' }],
  )
  async markMessagesAsRead(
    @CurrentUser() user: UserEntity,
    @Param('roomId', ParseIntPipe) roomId: number,
  ): Promise<ResponseDTO<UpdateMessagesToReadResponseDTO>> {
    return await this.chatService.markMessagesAsRead(roomId, user.id);
  }

  // @Post('rooms/group')
  // @SecuredPostOperation(
  //   'Create a group chat room',
  //   'Group chat room created successfully.',
  //   ChatRoomResponseDto,
  // )
  // async createGroupRoom(
  //   @CurrentUser('id') userId: number,
  //   @Body() createGroupRoomDto: CreateGroupRoomDto,
  // ): Promise<ChatRoomResponseDto> {
  //   const room = await this.chatService.createGroupRoom(
  //     userId,
  //     createGroupRoomDto.name,
  //     createGroupRoomDto.memberIds,
  //   );
  //   return room as ChatRoomResponseDto;
  // }

  // @Post('rooms/:roomId/members')
  // @SecuredPostOperation(
  //   'Add member to group',
  //   'Member added successfully.',
  //   ChatRoomResponseDto,
  //   true,
  // )
  // async addMemberToGroup(
  //   @CurrentUser('id') userId: number,
  //   @Param('roomId', ParseIntPipe) roomId: number,
  //   @Body() addMemberDto: AddMemberToGroupDto,
  // ): Promise<ChatRoomResponseDto> {
  //   const room = await this.chatService.addMemberToGroup(roomId, addMemberDto.userIdToAdd, userId);
  //   return room as ChatRoomResponseDto;
  // }

  // @Delete('rooms/:roomId/members/:userId')
  // @SecuredDeleteOperation(
  //   'Remove member from group',
  //   'Member removed successfully.',
  //   ChatRoomResponseDto,
  //   true,
  //   [
  //     { name: 'roomId', description: 'ID of the group chat room' },
  //     { name: 'userId', description: 'ID of the user to remove' },
  //   ],
  // )
  // async removeMemberFromGroup(
  //   @CurrentUser('id') currentUserId: number,
  //   @Param('roomId', ParseIntPipe) roomId: number,
  //   @Param('userId', ParseIntPipe) userIdToRemove: number,
  // ): Promise<ChatRoomResponseDto | null> {
  //   const room = await this.chatService.removeMemberFromGroup(
  //     roomId,
  //     userIdToRemove,
  //     currentUserId,
  //   );
  //   return room as ChatRoomResponseDto | null;
  // }

  // @Put('rooms/:roomId')
  // @SecuredPutOperation(
  //   'Update group details',
  //   'Group updated successfully.',
  //   ChatRoomResponseDto,
  //   true,
  //   [{ name: 'roomId', description: 'ID of the group chat room' }],
  // )
  // async updateGroupDetails(
  //   @CurrentUser('id') userId: number,
  //   @Param('roomId', ParseIntPipe) roomId: number,
  //   @Body() updateGroupDto: UpdateGroupDto,
  // ): Promise<ChatRoomResponseDto | null> {
  //   const room = await this.chatService.updateGroupDetails(roomId, updateGroupDto.name, userId);
  //   return room as ChatRoomResponseDto | null;
  // }
}
