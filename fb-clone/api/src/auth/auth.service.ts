import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../users/user.schema';
import { RegisterDto, LoginDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.userModel.findOne({ email: dto.email });
    if (existing) throw new ConflictException('Email already in use');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const avatarIndex = Math.floor(Math.random() * 70) + 1;
    
    const user = await this.userModel.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      passwordHash,
      avatar: `https://i.pravatar.cc/150?img=${avatarIndex}`,
      coverPhoto: `https://picsum.photos/seed/${dto.email}/1200/300`,
    });

    const token = this.jwtService.sign({ sub: user._id, email: user.email });
    const { passwordHash: _, ...userObj } = user.toObject();
    
    return { token, user: userObj };
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    await this.userModel.findByIdAndUpdate(user._id, { lastSeen: new Date() });

    const token = this.jwtService.sign({ sub: user._id, email: user.email });
    const { passwordHash: _, ...userObj } = user.toObject();
    
    return { token, user: userObj };
  }

  async getMe(userId: string) {
    return this.userModel.findById(userId).select('-passwordHash');
  }
}
