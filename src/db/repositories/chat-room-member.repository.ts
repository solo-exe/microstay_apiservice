import { DataSource } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { BaseRepository } from './base.repository';
import { ChatRoomMemberEntity } from '../entities/chat-room-member.entity';

@Injectable()
export class ChatRoomMemberRepository extends BaseRepository<ChatRoomMemberEntity> {
  constructor(private dataSource: DataSource) {
    super(ChatRoomMemberEntity, dataSource);
  }
}
