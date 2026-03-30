import {
  Controller, Get, Put, Post, Delete, Param, Body, UseGuards, Request, Query
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('search')
  search(@Query('q') query: string, @Request() req: any) {
    return this.usersService.searchUsers(query, req.user._id.toString());
  }

  @Get('suggestions')
  getSuggestions(@Request() req: any) {
    return this.usersService.getFriendSuggestions(req.user._id.toString());
  }

  @Get('friend-requests')
  getFriendRequests(@Request() req: any) {
    return this.usersService.getFriendRequests(req.user._id.toString());
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findByIdPopulated(id);
  }

  @Put('profile')
  updateProfile(@Request() req: any, @Body() body: any) {
    return this.usersService.updateProfile(req.user._id.toString(), body);
  }

  @Post(':id/friend-request')
  sendFriendRequest(@Request() req: any, @Param('id') id: string) {
    return this.usersService.sendFriendRequest(req.user._id.toString(), id);
  }

  @Post(':id/accept-friend')
  acceptFriendRequest(@Request() req: any, @Param('id') id: string) {
    return this.usersService.acceptFriendRequest(req.user._id.toString(), id);
  }

  @Post(':id/decline-friend')
  declineFriendRequest(@Request() req: any, @Param('id') id: string) {
    return this.usersService.declineFriendRequest(req.user._id.toString(), id);
  }

  @Delete(':id/unfriend')
  unfriend(@Request() req: any, @Param('id') id: string) {
    return this.usersService.unfriend(req.user._id.toString(), id);
  }

  @Post(':id/follow')
  follow(@Request() req: any, @Param('id') id: string) {
    return this.usersService.followUser(req.user._id.toString(), id);
  }

  @Delete(':id/unfollow')
  unfollow(@Request() req: any, @Param('id') id: string) {
    return this.usersService.unfollowUser(req.user._id.toString(), id);
  }
}
