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
exports.AccessControlController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const permissions_guard_1 = require("./permissions.guard");
const permissions_decorator_1 = require("./permissions.decorator");
const permissions_constants_1 = require("./permissions.constants");
const access_control_service_1 = require("./access-control.service");
let AccessControlController = class AccessControlController {
    constructor(accessControlService) {
        this.accessControlService = accessControlService;
    }
    getPermissions() {
        return this.accessControlService.getPermissionCatalog();
    }
    listProfiles() {
        return this.accessControlService.listProfiles();
    }
    createProfile(body) {
        return this.accessControlService.createProfile(body.name, body.description);
    }
    setProfilePermissions(id, body) {
        return this.accessControlService.setProfilePermissions(id, body.permissions || []);
    }
    getUserAccess(id) {
        return this.accessControlService.getUserAccess(id);
    }
    setUserProfiles(id, body) {
        return this.accessControlService.setUserProfiles(id, body.profileIds || []);
    }
    setUserOverrides(id, body) {
        return this.accessControlService.setUserOverrides(id, body.overrides || []);
    }
};
exports.AccessControlController = AccessControlController;
__decorate([
    (0, common_1.Get)('permissions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AccessControlController.prototype, "getPermissions", null);
__decorate([
    (0, common_1.Get)('profiles'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AccessControlController.prototype, "listProfiles", null);
__decorate([
    (0, common_1.Post)('profiles'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AccessControlController.prototype, "createProfile", null);
__decorate([
    (0, common_1.Patch)('profiles/:id/permissions'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AccessControlController.prototype, "setProfilePermissions", null);
__decorate([
    (0, common_1.Get)('users/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AccessControlController.prototype, "getUserAccess", null);
__decorate([
    (0, common_1.Put)('users/:id/profiles'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AccessControlController.prototype, "setUserProfiles", null);
__decorate([
    (0, common_1.Put)('users/:id/overrides'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AccessControlController.prototype, "setUserOverrides", null);
exports.AccessControlController = AccessControlController = __decorate([
    (0, common_1.Controller)('access-control'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, permissions_guard_1.PermissionsGuard),
    (0, permissions_decorator_1.RequirePermissions)(permissions_constants_1.PERMISSIONS.ACCESS_MANAGE),
    __metadata("design:paramtypes", [access_control_service_1.AccessControlService])
], AccessControlController);
