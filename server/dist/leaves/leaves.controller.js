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
exports.LeavesController = void 0;
const common_1 = require("@nestjs/common");
const leaves_service_1 = require("./leaves.service");
const leaves_dto_1 = require("./dto/leaves.dto");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const current_user_decorator_1 = require("../auth/current-user.decorator");
const permissions_guard_1 = require("../access-control/permissions.guard");
const permissions_decorator_1 = require("../access-control/permissions.decorator");
const permissions_constants_1 = require("../access-control/permissions.constants");
let LeavesController = class LeavesController {
    constructor(leavesService) {
        this.leavesService = leavesService;
    }
    findAll(status, userId) {
        return this.leavesService.findAll(status, userId);
    }
    findMyLeaves(user) {
        return this.leavesService.findMyLeaves(user.userId);
    }
    findPendingApprovals(user) {
        return this.leavesService.findPendingApprovals(user);
    }
    create(createLeaveDto, user) {
        return this.leavesService.create(createLeaveDto, user);
    }
    approve(id, approveRejectLeaveDto, user) {
        return this.leavesService.approve(id, approveRejectLeaveDto, user);
    }
    reject(id, approveRejectLeaveDto, user) {
        return this.leavesService.reject(id, approveRejectLeaveDto, user);
    }
};
exports.LeavesController = LeavesController;
__decorate([
    (0, common_1.Get)(),
    (0, permissions_decorator_1.RequirePermissions)(permissions_constants_1.PERMISSIONS.LEAVES_MANAGE),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], LeavesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('my'),
    (0, permissions_decorator_1.RequirePermissions)(permissions_constants_1.PERMISSIONS.LEAVES_VIEW),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LeavesController.prototype, "findMyLeaves", null);
__decorate([
    (0, common_1.Get)('pending-approvals'),
    (0, permissions_decorator_1.RequirePermissions)(permissions_constants_1.PERMISSIONS.LEAVES_APPROVE),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LeavesController.prototype, "findPendingApprovals", null);
__decorate([
    (0, common_1.Post)(),
    (0, permissions_decorator_1.RequirePermissions)(permissions_constants_1.PERMISSIONS.LEAVES_CREATE),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [leaves_dto_1.CreateLeaveDto, Object]),
    __metadata("design:returntype", Promise)
], LeavesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id/approve'),
    (0, permissions_decorator_1.RequirePermissions)(permissions_constants_1.PERMISSIONS.LEAVES_APPROVE),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, leaves_dto_1.ApproveRejectLeaveDto, Object]),
    __metadata("design:returntype", Promise)
], LeavesController.prototype, "approve", null);
__decorate([
    (0, common_1.Patch)(':id/reject'),
    (0, permissions_decorator_1.RequirePermissions)(permissions_constants_1.PERMISSIONS.LEAVES_APPROVE),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, leaves_dto_1.ApproveRejectLeaveDto, Object]),
    __metadata("design:returntype", Promise)
], LeavesController.prototype, "reject", null);
exports.LeavesController = LeavesController = __decorate([
    (0, common_1.Controller)('leaves'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, permissions_guard_1.PermissionsGuard),
    __metadata("design:paramtypes", [leaves_service_1.LeavesService])
], LeavesController);
