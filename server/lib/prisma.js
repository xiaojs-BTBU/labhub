import { PrismaClient } from '@prisma/client';

// 确保 config 先执行，从而在 PrismaClient 实例化前写好 DATABASE_URL
import '../config.js';

export const prisma = new PrismaClient();
