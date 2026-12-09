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
import { TenantCrudController } from '../../../common/crud/tenant-crud.controller';
import type { AuthedUser } from '../../../common/crud/tenant-crud.controller';
import { resolveCompanyId } from '../../../common/tenancy/resolve-company-id';
import { LAYOUT_FIELDS, DEFAULT_LAYOUT } from './print-layout.format';
import { ServerPrintService } from './server-print.service';
import { UserDefaultsService } from '../administration.services';
import * as S from './setup.services';
import * as Dto from './setup.dto';

// ─── FREIGHT ─────────────────────────────────────────────────────────────────
@ApiTags('Administration — Freight')
@RequireModule('administration')
@Controller('administration/freight')
export class FreightChargesController extends TenantCrudController({
  permissionResource: 'administration.freight',
  label: 'freight charges',
  createDto: Dto.CreateFreightChargeDto,
  updateDto: Dto.UpdateFreightChargeDto,
}) {
  constructor(protected readonly service: S.FreightChargesService) {
    super();
  }
}

// ─── REFERENCE FIELD LINKS ───────────────────────────────────────────────────
@ApiTags('Administration — Reference Field Links')
@RequireModule('administration')
@Controller('administration/reference-field-links')
export class ReferenceFieldLinksController extends TenantCrudController({
  permissionResource: 'administration.reference_field_link',
  label: 'reference field links',
  createDto: Dto.CreateReferenceFieldLinkDto,
  updateDto: Dto.UpdateReferenceFieldLinkDto,
}) {
  constructor(protected readonly service: S.ReferenceFieldLinksService) {
    super();
  }
}

/**
 * Used from the document windows themselves, so it asks for no Administration
 * access; the service checks the user may view the linked document type.
 */
@ApiTags('Reference Field Links')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('reference-links')
export class ReferenceLinkResolveController {
  constructor(private readonly service: S.ReferenceFieldLinksService) {}

  @ApiOperation({ summary: 'Documents a reference value points at' })
  @Get('resolve')
  resolve(
    @CurrentUser() user: AuthedUser,
    @Query('documentType') documentType: string,
    @Query('referenceField') referenceField: string,
    @Query('value') value: string,
  ) {
    return this.service.resolve(
      resolveCompanyId(user),
      user,
      documentType ?? '',
      referenceField ?? '',
      value ?? '',
    );
  }
}

// ─── PRINT LAYOUTS ───────────────────────────────────────────────────────────
@ApiTags('Administration — Report and Layout Manager')
@RequireModule('administration')
@Controller('administration/print-layouts')
export class PrintLayoutsController extends TenantCrudController({
  permissionResource: 'administration.print_layout',
  label: 'print layouts',
  createDto: Dto.CreatePrintLayoutDto,
  updateDto: Dto.UpdatePrintLayoutDto,
}) {
  constructor(protected readonly service: S.PrintLayoutsService) {
    super();
  }

  @ApiOperation({
    summary: 'The fields a layout can place, and the built-in layout',
  })
  @RequirePermission('administration.print_layout.view')
  @Get('format')
  format() {
    return { fields: LAYOUT_FIELDS, defaultLayout: DEFAULT_LAYOUT };
  }

  @ApiOperation({ summary: 'Render a layout against a sample document' })
  @RequirePermission('administration.print_layout.view')
  @Post('preview')
  preview(
    @CurrentUser() user: AuthedUser,
    @Body() dto: Dto.PreviewPrintLayoutDto,
  ) {
    return this.service.preview(user.companyId as string, dto.definition);
  }

  @ApiOperation({ summary: 'Duplicate Layout Template' })
  @RequirePermission('administration.print_layout.create')
  @Post(':id/duplicate')
  duplicate(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: Dto.DuplicatePrintLayoutDto,
  ) {
    return this.service.duplicate(
      user.companyId as string,
      id,
      dto.name,
      dto.documentType,
    );
  }

  @ApiOperation({
    summary: 'Make a layout my own default for its document type',
  })
  @RequirePermission('administration.print_layout.view')
  @Put(':id/my-default')
  myDefault(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.service.setMyDefault(user.companyId as string, user.sub, id);
  }
}

// ─── SERVER PRINT CONFIGURATION ──────────────────────────────────────────────
@ApiTags('Administration — Server Print Configuration')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('administration')
@Controller('administration/server-print')
export class ServerPrintController {
  constructor(private readonly service: ServerPrintService) {}

  @ApiOperation({
    summary: 'Mail server settings (the password is never returned)',
  })
  @RequirePermission('administration.server_print.view')
  @Get()
  get(@CurrentUser() user: AuthedUser) {
    return this.service.get(resolveCompanyId(user));
  }

  @ApiOperation({ summary: 'Save mail server settings' })
  @RequirePermission('administration.server_print.update')
  @Put()
  save(@CurrentUser() user: AuthedUser, @Body() dto: Dto.SaveServerPrintDto) {
    return this.service.save(resolveCompanyId(user), user.sub, dto);
  }

  @ApiOperation({ summary: 'Send a test message' })
  @RequirePermission('administration.server_print.update')
  @Post('test')
  test(@CurrentUser() user: AuthedUser, @Body() dto: Dto.TestEmailDto) {
    return this.service.sendTest(resolveCompanyId(user), user.sub, dto.to);
  }
}

// ─── EXPORT FORMATS ──────────────────────────────────────────────────────────
@ApiTags('Administration — Electronic File Manager')
@RequireModule('administration')
@Controller('administration/export-formats')
export class ExportFormatsController extends TenantCrudController({
  permissionResource: 'administration.export_format',
  label: 'export formats',
  createDto: Dto.CreateExportFormatDto,
  updateDto: Dto.UpdateExportFormatDto,
}) {
  constructor(protected readonly service: S.ExportFormatsService) {
    super();
  }

  @ApiOperation({ summary: 'What an export column can be filled from' })
  @RequirePermission('administration.export_format.view')
  @Get('sources')
  sources() {
    return {
      documentFields: LAYOUT_FIELDS,
      lineColumns: 'line.<n>, the n-th column of the document lines (from 0)',
    };
  }
}

// ─── UI CONFIGURATION TEMPLATES ──────────────────────────────────────────────
@ApiTags('Administration — UI Configuration Template')
@RequireModule('administration')
@Controller('administration/ui-templates')
export class UiTemplatesController extends TenantCrudController({
  permissionResource: 'administration.ui_template',
  label: 'UI configuration templates',
  createDto: Dto.CreateUiTemplateDto,
  updateDto: Dto.UpdateUiTemplateDto,
}) {
  constructor(protected readonly service: S.UiTemplatesService) {
    super();
  }

  @ApiOperation({ summary: 'Windows that apply a template' })
  @RequirePermission('administration.ui_template.view')
  @Get('windows')
  windows() {
    return S.UI_TEMPLATE_WINDOWS;
  }

  @ApiOperation({ summary: 'Assign the template to users and groups' })
  @RequirePermission('administration.ui_template.update')
  @Put(':id/assignments')
  assign(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: Dto.AssignUiTemplateDto,
  ) {
    return this.service.assign(user.companyId as string, id, dto);
  }
}

// ─── PROCESS CHECKLIST TEMPLATES ─────────────────────────────────────────────
@ApiTags('Administration — Process Checklist Template')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('administration')
@Controller('administration/checklist-templates')
export class ChecklistTemplatesController {
  constructor(private readonly service: S.ChecklistTemplatesService) {}

  @RequirePermission('administration.checklist_template.view')
  @Get()
  list(@CurrentUser() user: AuthedUser) {
    return this.service.list(resolveCompanyId(user));
  }

  @RequirePermission('administration.checklist_template.view')
  @Get(':id')
  findOne(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.service.findOne(resolveCompanyId(user), id);
  }

  @RequirePermission('administration.checklist_template.create')
  @Post()
  create(
    @CurrentUser() user: AuthedUser,
    @Body() dto: Dto.CreateChecklistTemplateDto,
  ) {
    return this.service.create(resolveCompanyId(user), dto);
  }

  @RequirePermission('administration.checklist_template.update')
  @Put(':id')
  update(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body() dto: Dto.UpdateChecklistTemplateDto,
  ) {
    return this.service.update(resolveCompanyId(user), id, dto);
  }

  @RequirePermission('administration.checklist_template.delete')
  @Delete(':id')
  remove(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.service.remove(resolveCompanyId(user), id);
  }
}

// ─── THE SIGNED-IN USER: PREFERENCES, UI TEMPLATE, DASHBOARDS ────────────────
@ApiTags('Me')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('me')
export class MeController {
  constructor(
    private readonly preferences: S.UserPreferencesService,
    private readonly uiTemplates: S.UiTemplatesService,
    private readonly dashboards: S.DashboardsService,
    private readonly userDefaults: UserDefaultsService,
  ) {}

  @ApiOperation({ summary: 'The user defaults assigned to me' })
  @Get('defaults')
  async myDefaults(@CurrentUser() user: AuthedUser) {
    if (!user.companyId || user.isSuperAdmin)
      return { groupName: null, defaults: {} };
    const mine = await this.userDefaults.forUser(user.companyId, user.sub);
    return { groupName: mine.groupName, defaults: mine.defaults };
  }

  @ApiOperation({
    summary:
      'One of my preferences (menuStructure, cockpit, printLayout.<type>)',
  })
  @Get('preferences/:key')
  getPreference(@CurrentUser() user: AuthedUser, @Param('key') key: string) {
    return this.preferences.get(user.sub, user.companyId ?? null, key);
  }

  @ApiOperation({ summary: 'Save one of my preferences' })
  @Put('preferences/:key')
  savePreference(
    @CurrentUser() user: AuthedUser,
    @Param('key') key: string,
    @Body() dto: Dto.SavePreferenceDto,
  ) {
    return this.preferences.save(
      user.sub,
      user.companyId ?? null,
      key,
      dto.value,
    );
  }

  @ApiOperation({ summary: 'Reset one of my preferences' })
  @Delete('preferences/:key')
  removePreference(@CurrentUser() user: AuthedUser, @Param('key') key: string) {
    return this.preferences.remove(user.sub, user.companyId ?? null, key);
  }

  @ApiOperation({ summary: 'The UI configuration template that applies to me' })
  @Get('ui-configuration')
  uiConfiguration(@CurrentUser() user: AuthedUser) {
    if (!user.companyId)
      return { template: null, windows: S.UI_TEMPLATE_WINDOWS };
    return this.uiTemplates.forUser(user.companyId, user.sub);
  }

  @ApiOperation({
    summary: 'Dashboards I can open, with the company dashboard parameters',
  })
  @Get('dashboards')
  myDashboards(@CurrentUser() user: AuthedUser) {
    if (!user.companyId) return { parameters: {}, dashboards: [] };
    return this.dashboards.list(user.companyId, user);
  }
}
