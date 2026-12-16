import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { ModuleAccessGuard } from '../../../common/guards/module-access.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequireModule } from '../../../common/decorators/module-access.decorator';
import type { AuthedUser } from '../../../common/crud/tenant-crud.controller';
import { DocumentPrintingService } from '../../financials/document-printing/document-printing.service';
import {
  DocumentPrintingSearchDto,
  DocumentPrintingSelectionDto,
  EmailDocumentsDto,
  MarkDocumentOutputDto,
} from '../../financials/document-printing/document-printing.dto';

@ApiTags('Inventory — Document Printing')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard, ModuleAccessGuard)
@RequireModule('inventory')
@Controller('inventory/document-printing')
export class InventoryDocumentPrintingController {
  constructor(private readonly service: DocumentPrintingService) {}

  @ApiOperation({
    summary:
      'Inventory document types, series, BP groups and print preferences',
  })
  @Get('lookups')
  lookups(@CurrentUser() user: AuthedUser) {
    return this.service.lookups(user, 'inventory');
  }

  @ApiOperation({ summary: 'Inventory documents matching the Selection Criteria' })
  @HttpCode(200)
  @Post('search')
  search(
    @CurrentUser() user: AuthedUser,
    @Body() dto: DocumentPrintingSearchDto,
  ) {
    return this.service.search(user, dto, 'inventory');
  }

  @ApiOperation({ summary: 'The selected inventory documents, ready to print' })
  @HttpCode(200)
  @Post('documents')
  documents(
    @CurrentUser() user: AuthedUser,
    @Body() dto: DocumentPrintingSelectionDto,
  ) {
    return this.service.documents(user, dto.documentType, dto.ids, 'inventory');
  }

  @ApiOperation({ summary: 'Mark inventory documents as printed or e-mailed' })
  @HttpCode(200)
  @Post('mark')
  mark(@CurrentUser() user: AuthedUser, @Body() dto: MarkDocumentOutputDto) {
    return this.service.mark(
      user,
      dto.documentType,
      dto.ids,
      dto.output,
      'inventory',
    );
  }

  @ApiOperation({ summary: 'E-mail inventory documents to their partners' })
  @HttpCode(200)
  @Post('email')
  email(@CurrentUser() user: AuthedUser, @Body() dto: EmailDocumentsDto) {
    return this.service.email(user, dto, 'inventory');
  }
}
