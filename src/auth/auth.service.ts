import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as nodemailer from 'nodemailer';
import * as otpGenerator from 'otp-generator';
import { ConfigService } from '@nestjs/config';
import { RegisterDto } from './dto/register.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  private transporter;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
    private jwtService: JwtService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('MAIL_HOST'),
      port: parseInt(this.configService.get<string>('MAIL_PORT') ?? '587', 10),
      secure: false, // Use TLS (MAIL_ENCRYPTION=tls)
      auth: {
        user: this.configService.get<string>('MAIL_USERNAME'),
        pass: this.configService.get<string>('MAIL_PASSWORD'),
      },
    });
  }

  async register(registerDto: RegisterDto) {
    const { email, password, fullName, zodiacSign, gender, dob, interests } = registerDto;
    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) throw new BadRequestException('Email already registered');

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        zodiacSign,
        gender,
        dob: dob ? new Date(dob + 'T00:00:00Z') : null,
        interests,
      },
    });

    const code = otpGenerator.generate(6, { upperCase: false, specialChars: false });
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry
    await this.prisma.oTP.create({
      data: { userId: user.id, code, expiresAt },
    });

    await this.sendOtpEmail(email, code);
    return {
      status: 201,
      message: 'Registration successful. Check your email for verification.',
      data: [],
    };
  }

  async verifyOtp(email: string, code: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new BadRequestException('User not found');

    const otp = await this.prisma.oTP.findFirst({
      where: { userId: user.id, code, expiresAt: { gt: new Date() } },
    });
    if (!otp) throw new BadRequestException('Invalid or expired OTP');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true },
    });
    await this.prisma.oTP.delete({ where: { id: otp.id } });

    await this.sendWelcomeEmail(email);
    return {
      status: 200,
      message: 'Account verified successfully!',
      data: [],
    };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new BadRequestException('Invalid credentials');
    }
    if (!user.isVerified) throw new BadRequestException('Please verify your email');

    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      status: 200,
      message: 'Login successful',
      data: [{ access_token: this.jwtService.sign(payload) }],
    };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new BadRequestException('User not found');

    const code = otpGenerator.generate(6, { upperCase: false, specialChars: false });
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry
    await this.prisma.oTP.create({
      data: { userId: user.id, code, expiresAt },
    });

    await this.sendOtpEmail(email, code);
    return {
      status: 200,
      message: 'Password reset OTP sent to your email.',
      data: [],
    };
  }

  async resetPassword(email: string, code: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new BadRequestException('User not found');

    const otp = await this.prisma.oTP.findFirst({
      where: { userId: user.id, code, expiresAt: { gt: new Date() } },
    });
    if (!otp) throw new BadRequestException('Invalid or expired OTP');

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });
    await this.prisma.oTP.delete({ where: { id: otp.id } });

    return {
      status: 200,
      message: 'Password reset successful.',
      data: [],
    };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');

    return {
      status: 200,
      message: 'User details retrieved successfully',
      data: [{
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        zodiacSign: user.zodiacSign,
        gender: user.gender,
        dob: user.dob,
        interests: user.interests,
        phone: user.phone,
        isVerified: user.isVerified,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      }],
    };
  }

  private async sendOtpEmail(email: string, code: string) {
    await this.transporter.sendMail({
      from: this.configService.get<string>('MAIL_FROM_ADDRESS'),
      to: email,
      subject: 'Verify Your Email',
      text: `Your verification code is ${code}. It expires in 10 minutes.`,
    });
  }

  private async sendWelcomeEmail(email: string) {
    await this.transporter.sendMail({
      from: this.configService.get<string>('MAIL_FROM_ADDRESS'),
      to: email,
      subject: 'Welcome to Heart Spark!',
      text: 'Thank you for joining Heart Spark. Start discovering your cosmic match!',
    });
  }
}