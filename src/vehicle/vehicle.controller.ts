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

import { VehicleService } from './vehicle.service';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import { UserEntity } from '../db/entities/user.entity';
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
import { CreateVehicleDTO, VehicleResDTO } from './dto/create-vehicle.dto';
import { VehicleTypeResDTO } from './dto/get-vehicle-type.dto';
import { AmenityResDTO } from 'src/listing/dto/get-amenities.dto';
import { UpdateVehicleDTO } from './dto/update-vehicle.dto';
import { VehicleQueryDTO } from '../listing/dto/listing.query.dto';

@ApiTags('Vehicles')
@Controller('vehicles')
export class VehicleController {
  constructor(private readonly vehicleService: VehicleService) {}

  @Post()
  @Throttle({ createVehicle: { limit: 1, ttl: 1.2 } })
  @SecuredPostOperation(
    'Create a new vehicle',
    'The vehicle has been successfully created.',
    VehicleResDTO,
  )
  @AllowedUserTypes(UserType.SELLER)
  async create(
    @Body() createVehicleDto: CreateVehicleDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<VehicleResDTO>> {
    const result = await this.vehicleService.createVehicle(createVehicleDto, user.id);
    return result;
  }

  @Get()
  @SecuredGetOperation('Get vehicles', 'Success', Array<VehicleResDTO>, false)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAll(
    @Query() query: VehicleQueryDTO,
    @CurrentUser() user?: UserEntity,
  ): Promise<ResponseDTO<VehicleResDTO[]>> {
    // If user is not authenticated or is a buyer, apply approval filtering
    const forBuyers = !user || user.type !== UserType.SELLER;
    const result = await this.vehicleService.browseVehicles(query, forBuyers);
    return result;
  }

  @Get('popular')
  @SecuredGetOperation('Get popular vehicles', 'Success', Array<VehicleResDTO>, false)
  async getPopularVehicles(): Promise<ResponseDTO<VehicleResDTO[]>> {
    const result = await this.vehicleService.findPopularVehicles();
    return result;
  }

  @Get('types')
  @SecuredGetOperation('Get vehicle types', undefined, VehicleTypeResDTO, false)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAllVehicleTypes(
    @Query() query: PaginationDTO,
  ): Promise<ResponseDTO<VehicleTypeResDTO[]>> {
    const result = await this.vehicleService.getVehicleTypes(query);
    const { data, meta } = result;
    return ResponseFormatter.success('Vehicle types retrieved successfully', data, meta);
  }

  @Get('amenities')
  @SecuredGetOperation('Get vehicle amenities', 'Success', AmenityResDTO, false)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAllAmenities(@Query() query: PaginationDTO): Promise<ResponseDTO<AmenityResDTO[]>> {
    const result = await this.vehicleService.getAmenities(query);
    const { data, meta } = result;
    return ResponseFormatter.success('Success', data, meta);
  }

  @Get(':id')
  @SecuredGetOperation('Get vehicle', 'Success', VehicleResDTO, false, [
    { name: 'id', description: 'ID of the vehicle to fetch' },
  ])
  async getVehicle(@Param('id', ParseIntPipe) id: number): Promise<ResponseDTO<VehicleResDTO>> {
    const result = await this.vehicleService.getSingleVehicle(id);
    return result;
  }

  @Patch(':id')
  @SecuredPatchOperation(
    'Update an existing vehicle',
    'The vehicle has been successfully updated.',
    VehicleResDTO,
    true,
    [{ name: 'id', description: 'ID of the vehicle to update' }],
  )
  async update(
    @Body() body: UpdateVehicleDTO,
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<VehicleResDTO>> {
    const result = await this.vehicleService.updateVehicle(id, body, user.id);
    return result;
  }

  @Delete(':id')
  @SecuredDeleteOperation(
    'Delete an existing vehicle',
    'Vehicle deleted successfully',
    true,
    undefined,
    [{ name: 'id', description: 'ID of the vehicle to delete' }],
  )
  @AllowedUserTypes(UserType.SELLER)
  @ApiParam({
    name: 'id',
    required: true,
    type: Number,
    description: 'ID of the vehicle to delete',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<null>> {
    await this.vehicleService.removeVehicle(id, user.id);
    return ResponseFormatter.success('Vehicle deleted successfully', null);
  }
}
