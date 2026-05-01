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
exports.ProjectsService = void 0;
const common_1 = require("@nestjs/common");
const database_module_1 = require("../database/database.module");
const tasks_1 = require("../db/schema/tasks");
const drizzle_orm_1 = require("drizzle-orm");
const postgres_js_1 = require("drizzle-orm/postgres-js");
let ProjectsService = class ProjectsService {
    constructor(db) {
        this.db = db;
    }
    async findAll() {
        return await this.db
            .select()
            .from(tasks_1.projects)
            .orderBy((0, drizzle_orm_1.desc)(tasks_1.projects.createdAt));
    }
    async create(createProjectDto, userId) {
        const [newProject] = await this.db
            .insert(tasks_1.projects)
            .values({
            name: createProjectDto.name,
            description: createProjectDto.description || null,
            status: (createProjectDto.status || 'active'),
            createdBy: userId,
        })
            .returning();
        return newProject;
    }
    async update(id, updateProjectDto) {
        const [updatedProject] = await this.db
            .update(tasks_1.projects)
            .set({
            ...updateProjectDto,
            status: updateProjectDto.status,
            updatedAt: new Date(),
        })
            .where((0, drizzle_orm_1.eq)(tasks_1.projects.id, id))
            .returning();
        if (!updatedProject) {
            throw new common_1.NotFoundException('Project not found');
        }
        return updatedProject;
    }
};
exports.ProjectsService = ProjectsService;
exports.ProjectsService = ProjectsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(database_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [postgres_js_1.PostgresJsDatabase])
], ProjectsService);
