import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { ChatRoomEntity } from 'src/db/entities/chat-room.entity';
import { ChatMessageEntity } from 'src/db/entities/chat-message.entity';
import { ChatRoomMemberEntity } from 'src/db/entities/chat-room-member.entity';
import { UserEntity } from 'src/db/entities/user.entity';
import { ChatRoomRepository } from 'src/db/repositories/chat-room.repository';
import { ChatMessageRepository } from 'src/db/repositories/chat-message.repository';
import { ChatRoomMemberRepository } from 'src/db/repositories/chat-room-member.repository';
import { UserRepository } from 'src/db/repositories/user.repository';

import { UserModule } from 'src/user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatRoomEntity, ChatMessageEntity, ChatRoomMemberEntity, UserEntity]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_ACCESS_SECRET'),
      }),
      inject: [ConfigService],
    }),
    ConfigModule,
    UserModule,
  ],
  controllers: [ChatController],
  providers: [
    ChatService,
    ChatRoomRepository,
    ChatMessageRepository,
    ChatRoomMemberRepository,
    UserRepository,
  ],
  exports: [ChatService],
})
export class ChatModule {}
