import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { In } from 'typeorm';

import { VehicleEntity } from '../db/entities/vehicle.entity';
import { AmenityEntity, AmenityType } from '../db/entities/amenity.entity';
import { UserRepository } from '../db/repositories/user.repository';
import { VehicleRepository } from 'src/db/repositories/vehicle.repository';
import { AgentProfileRepository } from 'src/db/repositories/agent-profile.repository';
import { AmenityRepository } from 'src/db/repositories/amentity.repository';
import { VehicleTypeRepository } from 'src/db/repositories/vehicle-type.repository';
import { VehicleTypeEntity } from 'src/db/entities/vehicle-type.entity';
import { ImageEntity, ImageTypeEnum } from 'src/db/entities/image.entity';
import { ImageRepository } from 'src/db/repositories/image.repository';
import { BookingRepository } from 'src/db/repositories/booking.repository';
import { MetaService } from 'src/meta/meta.service';
import { EmailService } from 'src/email/email.service';
import { PaginationDTO } from 'src/shared/pagination.dto';
import { PaginatedResponse } from 'src/db/repositories/base.repository';
import { CreateVehicleDTO, ImageResDTO, VehicleResDTO } from './dto/create-vehicle.dto';
import { VehicleQueryDTO } from '../listing/dto/listing.query.dto';
import { UpdateVehicleDTO } from './dto/update-vehicle.dto';
import { AmenityResDTO } from 'src/listing/dto/get-amenities.dto';
import { VehicleTypeResDTO } from './dto/get-vehicle-type.dto';
import { ResponseDTO, ResponseFormatter } from 'src/helpers';
import { UserProfileDTO } from 'src/auth/auth.dto';
import { SellerProfileType } from 'src/db/entities/agent-profile.entity';

@Injectable()
export class VehicleService {
  constructor(
    private readonly vehicleRepository: VehicleRepository,
    private readonly imageRepository: ImageRepository,
    private readonly vehicleTypeRepo: VehicleTypeRepository,
    private readonly amenityRepository: AmenityRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly userRepository: UserRepository,
    private readonly agentProfileRepo: AgentProfileRepository,
    private readonly metaService: MetaService,
    private readonly emailService: EmailService,
  ) {}

  async createVehicle(
    createVehicleDto: CreateVehicleDTO,
    hostId: number,
  ): Promise<ResponseDTO<VehicleResDTO>> {
    const { amenityIds } = createVehicleDto;

    const host = await this.userRepository.fetchById(hostId);
    if (!host) {
      throw new NotFoundException(`Host with ID ${hostId} not found.`);
    }

    // Require that the seller has created an agent profile (approval not required to create)
    const agentProfile = await this.agentProfileRepo.findByUserId(hostId);
    if (!agentProfile) {
      throw new BadRequestException('Please create an agent profile before creating a vehicle.');
    }

    let amenities: AmenityEntity[] = [];
    if (amenityIds && amenityIds.length > 0) {
      amenities = await this.amenityRepository.findBy({ id: In(amenityIds) });
      if (amenities.length !== amenityIds.length) {
        throw new BadRequestException('One or more amenities not found.');
      }
    }

    const vehicleType = await this.vehicleTypeRepo.fetchById(createVehicleDto.typeId);
    if (!vehicleType) throw new NotFoundException('Invalid vehicle type selected.');

    const vehicleData: Partial<VehicleEntity> = {
      ...createVehicleDto,
      hostId,
      host,
      amenities,
      type: vehicleType,
    };
    const vehicle = await this.vehicleRepository.createVehicle(vehicleData, amenities);

    const { vehicleImages } = createVehicleDto;
    if (vehicleImages && vehicleImages?.length) {
      const newImages: Partial<ImageEntity>[] = vehicleImages.map((e: string) => ({
        imageUrl: e,
        isVisible: true,
        type: ImageTypeEnum.VEHICLE,
        vehicleId: vehicle.id,
      }));
      vehicle.images = await this.imageRepository.save(newImages);
    }

    (vehicle.images as any) = vehicle.images.map((i: any) => new ImageResDTO(i));
    (vehicle.amenities as any) = vehicle.amenities.map((i: any) => new AmenityResDTO(i));
    (vehicle.type as any) = new VehicleTypeResDTO(vehicle.type);

    const response = ResponseFormatter.success(
      'Vehicle created successfully',
      new VehicleResDTO(vehicle as any),
    );

    // Send inspection email if the seller profile is individual
    if (agentProfile.type === SellerProfileType.INDIVIDUAL) {
      const address = this.configInspectionAddress();
      this.emailService
        .sendVehicleInspectionRequest({
          email: host.email,
          firstName: host.firstName || 'User',
          brand: createVehicleDto.brand,
          model: createVehicleDto.model,
          year: createVehicleDto.year,
          colourName: createVehicleDto.colourName,
          plateNumber: createVehicleDto.plateNumber,
          address,
          hostName: [host.firstName, host.lastName].filter(Boolean).join(' '),
          hostEmail: host.email,
          hostPhone: host.phoneNumber,
        })
        .catch(console.error);
    }

    return response;
  }

  private configInspectionAddress(): string {
    // Prefer a configurable definition if present; fall back to env var or hardcoded default
    const envAddress = process.env.VEHICLE_INSPECTION_ADDRESS;
    return envAddress || 'MicroStay Inspection Center, 123 Sample Street, Lagos, Nigeria';
  }

  async browseVehicles(
    query: VehicleQueryDTO,
    forBuyers: boolean = true,
  ): Promise<ResponseDTO<VehicleResDTO[]>> {
    const result = await this.vehicleRepository.findWithFilters(query, forBuyers);
    const data = result.data.map((e: any) => {
      e.images = e.images.map((i: any) => new ImageResDTO(i));
      e.host = new UserProfileDTO(e.host);
      e.amenities = e.amenities.map((i: any) => new AmenityResDTO(i));
      return new VehicleResDTO(e);
    });
    return ResponseFormatter.success('Vehicles retrieved successfully', data, result.meta);
  }

  async findPopularVehicles(): Promise<ResponseDTO<VehicleResDTO[]>> {
    const results = await this.vehicleRepository.findPopularVehicles();
    const data = results.map((e: any) => {
      e.host = new UserProfileDTO(e.host);
      e.amenities = e.amenities.map((i: any) => new AmenityResDTO(i));
      e.images = e.images.map((i: any) => new ImageResDTO(i));
      return new VehicleResDTO(e);
    });
    return ResponseFormatter.success('Popular vehicles retrieved successfully', data);
  }

  async getSingleVehicle(id: number): Promise<ResponseDTO<VehicleResDTO>> {
    const vehicle = await this.vehicleRepository.findVehicleById(id);
    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found.`);
    }
    (vehicle.images as any) = vehicle.images.map((i: any) => new ImageResDTO(i));
    (vehicle.amenities as any) = vehicle.amenities.map((i: any) => new AmenityResDTO(i));
    (vehicle.type as any) = new VehicleTypeResDTO(vehicle.type);
    (vehicle.host as any) = new UserProfileDTO(vehicle.host);
    return ResponseFormatter.success(
      'Vehicle retrieved successfully',
      new VehicleResDTO(vehicle as any),
    );
  }

  async updateVehicle(
    id: number,
    updateVehicleDto: UpdateVehicleDTO,
    userId: number,
  ): Promise<ResponseDTO<VehicleResDTO>> {
    let vehicle = await this.vehicleRepository.findVehicleById(id);
    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found.`);
    }

    if (vehicle.hostId !== userId) {
      throw new ForbiddenException('You are not authorized to update this vehicle.');
    }

    // Validate unit availability updates
    // if (
    //   updateVehicleDto.maxAvailableUnits !== undefined ||
    //   updateVehicleDto.currentAvailableUnits !== undefined
    // ) {
    //   // Get total units currently booked using the booking repository
    //   const bookedUnits = await this.bookingRepository.getTotalBookedUnits(id, BookingType.VEHICLE);

    //   const newMaxUnits = updateVehicleDto.maxAvailableUnits ?? vehicle.maxAvailableUnits;
    //   const newCurrentUnits =
    //     updateVehicleDto.currentAvailableUnits ?? vehicle.currentAvailableUnits;

    //   if (newMaxUnits < bookedUnits) {
    //     throw new BadRequestException(
    //       `Cannot set maxAvailableUnits to ${newMaxUnits}. There are already ${bookedUnits} units booked.`,
    //     );
    //   }

    //   if (newCurrentUnits < bookedUnits) {
    //     throw new BadRequestException(
    //       `Cannot set currentAvailableUnits to ${newCurrentUnits}. There are already ${bookedUnits} units booked.`,
    //     );
    //   }

    //   if (newCurrentUnits > newMaxUnits) {
    //     throw new BadRequestException(
    //       `currentAvailableUnits (${newCurrentUnits}) cannot exceed maxAvailableUnits (${newMaxUnits})`,
    //     );
    //   }
    // }

    let amenitiesToSet: AmenityEntity[] | null = null; // null means don't touch amenities

    if (updateVehicleDto.amenityIds !== undefined) {
      // if amenityIds is part of the DTO (even if empty array)
      if (updateVehicleDto.amenityIds.length > 0) {
        amenitiesToSet = await this.amenityRepository.findBy({
          id: In(updateVehicleDto.amenityIds),
        });
        if (amenitiesToSet.length !== updateVehicleDto.amenityIds.length) {
          throw new BadRequestException('One or more amenities not found for update.');
        }
      } else {
        amenitiesToSet = []; // Clear amenities
      }
    }

    const restOfUpdateDto = { ...updateVehicleDto };
    delete restOfUpdateDto.amenityIds;

    vehicle = await this.vehicleRepository.updateVehicle(id, restOfUpdateDto, amenitiesToSet);
    if (!vehicle)
      throw new NotFoundException(`Vehicle with ID ${id} could not be updated or was not found.`);
    (vehicle.host as any) = new UserProfileDTO(vehicle.host);
    (vehicle.images as any) = vehicle.images.map((i: any) => new ImageResDTO(i));
    (vehicle.amenities as any) = vehicle.amenities.map((i: any) => new AmenityResDTO(i));
    (vehicle.type as any) = new VehicleTypeResDTO(vehicle.type);

    return ResponseFormatter.success(
      'Vehicle updated successfully',
      new VehicleResDTO(vehicle as any),
    );
  }

  async removeVehicle(id: number, userId: number): Promise<void> {
    const vehicle = await this.vehicleRepository.findVehicleById(id);
    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found.`);
    }

    if (vehicle.hostId !== userId) {
      throw new ForbiddenException('You are not authorized to delete this vehicle.');
    }

    const deleted = await this.vehicleRepository.softDeleteVehicle(id);
    if (!deleted) {
      throw new NotFoundException(`Vehicle with ID ${id} could not be deleted or was not found.`);
    }
  }

  async getAmenities(query: PaginationDTO): Promise<PaginatedResponse<AmenityEntity>> {
    const type = AmenityType.VEHICLE;
    query = { ...query, filters: { type } };
    const result = await this.amenityRepository.fetchWithPagination(query, ['name', 'slug']);
    result.data = result.data.map((e) => new AmenityResDTO(e)) as any;
    return result;
  }

  async getVehicleTypes(query: PaginationDTO): Promise<PaginatedResponse<VehicleTypeEntity>> {
    const result = await this.vehicleTypeRepo.fetchWithPagination(query, ['name', 'slug']);
    result.data = result.data.map((e) => new VehicleTypeResDTO(e)) as any;
    return result;
  }
}
