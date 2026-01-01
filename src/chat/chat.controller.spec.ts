import { Test, TestingModule } from '@nestjs/testing';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

describe('ChatController', () => {
  let controller: ChatController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChatController],
      providers: [
        {
          provide: ChatService,
          useValue: {
            createDirectMessageRoom: jest.fn(),
            createGroupRoom: jest.fn(),
            getUserRooms: jest.fn(),
            getChatRoom: jest.fn(),
            isUserRoomMember: jest.fn(),
            sendMessage: jest.fn(),
            getRoomMessages: jest.fn(),
            addMemberToGroup: jest.fn(),
            removeMemberFromGroup: jest.fn(),
            updateGroupDetails: jest.fn(),
            getUnreadMessagesCount: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ChatController>(ChatController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
