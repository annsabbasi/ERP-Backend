import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SuperAdminOnly } from '../../common/decorators/permissions.decorator';
import type { AuthedUser } from '../../common/crud/tenant-crud.controller';
import { SiteUsersService } from './site-users.service';
import { CreateSiteUserDto, UpdateSiteUserDto } from './dto/site-user.dto';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@SuperAdminOnly()
@Controller('platform/site-users')
export class SiteUsersController {
  constructor(private readonly siteUsers: SiteUsersService) {}

  @Get()
  list() {
    return this.siteUsers.list();
  }

  @Post()
  create(@CurrentUser() user: AuthedUser, @Body() dto: CreateSiteUserDto) {
    return this.siteUsers.create(user.sub, dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: UpdateSiteUserDto,
  ) {
    return this.siteUsers.update(user.sub, id, dto);
  }

  @Post(':id/unlock')
  unlock(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.siteUsers.unlock(user.sub, id);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.siteUsers.remove(user.sub, id);
  }
}
