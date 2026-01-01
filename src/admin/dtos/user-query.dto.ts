import { IntersectionType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationDTO } from 'src/shared/pagination.dto';
import { UserType } from 'src/user/types';

export enum CustomerType {
  buyer = UserType.BUYER,
  agent = UserType.SELLER,
}

export class UserQueryDTO extends IntersectionType(PaginationDTO) {
  @IsOptional()
  @IsEnum(CustomerType)
  type?: CustomerType;
}
