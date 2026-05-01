import { Injectable, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UploadService {
    constructor(private configService: ConfigService) { }

    async uploadFile(file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }

        try {
            const uploadDir = join(process.cwd(), 'uploads');

            // Ensure upload directory exists
            await mkdir(uploadDir, { recursive: true });

            const ext = file.originalname.split('.').pop();
            const fileName = `${uuidv4()}.${ext}`;
            const filePath = join(uploadDir, fileName);

            await writeFile(filePath, file.buffer);

            // Return the full URL with backend server address
            const baseUrl = this.configService.get<string>('API_URL') || 'http://localhost:3001';
            const fileUrl = `${baseUrl}/uploads/${fileName}`;

            return {
                url: fileUrl,
                name: file.originalname,
                type: file.mimetype,
                size: file.size,
            };
        } catch (error: any) {
            console.error('Upload error:', error);
            throw new InternalServerErrorException('Failed to upload file');
        }
    }
}
