import { Controller, Get, Post, Param, Body, UseGuards, Request, Query } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  @Get('conversations')
  getConversations(@Request() req: any) {
    return this.messagesService.getUserConversations(req.user._id.toString());
  }

  @Post('conversations/direct/:userId')
  getOrCreateConversation(@Request() req: any, @Param('userId') userId: string) {
    return this.messagesService.getOrCreateConversation(req.user._id.toString(), userId);
  }

  @Post('conversations/group')
  createGroup(@Request() req: any, @Body() body: any) {
    return this.messagesService.createGroupConversation(
      body.name,
      body.participants,
      req.user._id.toString(),
    );
  }

  @Get('conversations/:id/messages')
  getMessages(@Param('id') id: string, @Query('page') page: string) {
    return this.messagesService.getMessages(id, parseInt(page) || 1);
  }

  @Post('conversations/:id/messages')
  sendMessage(@Param('id') id: string, @Request() req: any, @Body() body: any) {
    return this.messagesService.sendMessage(
      id,
      req.user._id.toString(),
      body.content,
      body.type,
    );
  }

  @Post('conversations/:id/read')
  markRead(@Param('id') id: string, @Request() req: any) {
    return this.messagesService.markMessagesRead(id, req.user._id.toString());
  }
}
