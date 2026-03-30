import { Controller, Get, Post, Delete, Param, Body, UseGuards, Request } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('comments')
@UseGuards(JwtAuthGuard)
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Post('post/:postId')
  addComment(
    @Param('postId') postId: string,
    @Request() req: any,
    @Body() body: any,
  ) {
    return this.commentsService.addComment(
      postId,
      req.user._id.toString(),
      body.content,
      body.parentCommentId,
    );
  }

  @Get('post/:postId')
  getComments(@Param('postId') postId: string) {
    return this.commentsService.getComments(postId);
  }

  @Delete(':id')
  deleteComment(@Param('id') id: string, @Request() req: any) {
    return this.commentsService.deleteComment(id, req.user._id.toString());
  }

  @Post(':id/react')
  reactToComment(@Param('id') id: string, @Request() req: any, @Body() body: any) {
    return this.commentsService.reactToComment(id, req.user._id.toString(), body.reaction);
  }
}
