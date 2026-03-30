import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
import { StoriesModule } from './stories/stories.module';
import { CommentsModule } from './comments/comments.module';
import { MessagesModule } from './messages/messages.module';
import { NotificationsModule } from './notifications/notifications.module';
import { GroupsModule } from './groups/groups.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { WatchModule } from './watch/watch.module';
import { SearchModule } from './search/search.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/fbclone',
    ),
    AuthModule,
    UsersModule,
    PostsModule,
    StoriesModule,
    CommentsModule,
    MessagesModule,
    NotificationsModule,
    GroupsModule,
    MarketplaceModule,
    WatchModule,
    SearchModule,
  ],
})
export class AppModule {}
