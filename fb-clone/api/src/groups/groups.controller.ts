import { Controller, Get, Post, Delete, Param, Body, UseGuards, Request, Query } from '@nestjs/common';
import { GroupsService } from './groups.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('groups')
@UseGuards(JwtAuthGuard)
export class GroupsController {
  constructor(private groupsService: GroupsService) {}

  @Get()
  getGroups(@Request() req: any) {
    return this.groupsService.getGroups(req.user._id.toString());
  }

  @Get('discover')
  discoverGroups(@Query('q') query: string) {
    return this.groupsService.discoverGroups(query);
  }

  @Post()
  createGroup(@Request() req: any, @Body() body: any) {
    return this.groupsService.createGroup(req.user._id.toString(), body);
  }

  @Get(':id')
  getGroup(@Param('id') id: string) {
    return this.groupsService.getGroup(id);
  }

  @Post(':id/join')
  joinGroup(@Param('id') id: string, @Request() req: any) {
    return this.groupsService.joinGroup(id, req.user._id.toString());
  }

  @Delete(':id/leave')
  leaveGroup(@Param('id') id: string, @Request() req: any) {
    return this.groupsService.leaveGroup(id, req.user._id.toString());
  }

  @Post(':id/posts')
  postToGroup(@Param('id') id: string, @Request() req: any, @Body() body: any) {
    return this.groupsService.postToGroup(
      id,
      req.user._id.toString(),
      body.content,
      body.images || [],
    );
  }

  @Get(':id/posts')
  getGroupPosts(@Param('id') id: string) {
    return this.groupsService.getGroupPosts(id);
  }
}
