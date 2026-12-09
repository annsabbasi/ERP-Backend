import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { ModuleAccessGuard } from '../../../common/guards/module-access.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequirePermission } from '../../../common/decorators/permissions.decorator';
import { RequireModule } from '../../../common/decorators/module-access.decorator';
import type { AuthedUser } from '../../../common/crud/tenant-crud.controller';
import { resolveCompanyId } from '../../../common/tenancy/resolve-company-id';
import { PasswordAdministrationService } from './password-administration.service';
import { SavePasswordPolicyDto } from './password-administration.dto';

@ApiTags('Administration — Password Administration')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('administration')
@Controller('administration/password-administration')
export class PasswordAdministrationController {
  constructor(private readonly service: PasswordAdministrationService) {}

  @ApiOperation({ summary: 'The company password policy' })
  @RequirePermission('administration.security.view')
  @Get('policy')
  getPolicy(@CurrentUser() user: AuthedUser) {
    return this.service.getPolicy(resolveCompanyId(user));
  }

  @ApiOperation({ summary: 'Save the company password policy' })
  @RequirePermission('administration.security.update')
  @Put('policy')
  savePolicy(
    @CurrentUser() user: AuthedUser,
    @Body() dto: SavePasswordPolicyDto,
  ) {
    return this.service.savePolicy(resolveCompanyId(user), user, dto);
  }

  @ApiOperation({ summary: 'Users locked out after failed sign-ins' })
  @RequirePermission('administration.security.view')
  @Get('locked-users')
  locked(@CurrentUser() user: AuthedUser) {
    return this.service.lockedUsers(resolveCompanyId(user));
  }

  @ApiOperation({ summary: 'Unlock a user' })
  @RequirePermission('administration.security.update')
  @Post('users/:id/unlock')
  unlock(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.service.unlock(resolveCompanyId(user), user, id);
  }
}
