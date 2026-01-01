import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { UserEntity } from './user.entity';
import { ChatRoomEntity } from './chat-room.entity';
import { BaseEntity } from './base';

@Entity('chat-messages')
export class ChatMessageEntity extends BaseEntity {
  @Column({ type: 'text' })
  content: string;

  @ManyToOne(() => UserEntity, { eager: true, onDelete: 'CASCADE' }) // Eager load sender info
  @JoinColumn({ name: 'senderId' })
  sender: UserEntity;

  @Column({ name: 'senderId' })
  senderId: number;

  @ManyToOne(() => ChatRoomEntity, (room) => room.messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'roomId' })
  room: ChatRoomEntity;

  @Column({ name: 'roomId' })
  roomId: number;

  @Column({ name: 'readBy', type: 'jsonb', default: [] })
  readBy: number[];
}
