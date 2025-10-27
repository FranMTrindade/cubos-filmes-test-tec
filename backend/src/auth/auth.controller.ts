import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { TokenDto } from './dto/token.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

    @Post('login')
    async login(@Body() body: LoginDto) {
    return this.authService.login(body);
}

  @Post('refresh')
  refresh(@Body() body: TokenDto) {
    return this.authService.refresh(body.refresh_token);
  }

  @Post('logout')
  logout() {
    return this.authService.logout();
  }
}
