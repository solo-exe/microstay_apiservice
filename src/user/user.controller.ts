import { Body, Controller, Patch } from '@nestjs/common';

import { UserService } from './user.service';
import { SecuredPatchOperation } from 'src/shared/decorators/generic-controller.decorator';
import { UserType } from './types';
import { AllowedUserTypes } from 'src/shared/decorators/roles.decorator';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';
import { UserEntity } from 'src/db/entities/user.entity';
import { UpdateCustomerProfileDTO } from './dto/update-customer-profile.dto';
import { ResponseFormatter } from 'src/helpers';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Patch('customer')
  @SecuredPatchOperation('Update customer profile')
  @AllowedUserTypes(UserType.SELLER, UserType.BUYER)
  async updateCustomerProfile(
    @CurrentUser() user: UserEntity,
    @Body() body: UpdateCustomerProfileDTO,
  ) {
    const data = await this.userService.updateUserProfile(user, body);
    return ResponseFormatter.success('Update Successfull.', data);
  }
}
