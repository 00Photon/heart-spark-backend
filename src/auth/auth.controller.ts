import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully', type: Object })
  @ApiResponse({ status: 400, description: 'Registration failed' })
  async register(@Body() registerDto: RegisterDto) {
    try {
      return await this.authService.register(registerDto);
    } catch (error) {
      return {
        status: 400,
        message: error.message || 'Registration failed',
        data: [],
      };
    }
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify user with OTP' })
  @ApiResponse({ status: 200, description: 'Account verified successfully', type: Object })
  @ApiResponse({ status: 400, description: 'Verification failed' })
  async verify(@Body() { email, code }: { email: string; code: string }) {
    try {
      return await this.authService.verifyOtp(email, code);
    } catch (error) {
      return {
        status: 400,
        message: error.message || 'Verification failed',
        data: [],
      };
    }
  }

  @Post('login')
  @ApiOperation({ summary: 'Log in a user' })
  @ApiResponse({ status: 200, description: 'Login successful', type: Object })
  @ApiResponse({ status: 400, description: 'Login failed' })
  async login(@Body() { email, password }: { email: string; password: string }) {
    try {
      return await this.authService.login(email, password);
    } catch (error) {
      return {
        status: 400,
        message: error.message || 'Login failed',
        data: [],
      };
    }
  }

  @Post('forgot')
  @ApiOperation({ summary: 'Request password reset OTP' })
  @ApiResponse({ status: 200, description: 'OTP sent successfully', type: Object })
  @ApiResponse({ status: 400, description: 'Forgot password request failed' })
  async forgot(@Body('email') email: string) {
    try {
      return await this.authService.forgotPassword(email);
    } catch (error) {
      return {
        status: 400,
        message: error.message || 'Forgot password request failed',
        data: [],
      };
    }
  }

  @Post('reset')
  @ApiOperation({ summary: 'Reset user password' })
  @ApiResponse({ status: 200, description: 'Password reset successful', type: Object })
  @ApiResponse({ status: 400, description: 'Password reset failed' })
  async reset(@Body() { email, code, newPassword }: { email: string; code: string; newPassword: string }) {
    try {
      return await this.authService.resetPassword(email, code, newPassword);
    } catch (error) {
      return {
        status: 400,
        message: error.message || 'Password reset failed',
        data: [],
      };
    }
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user details' })
  @ApiBearerAuth('access-token')
  @ApiResponse({ status: 200, description: 'User details retrieved successfully', type: Object })
  @ApiResponse({ status: 400, description: 'Unable to retrieve user details' })
  async me(@Request() req) {
    try {
      const userId = req.user.userId;
      return await this.authService.me(userId);
    } catch (error) {
      return {
        status: 400,
        message: error.message || 'Unable to retrieve user details',
        data: [],
      };
    }
  }
}