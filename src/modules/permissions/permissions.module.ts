import { Global, Module } from '@nestjs/common';
import { PermissionResolverService } from './permission-resolver.service';
import { PermissionsController } from './permissions.controller';
import { SessionControlService } from './session-control.service';

@Global()
@Module({
  controllers: [PermissionsController],
  providers: [PermissionResolverService, SessionControlService],
  exports: [PermissionResolverService, SessionControlService],
})
export class PermissionsModule {}
