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
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadService = void 0;
const common_1 = require("@nestjs/common");
const promises_1 = require("node:fs/promises");
const node_path_1 = require("node:path");
const uuid_1 = require("uuid");
const config_1 = require("@nestjs/config");
let UploadService = class UploadService {
    constructor(configService) {
        this.configService = configService;
    }
    async uploadFile(file) {
        if (!file) {
            throw new common_1.BadRequestException('No file uploaded');
        }
        try {
            const uploadDir = (0, node_path_1.join)(process.cwd(), 'uploads');
            // Ensure upload directory exists
            await (0, promises_1.mkdir)(uploadDir, { recursive: true });
            const ext = file.originalname.split('.').pop();
            const fileName = `${(0, uuid_1.v4)()}.${ext}`;
            const filePath = (0, node_path_1.join)(uploadDir, fileName);
            await (0, promises_1.writeFile)(filePath, file.buffer);
            // Return the full URL with backend server address
            const baseUrl = this.configService.get('API_URL') || 'http://localhost:3001';
            const fileUrl = `${baseUrl}/uploads/${fileName}`;
            return {
                url: fileUrl,
                name: file.originalname,
                type: file.mimetype,
                size: file.size,
            };
        }
        catch (error) {
            console.error('Upload error:', error);
            throw new common_1.InternalServerErrorException('Failed to upload file');
        }
    }
};
exports.UploadService = UploadService;
exports.UploadService = UploadService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UploadService);
