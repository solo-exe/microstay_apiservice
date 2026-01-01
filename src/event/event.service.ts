import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { In } from 'typeorm';

import { EventEntity } from '../db/entities/event.entity';
import { AmenityEntity, AmenityType } from '../db/entities/amenity.entity';
import { EventRepository } from 'src/db/repositories/event.repository';
import { AmenityRepository } from 'src/db/repositories/amentity.repository';
import { EventTypeRepository } from 'src/db/repositories/event-type.repository';
import { EventTypeEntity } from 'src/db/entities/event-type.entity';
import { ImageEntity, ImageTypeEnum } from 'src/db/entities/image.entity';
import { ImageRepository } from 'src/db/repositories/image.repository';
import { BookingRepository } from 'src/db/repositories/booking.repository';
import { MetaService } from 'src/meta/meta.service';
import { PaginationDTO } from 'src/shared/pagination.dto';
import { PaginatedResponse } from 'src/db/repositories/base.repository';
import { CreateEventDTO, EventResDTO, ImageResDTO } from './dto/create-event.dto';
import { EventQueryDTO } from '../listing/dto/listing.query.dto';
import { UpdateEventDTO } from './dto/update-event.dto';
import { EventTypeResDTO } from './dto/get-event-type.dto';
import { ResponseDTO, ResponseFormatter } from 'src/helpers';
import { BookingType } from 'src/db/entities/booking.entity';
import { AmenityResDTO } from 'src/listing/dto/get-amenities.dto';
import { UserEntity } from '../db/entities/user.entity';
import { UserType } from '../user/types';
import { ApprovalStatus } from '../shared/types';
import { UserProfileDTO } from '../auth/auth.dto';

@Injectable()
export class EventService {
  constructor(
    private readonly eventRepository: EventRepository,
    private readonly imageRepository: ImageRepository,
    private readonly eventTypeRepo: EventTypeRepository,
    private readonly amenityRepository: AmenityRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly metaService: MetaService,
  ) {}

  async createEvent(
    createEventDto: CreateEventDTO,
    user: UserEntity,
  ): Promise<ResponseDTO<EventResDTO>> {
    const { amenityIds, address } = createEventDto;

    let formattedAddress: string = '';
    if (address) {
      const data = (await this.metaService.getAddressGeoCode(address))?.[0];
      if (data) {
        formattedAddress = data.formattedAddress;
        createEventDto.latitude = data.latitude;
        createEventDto.longitude = data.longitude;
        createEventDto.state = data.state;
      }
    }

    let amenities: AmenityEntity[] = [];
    if (amenityIds && amenityIds.length > 0) {
      amenities = await this.amenityRepository.findBy({ id: In(amenityIds) });
      if (amenities.length !== amenityIds.length) {
        throw new BadRequestException('One or more amenities not found.');
      }
    }

    const eventType = await this.eventTypeRepo.fetchById(createEventDto.typeId);
    if (!eventType) throw new NotFoundException('Invalid event type selected.');

    const eventData: Partial<EventEntity> = {
      ...createEventDto,
      ...(user.type === UserType.SELLER ? { hostId: user.id } : {}),
      formattedAddress,
      amenities,
      type: eventType,
    };
    const event = await this.eventRepository.createEvent(eventData, amenities);

    const { eventImages } = createEventDto;
    if (eventImages && eventImages?.length) {
      const newImages: Partial<ImageEntity>[] = eventImages.map((e: string) => ({
        imageUrl: e,
        isVisible: true,
        type: ImageTypeEnum.EVENT,
        eventId: event.id,
      }));
      event.images = await this.imageRepository.save(newImages);
    }

    (event.images as any) = event.images.map((i: any) => new ImageResDTO(i));
    (event.amenities as any) = event.amenities.map((i: any) => new AmenityResDTO(i));
    (event.type as any) = new EventTypeResDTO(event.type);

    return ResponseFormatter.success('Event created successfully', new EventResDTO(event as any));
  }

  async browseEvents(query: EventQueryDTO, user?: UserEntity): Promise<ResponseDTO<EventResDTO[]>> {
    if (!user) {
      query = { ...query, approvalStatus: ApprovalStatus.APPROVED };
    } else {
      query = user.type === UserType.SELLER ? { ...query, hostId: user.id } : query;
    }

    const result = await this.eventRepository.findWithFilters(query);
    const data = result.data.map((e: any) => {
      e.images = e.images.map((i: any) => new ImageResDTO(i));
      if (e.host) {
        e.host = new UserProfileDTO(e.host);
      } else e.host = null;
      return new EventResDTO(e);
    });
    return ResponseFormatter.success('Events retrieved successfully', data, result.meta);
  }

  async findPopularEvents(user?: UserEntity): Promise<ResponseDTO<EventResDTO[]>> {
    const results = await this.eventRepository.findPopularEvents(
      user && user.type === UserType.ADMIN,
    );
    const data = results.map((e: any) => {
      e.images = e.images.map((i: any) => new ImageResDTO(i));
      if (e.host) {
        e.host = new UserProfileDTO(e.host);
      } else e.host = null;
      return new EventResDTO(e);
    });
    return ResponseFormatter.success('Popular events retrieved successfully', data);
  }

  async getSingleEvent(id: number, user: UserEntity): Promise<ResponseDTO<EventResDTO>> {
    const event = await this.eventRepository.findEventById(id);

    if (
      !event ||
      (user.type !== UserType.ADMIN && event.approvalStatus !== ApprovalStatus.APPROVED)
    ) {
      throw new NotFoundException(`Event with ID ${id} not found.`);
    }

    (event.images as any) = event.images.map((i: any) => new ImageResDTO(i));
    (event.amenities as any) = event.amenities.map((i: any) => new AmenityResDTO(i));
    (event.type as any) = new EventTypeResDTO(event.type);
    if (event.host) {
      event.host = new UserProfileDTO(event.host) as any;
    } else event.host = null;
    return ResponseFormatter.success('Event retrieved successfully', new EventResDTO(event as any));
  }

  async updateEvent(
    id: number,
    updateEventDto: UpdateEventDTO,
    user: UserEntity,
  ): Promise<ResponseDTO<EventResDTO>> {
    let event = await this.eventRepository.findEventById(id);
    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found.`);
    }

    if (event.hostId && event.hostId !== user.id)
      throw new BadRequestException('You are not authorized to update this event');

    // Validate unit availability updates
    if (
      updateEventDto.maxAvailableUnits !== undefined ||
      updateEventDto.currentAvailableUnits !== undefined
    ) {
      // Get total units currently booked using the booking repository
      const bookedUnits = await this.bookingRepository.getTotalBookedUnits(id, BookingType.EVENT);

      const newMaxUnits = updateEventDto.maxAvailableUnits ?? event.maxAvailableUnits;
      const newCurrentUnits = updateEventDto.currentAvailableUnits ?? event.currentAvailableUnits;

      if (newMaxUnits < bookedUnits) {
        throw new BadRequestException(
          `Cannot set maxAvailableUnits to ${newMaxUnits}. There are already ${bookedUnits} units booked.`,
        );
      }

      if (newCurrentUnits < bookedUnits) {
        throw new BadRequestException(
          `Cannot set currentAvailableUnits to ${newCurrentUnits}. There are already ${bookedUnits} units booked.`,
        );
      }

      if (newCurrentUnits > newMaxUnits) {
        throw new BadRequestException(
          `currentAvailableUnits (${newCurrentUnits}) cannot exceed maxAvailableUnits (${newMaxUnits})`,
        );
      }
    }

    let amenitiesToSet: AmenityEntity[] | null = null; // null means don't touch amenities

    if (updateEventDto.amenityIds !== undefined) {
      // if amenityIds is part of the DTO (even if empty array)
      if (updateEventDto.amenityIds.length > 0) {
        amenitiesToSet = await this.amenityRepository.findBy({
          id: In(updateEventDto.amenityIds),
        });
        if (amenitiesToSet.length !== updateEventDto.amenityIds.length) {
          throw new BadRequestException('One or more amenities not found for update.');
        }
      } else {
        amenitiesToSet = []; // Clear amenities
      }
    }

    const restOfUpdateDto = { ...updateEventDto };
    delete restOfUpdateDto.amenityIds;

    event = await this.eventRepository.updateEvent(id, restOfUpdateDto, amenitiesToSet);
    if (!event)
      throw new NotFoundException(`Event with ID ${id} could not be updated or was not found.`);

    (event.images as any) = event.images.map((i: any) => new ImageResDTO(i));
    (event.amenities as any) = event.amenities.map((i: any) => new AmenityResDTO(i));
    (event.type as any) = new EventTypeResDTO(event.type);

    return ResponseFormatter.success('Event updated successfully', new EventResDTO(event as any));
  }

  async removeEvent(id: number, user: UserEntity): Promise<void> {
    const event = await this.eventRepository.findEventById(id);
    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found.`);
    }

    if (event.hostId && event.hostId !== user.id)
      throw new BadRequestException('You are not authorized to perform this action.');

    // Only admins can delete events
    // You can add admin role check here if needed

    const deleted = await this.eventRepository.softDeleteEvent(id);
    if (!deleted) {
      throw new NotFoundException(`Event with ID ${id} could not be deleted or was not found.`);
    }
  }

  async getAmenities(query: PaginationDTO): Promise<PaginatedResponse<AmenityEntity>> {
    const type = AmenityType.EVENT;
    query = { ...query, filters: { type } };
    const result = await this.amenityRepository.fetchWithPagination(query, ['name', 'slug']);
    result.data = result.data.map((e) => new AmenityResDTO(e)) as any;
    return result;
  }

  async getEventTypes(query: PaginationDTO): Promise<PaginatedResponse<EventTypeEntity>> {
    const result = await this.eventTypeRepo.fetchWithPagination(query, ['name', 'slug']);
    result.data = result.data.map((e) => new EventTypeResDTO(e)) as any;
    return result;
  }
}
