import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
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
import { AuthorizationsService } from './authorizations.service';
import {
  AuthorizationSubjectQueryDto,
  CopyOverridesDto,
  CreateCustomAuthorizationDto,
  SaveOverridesDto,
  UpdateCustomAuthorizationDto,
} from './authorizations.dto';

@ApiTags('Administration — Authorizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('administration')
@Controller('administration/authorizations')
export class AuthorizationsController {
  constructor(private readonly authorizations: AuthorizationsService) {}

  @ApiOperation({
    summary: 'General Authorizations tree for one user or user group',
  })
  @RequirePermission('administration.authorization.view')
  @Get('tree')
  tree(
    @CurrentUser() user: AuthedUser,
    @Query() query: AuthorizationSubjectQueryDto,
  ) {
    return this.authorizations.tree(resolveCompanyId(user), user, {
      subjectType: query.subjectType,
      subjectId: query.subjectId,
    });
  }

  @ApiOperation({
    summary: 'Save General Authorizations rows for one user or user group',
  })
  @RequirePermission('administration.authorization.update')
  @Put('overrides')
  save(@CurrentUser() user: AuthedUser, @Body() dto: SaveOverridesDto) {
    return this.authorizations.saveOverrides(resolveCompanyId(user), user, dto);
  }

  @ApiOperation({
    summary:
      "Copy one user's or group's General Authorizations rows to another",
  })
  @RequirePermission('administration.authorization.update')
  @Post('copy')
  copy(@CurrentUser() user: AuthedUser, @Body() dto: CopyOverridesDto) {
    return this.authorizations.copyOverrides(resolveCompanyId(user), user, dto);
  }

  @ApiOperation({ summary: 'Additional authorizations' })
  @RequirePermission('administration.authorization.view')
  @Get('custom')
  listCustom(@CurrentUser() user: AuthedUser) {
    return this.authorizations.listCustom(resolveCompanyId(user));
  }

  @ApiOperation({ summary: 'Create an additional authorization' })
  @RequirePermission('administration.authorization.create')
  @Post('custom')
  createCustom(
    @CurrentUser() user: AuthedUser,
    @Body() dto: CreateCustomAuthorizationDto,
  ) {
    return this.authorizations.createCustom(resolveCompanyId(user), user, dto);
  }

  @ApiOperation({ summary: 'Update an additional authorization' })
  @RequirePermission('administration.authorization.update')
  @Put('custom/:id')
  updateCustom(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: UpdateCustomAuthorizationDto,
  ) {
    return this.authorizations.updateCustom(
      resolveCompanyId(user),
      user,
      id,
      dto,
    );
  }

  @ApiOperation({ summary: 'Delete an additional authorization and its rows' })
  @RequirePermission('administration.authorization.delete')
  @Delete('custom/:id')
  removeCustom(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.authorizations.removeCustom(resolveCompanyId(user), user, id);
  }
}
