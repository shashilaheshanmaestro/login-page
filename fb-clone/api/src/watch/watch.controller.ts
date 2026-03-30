import { Controller, Get, Post, Body, UseGuards, Request, Query } from '@nestjs/common';
import { WatchService } from './watch.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('watch')
@UseGuards(JwtAuthGuard)
export class WatchController {
  constructor(private watchService: WatchService) {}

  @Get()
  getVideos(@Query('page') page: string) {
    return this.watchService.getVideos(parseInt(page) || 1);
  }

  @Post()
  uploadVideo(@Request() req: any, @Body() body: any) {
    return this.watchService.uploadVideo(req.user._id.toString(), body);
  }
}
