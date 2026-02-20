import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { StoresService } from './stores.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtUser } from '../common/decorators/current-user.decorator';
import { StoreQueryDto } from './dto/store-query.dto';

@Controller('stores')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Get()
  @Roles(Role.USER, Role.ADMIN)
  listStoresForUser(@CurrentUser() user: JwtUser, @Query() query: StoreQueryDto) {
    return this.storesService.listForUser(user.sub, query);
  }

  @Get('owner/dashboard')
  @Roles(Role.STORE_OWNER)
  getOwnerDashboard(@CurrentUser() user: JwtUser) {
    return this.storesService.ownerDashboard(user.sub);
  }
}
