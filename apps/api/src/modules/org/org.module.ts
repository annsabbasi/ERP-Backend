import { Module } from '@nestjs/common';
import { Records } from '../../common/records';
import { CostCentresController, DepartmentsController } from './org.controller';
import { OrgService } from './org.service';

/** Organization (core.org, Part 04 §4.7): departments with their head, and cost centres. */
@Module({
  controllers: [DepartmentsController, CostCentresController],
  providers: [OrgService, Records],
  exports: [OrgService],
})
export class OrgModule {}
