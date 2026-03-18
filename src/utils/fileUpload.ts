import { Express } from 'express';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { v4 as uuidv4 } from 'uuid';
import logger from './logger';

/**
 * Upload file to local storage
 * @param file - Multer file object
 * @param folder - Subfolder within uploads directory (e.g., 'avatars', 'products')
 * @returns Public URL to access the file
 */
export const uploadToLocal = async (
  file: Express.Multer.File,
  folder: string = 'uploads'
): Promise<string> => {
  try {
    // Ensure uploads directory exists
    const uploadsDir = join(process.cwd(), 'uploads');
    const targetDir = join(uploadsDir, folder);

    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
      logger.info(`Created uploads directory: ${uploadsDir}`);
    }

    if (!existsSync(targetDir)) {
      await mkdir(targetDir, { recursive: true });
      logger.info(`Created directory: ${targetDir}`);
    }

    // Generate unique filename
    const fileExtension = file.originalname.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;
    const filePath = join(targetDir, fileName);

    // Write file to disk
    await writeFile(filePath, file.buffer);

    // Return public URL path
    const publicUrl = `/uploads/${folder}/${fileName}`;
    logger.info(`File uploaded locally: ${publicUrl}`);
    
    return publicUrl;
  } catch (error) {
    logger.error('Local file upload error:', error);
    throw error;
  }
};

/**
 * Delete file from local storage
 * @param fileUrl - Public URL of the file (e.g., '/uploads/avatars/uuid.jpg')
 */
export const deleteFromLocal = async (fileUrl: string): Promise<void> => {
  try {
    const { unlink } = await import('fs/promises');
    const { join } = await import('path');
    
    // Remove leading slash and construct file path
    const relativePath = fileUrl.startsWith('/') ? fileUrl.slice(1) : fileUrl;
    const filePath = join(process.cwd(), relativePath);

    if (existsSync(filePath)) {
      await unlink(filePath);
      logger.info(`File deleted from local storage: ${filePath}`);
    } else {
      logger.warn(`File not found for deletion: ${filePath}`);
    }
  } catch (error) {
    logger.error('Local file delete error:', error);
    throw error;
  }
};

export default { uploadToLocal, deleteFromLocal };

