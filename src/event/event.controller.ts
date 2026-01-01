import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiParam } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import { EventService } from './event.service';
import { ResponseFormatter, ResponseDTO } from '../helpers';
import {
  SecuredDeleteOperation,
  SecuredGetOperation,
  SecuredPatchOperation,
  SecuredPostOperation,
  SwaggerPaginationDecorator,
} from 'src/shared/decorators/generic-controller.decorator';
import { AllowedUserTypes } from 'src/shared/decorators/roles.decorator';
import { UserType } from 'src/user/types';
import { PaginationDTO } from 'src/shared/pagination.dto';
import { CreateEventDTO, EventResDTO } from './dto/create-event.dto';
import { EventTypeResDTO } from './dto/get-event-type.dto';
import { UpdateEventDTO } from './dto/update-event.dto';
import { EventQueryDTO } from '../listing/dto/listing.query.dto';
import { AmenityResDTO } from 'src/listing/dto/get-amenities.dto';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import { UserEntity } from '../db/entities/user.entity';

@ApiTags('Events')
@Controller('events')
export class EventController {
  constructor(private readonly eventService: EventService) {}

  @Throttle({ createEvent: { limit: 1, ttl: 1.2 } })
  @Post()
  @SecuredPostOperation(
    'Create a new event',
    'The event has been successfully created.',
    EventResDTO,
  )
  @AllowedUserTypes(UserType.ADMIN, UserType.SELLER)
  async create(
    @Body() createEventDto: CreateEventDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<EventResDTO>> {
    return await this.eventService.createEvent(createEventDto, user);
  }

  @Get()
  @SecuredGetOperation('Get events', 'Success', Array<EventResDTO>, false)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAll(@Query() query: EventQueryDTO): Promise<ResponseDTO<EventResDTO[]>> {
    return await this.eventService.browseEvents(query);
  }

  @Get('popular')
  @SecuredGetOperation('Get popular events', 'Success', Array<EventResDTO>, false)
  async getPopularEvents(): Promise<ResponseDTO<EventResDTO[]>> {
    return await this.eventService.findPopularEvents();
  }

  @Get('types')
  @SecuredGetOperation('Get event types', undefined, EventTypeResDTO, false)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAllEventTypes(@Query() query: PaginationDTO): Promise<ResponseDTO<EventTypeResDTO[]>> {
    const result = await this.eventService.getEventTypes(query);
    const { data, meta } = result;
    return ResponseFormatter.success('Event types retrieved successfully', data, meta);
  }

  @Get('amenities')
  @SecuredGetOperation('Get event amenities', 'Success', AmenityResDTO, false)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAllAmenities(@Query() query: PaginationDTO): Promise<ResponseDTO<AmenityResDTO[]>> {
    const result = await this.eventService.getAmenities(query);
    const { data, meta } = result;
    return ResponseFormatter.success('Success', data, meta);
  }

  @Get(':id')
  @SecuredGetOperation('Get event', 'Success', EventResDTO, false, [
    { name: 'id', description: 'ID of the event to fetch' },
  ])
  async getEvent(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<EventResDTO>> {
    return await this.eventService.getSingleEvent(id, user);
  }

  @Patch(':id')
  @SecuredPatchOperation(
    'Update an existing event',
    'The event has been successfully updated.',
    EventResDTO,
    true,
    [{ name: 'id', description: 'ID of the event to update' }],
  )
  @AllowedUserTypes(UserType.ADMIN, UserType.SELLER)
  async update(
    @Body() body: UpdateEventDTO,
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<EventResDTO>> {
    return await this.eventService.updateEvent(id, body, user);
  }

  @Delete(':id')
  @SecuredDeleteOperation(
    'Delete an existing event',
    'Event deleted successfully',
    true,
    undefined,
    [{ name: 'id', description: 'ID of the event to delete' }],
  )
  @AllowedUserTypes(UserType.ADMIN)
  @ApiParam({
    name: 'id',
    required: true,
    type: Number,
    description: 'ID of the event to delete',
  })
  @AllowedUserTypes(UserType.ADMIN, UserType.SELLER)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<null>> {
    await this.eventService.removeEvent(id, user);
    return ResponseFormatter.success('Event deleted successfully', null);
  }
}
