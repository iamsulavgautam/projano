import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import { ClientLoginDto } from './dto/client-login.dto';
import { BootstrapAdminDto } from './dto/bootstrap-admin.dto';
import { Public } from './decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('admin/login')
  @HttpCode(HttpStatus.OK)
  adminLogin(@Body() dto: AdminLoginDto) {
    return this.authService.adminLogin(dto);
  }

  @Public()
  @Post('client/login')
  @HttpCode(HttpStatus.OK)
  clientLogin(@Body() dto: ClientLoginDto) {
    return this.authService.clientLogin(dto);
  }

  @Public()
  @Post('admin/bootstrap')
  @HttpCode(HttpStatus.CREATED)
  bootstrap(@Body() dto: BootstrapAdminDto) {
    return this.authService.bootstrapAdmin(dto);
  }
}
