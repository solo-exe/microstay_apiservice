import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { In } from 'typeorm';

import { ListingEntity } from '../db/entities/listing.entity';
import { AmenityEntity, AmenityType } from '../db/entities/amenity.entity';
import { UserRepository } from '../db/repositories/user.repository';
import { ListingRepository } from 'src/db/repositories/listing.repository';
import { AmenityRepository } from 'src/db/repositories/amentity.repository';
import { ListingTypeRepository } from 'src/db/repositories/listing-type.repository';
import { ListingTypeEntity } from 'src/db/entities/listing-type.entity';
import { ImageEntity, ImageTypeEnum } from 'src/db/entities/image.entity';
import { ImageRepository } from 'src/db/repositories/image.repository';
import { BookingRepository } from 'src/db/repositories/booking.repository';
import { MetaService } from 'src/meta/meta.service';
import { PaginationDTO } from 'src/shared/pagination.dto';
import { PaginatedResponse } from 'src/db/repositories/base.repository';
import { CreateListingDTO, ImageResDTO, ListingResDTO } from './dto/create-listing.dto';
import { ListingsQueryDTO, StayDurationQueryDTO } from './dto/listing.query.dto';
import { UpdateListingDTO } from './dto/update-listing.dto';
import { AmenityResDTO } from './dto/get-amenities.dto';
import { ListingTypeResDTO } from './dto/get-listing-type.dto';
import { ResponseDTO, ResponseFormatter } from 'src/helpers';
import { UserProfileDTO } from 'src/auth/auth.dto';
import { BookingType } from 'src/db/entities/booking.entity';
import { ApprovalStatus } from 'src/shared/types';
import { UserEntity } from 'src/db/entities/user.entity';
import { UserType } from 'src/user/types';

@Injectable()
export class ListingService {
  constructor(
    private readonly listingRepository: ListingRepository,
    private readonly imageRepository: ImageRepository,
    private readonly listingTypeRepo: ListingTypeRepository,
    private readonly amenityRepository: AmenityRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly userRepository: UserRepository,
    private readonly metaService: MetaService,
  ) {}

  async createListing(
    createListingDto: CreateListingDTO,
    hostId: number,
  ): Promise<ResponseDTO<ListingResDTO>> {
    const { amenityIds, address } = createListingDto;

    const host = await this.userRepository.fetchById(hostId);
    if (!host) {
      throw new NotFoundException(`Host with ID ${hostId} not found.`);
    }

    let formattedAddress: string = '';
    if (address) {
      try {
        const data = (await this.metaService.getAddressGeoCode(address))?.[0];
        if (data) {
          formattedAddress = data.formattedAddress;
          createListingDto.latitude = data.latitude;
          createListingDto.longitude = data.longitude;
          createListingDto.state = data.state;
        }
      } catch (error) {
        console.log(error);
        formattedAddress = address;
      }
    }

    let amenities: AmenityEntity[] = [];
    if (amenityIds && amenityIds.length > 0) {
      amenities = await this.amenityRepository.findBy({ id: In(amenityIds) });
      if (amenities.length !== amenityIds.length) {
        throw new BadRequestException('One or more amenities not found.');
      }
    }

    const listingType = await this.listingTypeRepo.fetchById(createListingDto.typeId);
    if (!listingType) throw new NotFoundException('Invalid listing type selected.');

    const listingData: Partial<ListingEntity> = {
      ...createListingDto,
      formattedAddress,
      hostId,
      host,
      amenities,
      type: listingType,
    };
    const listing = await this.listingRepository.createListing(listingData, amenities);

    const { listingImages } = createListingDto;
    if (listingImages && listingImages?.length) {
      const newImages: Partial<ImageEntity>[] = listingImages.map((e: string) => ({
        imageUrl: e,
        isVisible: true,
        type: ImageTypeEnum.LISTING,
        listingId: listing.id,
      }));
      const images = await this.imageRepository.save(newImages);
      listing.images = images;
    }

    (listing.images as any) = listing.images.map((i: any) => new ImageResDTO(i));
    (listing.amenities as any) = listing.amenities.map((i: any) => new AmenityResDTO(i));
    (listing.type as any) = new ListingTypeResDTO(listing.type);

    return ResponseFormatter.success(
      'Listing created successfully',
      new ListingResDTO(listing as any),
    );
  }

  async browseListings(
    query: ListingsQueryDTO,
    user?: UserEntity,
  ): Promise<ResponseDTO<ListingResDTO[]>> {
    if (!user) query = { ...query, approvalStatus: ApprovalStatus.APPROVED };
    if (user && user.type === UserType.SELLER) query = { ...query, hostId: user.id };

    const result = await this.listingRepository.findWithFilters(query);
    const data = result.data.map((e: any) => {
      e.images = e.images.map((i: any) => new ImageResDTO(i));
      e.host = new UserProfileDTO(e.host);
      return new ListingResDTO(e);
    });
    return ResponseFormatter.success('Listings retrieved successfully', data, result.meta);
  }

  async findPopularListings(
    query: StayDurationQueryDTO,
    user?: UserEntity,
  ): Promise<ResponseDTO<ListingResDTO[]>> {
    if (!user) query = { ...query, approvalStatus: ApprovalStatus.APPROVED };
    if (user && user.type === UserType.SELLER) query = { ...query, hostId: user.id } as any;

    const results = await this.listingRepository.findPopularListings(query);
    const data = results.map((e: any) => {
      e.images = e.images.map((i: any) => new ImageResDTO(i));
      return new ListingResDTO(e);
    });
    return ResponseFormatter.success('Listings retrieved successfully', data);
  }

  async getSingleListing(id: number): Promise<ResponseDTO<ListingResDTO>> {
    const listing = await this.listingRepository.findListingById(id);
    if (!listing) {
      throw new NotFoundException(`Listing with ID ${id} not found.`);
    }
    (listing.images as any) = listing.images.map((i: any) => new ImageResDTO(i));
    (listing.amenities as any) = listing.amenities.map((i: any) => new AmenityResDTO(i));
    (listing.type as any) = new ListingTypeResDTO(listing.type);
    (listing.host as any) = new UserProfileDTO(listing.host);
    return ResponseFormatter.success(
      'Listings retrieved successfully',
      new ListingResDTO(listing as any),
    );
  }

  async updateListing(
    id: number,
    updateListingDto: UpdateListingDTO,
    userId: number,
  ): Promise<ResponseDTO<ListingResDTO>> {
    let listing = await this.listingRepository.findListingById(id);
    if (!listing) {
      throw new NotFoundException(`Listing with ID ${id} not found.`);
    }

    if (listing.hostId !== userId) {
      throw new ForbiddenException('You are not authorized to update this listing.');
    }

    // Validate unit availability updates
    if (
      updateListingDto.maxAvailableUnits !== undefined ||
      updateListingDto.currentAvailableUnits !== undefined
    ) {
      // Get total units currently booked using the booking repository
      const bookedUnits = await this.bookingRepository.getTotalBookedUnits(id, BookingType.LISTING);

      const newMaxUnits = updateListingDto.maxAvailableUnits ?? listing.maxAvailableUnits;
      const newCurrentUnits =
        updateListingDto.currentAvailableUnits ?? listing.currentAvailableUnits;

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

    if (updateListingDto.amenityIds !== undefined) {
      // if amenityIds is part of the DTO (even if empty array)
      if (updateListingDto.amenityIds.length > 0) {
        amenitiesToSet = await this.amenityRepository.findBy({
          id: In(updateListingDto.amenityIds),
        });
        if (amenitiesToSet.length !== updateListingDto.amenityIds.length) {
          throw new BadRequestException('One or more amenities not found for update.');
        }
      } else {
        amenitiesToSet = []; // Clear amenities
      }
    }

    const restOfUpdateDto = {
      ...updateListingDto,
      // approvalStatus: ApprovalStatus.PENDING
    };
    delete restOfUpdateDto.amenityIds;

    listing = await this.listingRepository.updateListing(id, restOfUpdateDto, amenitiesToSet);
    if (!listing)
      throw new NotFoundException(`Listing with ID ${id} could not be updated or was not found.`);

    (listing.images as any) = listing.images.map((i: any) => new ImageResDTO(i));
    (listing.amenities as any) = listing.amenities.map((i: any) => new AmenityResDTO(i));
    (listing.type as any) = new ListingTypeResDTO(listing.type);

    return ResponseFormatter.success(
      'Listing updated successfully',
      new ListingResDTO(listing as any),
    );
  }

  async removeListing(id: number, userId: number): Promise<void> {
    const listing = await this.listingRepository.findListingById(id);
    if (!listing) {
      throw new NotFoundException(`Listing with ID ${id} not found.`);
    }

    if (listing.hostId !== userId) {
      throw new ForbiddenException('You are not authorized to delete this listing.');
    }

    const deleted = await this.listingRepository.softDeleteListing(id);
    if (!deleted) {
      throw new NotFoundException(`Listing with ID ${id} could not be deleted or was not found.`);
    }
  }

  async getAmenities(query: PaginationDTO): Promise<PaginatedResponse<AmenityEntity>> {
    const type = AmenityType.LISTING;
    query = { ...query, filters: { type } };
    const result = await this.amenityRepository.fetchWithPagination(query, ['name', 'slug']);
    result.data = result.data.map((e) => new AmenityResDTO(e)) as any;
    return result;
  }

  async getListingTypes(query: PaginationDTO): Promise<PaginatedResponse<ListingTypeEntity>> {
    const result = await this.listingTypeRepo.fetchWithPagination(query, ['name', 'slug']);
    result.data = result.data.map((e) => new ListingTypeResDTO(e)) as any;
    return result;
  }
}
