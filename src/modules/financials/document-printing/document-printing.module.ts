import { Module } from '@nestjs/common';
import { DocumentPrintingService } from './document-printing.service';

@Module({
  providers: [DocumentPrintingService],
  exports: [DocumentPrintingService],
})
export class DocumentPrintingModule {}
