import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { DRIZZLE } from '../database/database.module';
import { projects } from '../db/schema/tasks';
import { eq, desc } from 'drizzle-orm';
import { CreateProjectDto, UpdateProjectDto } from './dto/projects.dto';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';

@Injectable()
export class ProjectsService {
    constructor(
        @Inject(DRIZZLE) private db: PostgresJsDatabase<typeof schema>,
    ) { }

    async findAll() {
        return await this.db
            .select()
            .from(projects)
            .orderBy(desc(projects.createdAt));
    }

    async create(createProjectDto: CreateProjectDto, userId: string) {
        const [newProject] = await this.db
            .insert(projects)
            .values({
                name: createProjectDto.name,
                description: createProjectDto.description || null,
                status: (createProjectDto.status || 'active') as any,
                createdBy: userId,
            })
            .returning();

        return newProject;
    }

    async update(id: string, updateProjectDto: UpdateProjectDto) {
        const [updatedProject] = await this.db
            .update(projects)
            .set({
                ...updateProjectDto,
                status: updateProjectDto.status as any,
                updatedAt: new Date(),
            })
            .where(eq(projects.id, id))
            .returning();

        if (!updatedProject) {
            throw new NotFoundException('Project not found');
        }

        return updatedProject;
    }
}
