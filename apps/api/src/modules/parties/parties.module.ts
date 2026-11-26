import { Module } from '@nestjs/common';
import { PartiesController } from './parties.controller';
import { PartiesService } from './parties.service';
import { PartySecrets } from './party-secrets';

/** Parties (core.parties, Part 06 §6.2.1): replaces the old build's Business Partners. */
@Module({
  controllers: [PartiesController],
  providers: [PartiesService, PartySecrets],
})
export class PartiesModule {}
