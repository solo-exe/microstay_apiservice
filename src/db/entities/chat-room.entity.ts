import { Entity, Column, OneToMany, ManyToOne, JoinColumn } from 'typeorm';

import { UserEntity } from './user.entity';
import { ChatMessageEntity } from './chat-message.entity';
import { ChatRoomMemberEntity } from './chat-room-member.entity';
import { BaseEntity } from './base';

export enum ChatRoomType {
  DIRECT_MESSAGE = 'DM',
  GROUP = 'GROUP',
}

@Entity('chat-rooms')
export class ChatRoomEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 255, nullable: true })
  name?: string;

  @Column({ type: 'enum', enum: ChatRoomType, default: ChatRoomType.DIRECT_MESSAGE })
  type: ChatRoomType;

  @Column({ name: 'creatorId', nullable: true })
  creatorId?: number;
  @ManyToOne(() => UserEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'creatorId' })
  creator?: UserEntity;

  @OneToMany(() => ChatRoomMemberEntity, (member) => member.room, {
    cascade: ['insert'], // Enable insert cascade
  })
  members: ChatRoomMemberEntity[];

  @OneToMany(() => ChatMessageEntity, (message) => message.room)
  messages: ChatMessageEntity[];
}
