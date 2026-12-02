# Lab Hub（极简版）

课题组内部平台：组内公告、工具快捷入口、SOP / 仪器手册、成果与数据台账、成员名单。

前后端打包进**单个容器**，由 Express 在 3000 端口同时提供 API 与前端静态页面；数据统一存放在 `./data`（SQLite + Wiki 文档/附件文件）。

## 技术栈

- 前端：React 18 + Vite + Tailwind CSS + Lucide Icons
- 后端：Node.js + Express + Prisma + SQLite + Multer + bcryptjs + JWT

## 目录结构

```
LabHub/
├── client/               # React + Vite 前端
│   └── src/
│       ├── components/   # 布局、弹窗等通用组件
│       └── pages/        # 登录 / 首页 / Wiki / 台账 / 成员
├── server/               # Express 后端
│   ├── index.js          # 服务入口（托管 dist + API）
│   ├── config.js         # 路径与环境变量
│   ├── middleware/       # JWT 鉴权
│   ├── routes/           # 各业务接口
│   └── lib/              # Prisma Client、初始化数据
├── prisma/schema.prisma  # 5 张表的数据模型
├── scripts/db-push.mjs   # 本地同步数据库结构
├── Dockerfile            # 多阶段构建
├── docker-compose.yml
└── .env.example
```

## 本地开发

```bash
# 1. 安装依赖（根目录 + client）
npm run setup

# 2. 复制环境变量
cp .env.example .env          # Windows: copy .env.example .env

# 3. 初始化数据库
npm run db:push

# 4. 启动（后端 3000 + 前端 5173，自动代理 /api）
npm run dev
```

访问 <http://localhost:5173>。

首次启动会自动写入示例数据：

- 管理员：`admin@lab.cn` / `INIT_ADMIN_PASSWORD`（默认 `admin123456`）
- 3 条快捷入口、1 篇《课题组新成员入组工具指南》
- 注册需要填写 `LAB_INVITE_CODE`（默认 `labhub2026`）

### 本地模拟生产

```bash
npm run build     # 构建前端到 client/dist
npm start         # 单端口访问 http://localhost:3000
```

## 阿里云 Docker 部署

```bash
# 上传代码到服务器后
cd LabHub

# 可选：在 .env 中覆盖 JWT_SECRET / LAB_INVITE_CODE / INIT_ADMIN_PASSWORD
# （docker compose 会自动读取同目录 .env）

docker compose up -d --build
```

浏览器访问 `http://<服务器公网IP>:3000`。

- 容器启动时会自动执行 `prisma db push` 并写入初始化数据（仅数据库为空时）。
- 宿主机 `./data` 挂载到容器 `/app/data`，**定期备份该目录即可**（含 `labhub.db` 与 `uploads`）。
- 升级代码：替换源码后执行 `docker compose up -d --build`，数据不受影响。

阿里云安全组需放通 3000 端口（或由 Nginx 反向代理到 3000，再走 80/443）。

## 环境变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `PORT` | 服务端口 | `3000` |
| `DATABASE_URL` | SQLite 路径，Docker 中为 `file:/app/data/labhub.db` | `$DATA_DIR/labhub.db` |
| `DATA_DIR` | 数据目录 | `./data`（容器内 `/app/data`） |
| `UPLOAD_DIR` | Wiki 文档/附件目录 | `$DATA_DIR/uploads` |
| `JWT_SECRET` | JWT 签名密钥，生产务必修改 | 开发默认值 |
| `LAB_INVITE_CODE` | 注册邀请码 | `labhub2026` |
| `INIT_ADMIN_PASSWORD` | 首次初始化管理员密码 | `admin123456` |

## 功能与权限

- **登录保护**：所有页面需登录，登录态为 httpOnly Cookie（JWT，7 天）；未登录自动跳转登录页，修改密码后旧登录态立即失效。
- **首页**：公告（管理员可发布 / 置顶 / 删除）、快捷入口（管理员维护）、最近更新 5 篇 Wiki。
- **SOP 与手册**：分类为「实验 SOP / 仪器与试剂盒指南 / 避坑指南」。文档以文件归档，不提供在线富文本编辑；支持 PDF、Word、PPT、Excel、TXT/MD/CSV、ZIP/7Z 与图片，单文件 ≤50MB。PDF 与图片在页面内直接查看，Word 由 docx-preview 按页近似渲染，其余类型提供下载原件；HTML/SVG 等可脚本或可执行文件不允许上传。全员可新建与编辑，仅管理员或作者可删除；支持按标题 / 文件名 / 标签搜索。
- **数据台账**：只登记群晖 NAS 路径，不传大文件；按类别 / 年份 / 关键字筛选，一键复制路径，导出带 BOM 的 CSV；仅管理员或录入者可删除。
- **成员名单**：按身份分组；成员可改自己的年级、研究方向、邮箱与密码；管理员可调整身份 / 角色或删除成员。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 同时启动后端与前端开发服务 |
| `npm run db:push` | 把 Prisma schema 同步到 SQLite |
| `npm run build` | 构建前端生产包 |
| `npm start` | 生产模式启动（需先 build） |
| `docker compose up -d --build` | 构建并启动单容器服务 |
