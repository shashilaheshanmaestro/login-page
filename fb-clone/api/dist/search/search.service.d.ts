import { Model } from 'mongoose';
import { UserDocument } from '../users/user.schema';
import { PostDocument } from '../posts/post.schema';
import { GroupDocument } from '../groups/group.schema';
export declare class SearchService {
    private userModel;
    private postModel;
    private groupModel;
    constructor(userModel: Model<UserDocument>, postModel: Model<PostDocument>, groupModel: Model<GroupDocument>);
    search(query: string, type?: string): Promise<any>;
}
