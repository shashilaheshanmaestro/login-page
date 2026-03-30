import { Controller, Get, Post, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { StoriesService } from './stories.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('stories')
@UseGuards(JwtAuthGuard)
export class StoriesController {
  constructor(private storiesService: StoriesService) {}

  @Post()
  createStory(@Request() req: any, @Body() body: any) {
    return this.storiesService.createStory(req.user._id.toString(), body);
  }

  @Get()
  getStories(@Request() req: any) {
    return this.storiesService.getStories(req.user._id.toString());
  }

  @Post(':id/view')
  viewStory(@Param('id') id: string, @Request() req: any) {
    return this.storiesService.viewStory(id, req.user._id.toString());
  }

  @Delete(':id')
  deleteStory(@Param('id') id: string, @Request() req: any) {
    return this.storiesService.deleteStory(id, req.user._id.toString());
  }
}
