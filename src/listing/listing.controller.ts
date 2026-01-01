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
import { ApiTags, ApiParam, ApiQuery } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import { ListingService } from './listing.service';
import { CurrentUser } from '../shared/decorators/current-user.decorator';
import { UserEntity } from '../db/entities/user.entity';
import { StayDurationTypeEnum } from '../db/entities/listing.entity';
import { ResponseFormatter, ResponseDTO } from '../helpers';
import {
  SecuredDeleteOperation,
  SecuredGetOperation,
  SecuredPatchOperation,
  SecuredPostOperation,
  SwaggerPaginationDecorator,
} from 'src/shared/decorators/generic-controller.decorator';
import { SwaggerListingFilterDecorator } from './dto/llisting.decorators';
import { AllowedUserTypes } from 'src/shared/decorators/roles.decorator';
import { UserType } from 'src/user/types';
import { PaginationDTO } from 'src/shared/pagination.dto';
import { CreateListingDTO, ListingResDTO } from './dto/create-listing.dto';
import { ListingTypeResDTO } from './dto/get-listing-type.dto';
import { AmenityResDTO } from './dto/get-amenities.dto';
import { UpdateListingDTO } from './dto/update-listing.dto';
import { ListingsQueryDTO, StayDurationQueryDTO } from './dto/listing.query.dto';

@ApiTags('Listings')
@Controller('listings')
export class ListingController {
  constructor(private readonly listingService: ListingService) {}

  @Throttle({ createListing: { limit: 1, ttl: 1.2 } })
  @Post()
  @SecuredPostOperation(
    'Create a new listing',
    'The listing has been successfully created.',
    ListingResDTO,
  )
  @AllowedUserTypes(UserType.SELLER)
  async create(
    @Body() createListingDto: CreateListingDTO,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<ListingResDTO>> {
    const result = await this.listingService.createListing(createListingDto, user.id);
    return result;
  }

  @Get()
  @SecuredGetOperation('Get listings', 'Success', Array<ListingResDTO>, false)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  @SwaggerListingFilterDecorator()
  async findAll(@Query() query: ListingsQueryDTO): Promise<ResponseDTO<ListingResDTO[]>> {
    console.log(query);
    const result = await this.listingService.browseListings(query);
    return result;
  }

  @Get('popular')
  @SecuredGetOperation('Get popular listings', 'Success', Array<ListingResDTO>, false)
  @ApiQuery({
    name: 'stayDurationType',
    required: false,
    enum: StayDurationTypeEnum,
    description: 'Filter by stay duration type',
  })
  async getPopularListings(
    @Query() query: StayDurationQueryDTO,
  ): Promise<ResponseDTO<ListingResDTO[]>> {
    const result = await this.listingService.findPopularListings(query);
    return result;
  }

  @Get('types')
  @SecuredGetOperation('Get listing Types', undefined, ListingTypeResDTO, false)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAllListingTypes(
    @Query() query: PaginationDTO,
  ): Promise<ResponseDTO<ListingTypeResDTO[]>> {
    const result = await this.listingService.getListingTypes(query);
    const { data, meta } = result;
    return ResponseFormatter.success('Listings retrieved successfully', data, meta);
  }

  @Get('amenities')
  @SecuredGetOperation('Get amenities', 'Success', AmenityResDTO, false)
  @SwaggerPaginationDecorator({ sortBy: true, sortOrder: true })
  async findAllAmenities(@Query() query: PaginationDTO): Promise<ResponseDTO<AmenityResDTO[]>> {
    const result = await this.listingService.getAmenities(query);
    const { data, meta } = result;
    return ResponseFormatter.success('Success', data, meta);
  }

  @Get(':id')
  @SecuredGetOperation('Get listing', 'Success', ListingResDTO, false, [
    { name: 'id', description: 'ID of the listing to fetch' },
  ])
  async getListing(@Param('id', ParseIntPipe) id: number): Promise<ResponseDTO<ListingResDTO>> {
    const result = await this.listingService.getSingleListing(id);
    return result;
  }

  @Patch(':id')
  @SecuredPatchOperation(
    'Update an existing listing',
    'The listing has been successfully updated.',
    ListingResDTO,
    true,
    [{ name: 'id', description: 'ID of the listing to update' }],
  )
  async update(
    @Body() body: UpdateListingDTO,
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<ListingResDTO>> {
    const result = await this.listingService.updateListing(id, body, user.id);
    return result;
  }

  @Delete(':id')
  @SecuredDeleteOperation(
    'Delete an existing listing',
    'Listing deleted successfully',
    true,
    undefined,
    [{ name: 'id', description: 'ID of the listing to delete' }],
  )
  @AllowedUserTypes(UserType.SELLER)
  @ApiParam({
    name: 'id',
    required: true,
    type: Number,
    description: 'ID of the listing to delete',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<ResponseDTO<null>> {
    await this.listingService.removeListing(id, user.id);
    return ResponseFormatter.success('Listing deleted successfully', null);
  }
}
