import bcrypt from 'bcryptjs';
import { INIT_ADMIN_PASSWORD, NAS_DRIVE_URL } from '../config.js';
import { prisma } from './prisma.js';

/**
 * 首次启动（数据库为空）时写入初始化数据。
 */
export async function seed() {
  const userCount = await prisma.user.count();
  if (userCount > 0) return;

  await prisma.user.create({
    data: {
      name: '实验室管理员',
      email: 'admin@lab.cn',
      password: await bcrypt.hash(INIT_ADMIN_PASSWORD, 10),
      role: 'ADMIN',
      identity: '导师',
      grade: '—',
      researchFocus: '课题组平台维护',
    },
  });

  await prisma.quickLink.createMany({
    data: [
      {
        title: '群晖 Drive 数据盘',
        url: NAS_DRIVE_URL,
        description: '原始数据、毕业论文与发表论文的统一归档入口',
        icon: 'hard-drive',
        sortOrder: 1,
      },
      {
        title: 'Zotero 文献同步指南',
        url: 'https://www.zotero.org',
        description: '组内共享文献库的同步与分类规范',
        icon: 'book-marked',
        sortOrder: 2,
      },
      {
        title: 'NotebookLM 文献分析',
        url: 'https://notebooklm.google.com',
        description: '上传 PDF 自动生成综述要点与对比表',
        icon: 'brain',
        sortOrder: 3,
      },
    ],
  });
}
