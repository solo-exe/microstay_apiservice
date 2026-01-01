import { Entity, ManyToOne, JoinColumn, CreateDateColumn, Column, Unique } from 'typeorm';
import { UserEntity } from './user.entity';
import { ChatRoomEntity } from './chat-room.entity';
import { BaseEntity } from './base';

export enum ChatRoomRole {
  MEMBER = 'MEMBER',
  ADMIN = 'ADMIN',
}

@Entity('chat-room-members')
@Unique(['userId', 'roomId']) // A user can only be in a room once
export class ChatRoomMemberEntity extends BaseEntity {
  @Column({ name: 'userId' })
  userId: number;
  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @Column({ name: 'roomId' })
  roomId: number;
  @ManyToOne(() => ChatRoomEntity, (room) => room.members, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roomId' })
  room: ChatRoomEntity;

  @Column({ type: 'enum', enum: ChatRoomRole, default: ChatRoomRole.MEMBER })
  role: ChatRoomRole;

  @CreateDateColumn({ name: 'joinedAt' })
  joinedAt: Date;
}
