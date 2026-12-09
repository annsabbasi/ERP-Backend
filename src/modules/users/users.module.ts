import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { SiteUsersService } from './site-users.service';
import { SiteUsersController } from './site-users.controller';
import { AdministrationModule } from '../administration/administration.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  // Creating a user with modules raises grant requests rather than writing
  // access directly, so the gate lives in one place regardless of which screen
  // the access was asked for from.
  imports: [AdministrationModule, AuthModule],
  controllers: [UsersController, SiteUsersController],
  providers: [UsersService, SiteUsersService],
  exports: [UsersService],
})
export class UsersModule {}
