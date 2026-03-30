import {
  Controller, Get, Post, Delete, Param, Body, UseGuards, Request, Query
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('posts')
@UseGuards(JwtAuthGuard)
export class PostsController {
  constructor(private postsService: PostsService) {}

  @Post()
  createPost(@Request() req: any, @Body() body: any) {
    return this.postsService.createPost(req.user._id.toString(), body);
  }

  @Get('feed')
  getFeed(@Request() req: any, @Query('page') page: string) {
    return this.postsService.getFeed(req.user._id.toString(), parseInt(page) || 1);
  }

  @Get('public')
  getPublicPosts(@Query('page') page: string) {
    return this.postsService.getPublicPosts(parseInt(page) || 1);
  }

  @Get('user/:userId')
  getUserPosts(
    @Param('userId') userId: string,
    @Request() req: any,
    @Query('page') page: string,
  ) {
    return this.postsService.getUserPosts(userId, req.user._id.toString(), parseInt(page) || 1);
  }

  @Get(':id')
  getPost(@Param('id') id: string) {
    return this.postsService.getPost(id);
  }

  @Delete(':id')
  deletePost(@Param('id') id: string, @Request() req: any) {
    return this.postsService.deletePost(id, req.user._id.toString());
  }

  @Post(':id/react')
  reactToPost(@Param('id') id: string, @Request() req: any, @Body() body: any) {
    return this.postsService.reactToPost(id, req.user._id.toString(), body.reaction);
  }

  @Post(':id/share')
  sharePost(@Param('id') id: string, @Request() req: any, @Body() body: any) {
    return this.postsService.sharePost(id, req.user._id.toString(), body.content);
  }
}
