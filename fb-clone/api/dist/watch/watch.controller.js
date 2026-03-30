"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WatchController = void 0;
const common_1 = require("@nestjs/common");
const watch_service_1 = require("./watch.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
let WatchController = class WatchController {
    watchService;
    constructor(watchService) {
        this.watchService = watchService;
    }
    getVideos(page) {
        return this.watchService.getVideos(parseInt(page) || 1);
    }
    uploadVideo(req, body) {
        return this.watchService.uploadVideo(req.user._id.toString(), body);
    }
};
exports.WatchController = WatchController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WatchController.prototype, "getVideos", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], WatchController.prototype, "uploadVideo", null);
exports.WatchController = WatchController = __decorate([
    (0, common_1.Controller)('watch'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [watch_service_1.WatchService])
], WatchController);
//# sourceMappingURL=watch.controller.js.map