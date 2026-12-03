# Lab Hub（极简版）

课题组网站：对外为实验室官网（`site/` 静态多页面），对内为 Lab Hub 内部平台：组内公告、工具快捷入口、SOP / 仪器手册、成果与数据台账、成员名单。

前后端打包进**单个容器**，由 Express 在 3000 端口同时提供官网静态页、内部平台前端与 API；数据统一存放在 `./data`（SQLite + Wiki 文档/附件文件）。

## 网站结构（官网 + 内部平台）

同一个 Express 服务同时提供两部分内容：

| 地址 | 内容 | 访问权限 |
| --- | --- | --- |
| `/` | 实验室官网首页（`site/index.html`） | 公开 |
| `/research.html` 等 | 官网各栏目页：研究方向、新闻、研究成果、团队、资源、招生、联系 | 公开 |
| `/hub/` | 内部平台 Lab Hub：首页（公告与快捷入口）、SOP 与手册、数据台账、成员名单 | 需登录 |
| `/api/*`、`/uploads/*` | 内部平台接口与附件 | 需登录（登录、注册接口除外） |

- 官网是纯静态多页面，源码在 `site/`：各页面 HTML 独立，共用 `site/assets/site.css` 与 `site/assets/site.js`；论文、新闻、仪器、成员等内容集中在 `site/assets/data.js`，图片在 `site/assets/img/`。导航栏右上角按钮切换中英文。
- 内部平台前端以 `/hub/` 为基础路径构建（`client/vite.config.js` 的 `base` 与 `BrowserRouter` 的 `basename`）。合并前的旧地址（`/login`、`/register`、`/wiki`、`/datasets`、`/members`）会 301 跳转到 `/hub/` 下。
- 本地运行 `npm start` 后访问 <http://localhost:3000>（官网）与 <http://localhost:3000/hub/>（内部平台）；`npm run dev` 时内部平台的热更新地址为 <http://localhost:5173/hub/>。

## 技术栈

- 前端：React 18 + Vite + Tailwind CSS + Lucide Icons
- 后端：Node.js + Express + Prisma + SQLite + Multer + bcryptjs + JWT

## 目录结构

```
LabHub/
├── client/               # React + Vite 前端（挂载在 /hub/）
│   └── src/
│       ├── components/   # 布局、弹窗等通用组件
│       └── pages/        # 登录 / 首页 / Wiki / 台账 / 成员
├── site/                 # 实验室官网（静态多页面，挂在根路径 /）
├── server/               # Express 后端
│   ├── index.js          # 服务入口（官网 + /hub 静态页 + API）
│   ├── config.js         # 路径与环境变量
│   ├── middleware/       # JWT 鉴权
│   ├── routes/           # 各业务接口
│   └── lib/              # Prisma Client、初始化数据
├── prisma/schema.prisma  # 5 张表的数据模型
├── scripts/db-push.mjs   # 本地同步数据库结构
├── Dockerfile            # 多阶段构建
├── docker-compose.yml
├── DEPLOY.md             # 线上更新、备份与回退步骤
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

访问 <http://localhost:5173/hub/>（Vite 开发服务器只提供内部平台；官网需 `npm start` 后在 3000 端口查看）。

首次启动会自动写入示例数据：

- 管理员：`admin@lab.cn` / `INIT_ADMIN_PASSWORD`（默认 `admin123456`）
- 3 条快捷入口（不再生成示例 Wiki）
- 注册需要填写 `LAB_INVITE_CODE`（默认 `labhub2026`）

### 本地模拟生产

```bash
npm run build     # 构建前端到 client/dist
npm start         # 官网 http://localhost:3000/，内部平台 /hub/
```

## 阿里云 Docker 部署

> 日常更新线上网站的完整步骤（打包、上传、备份、重建、检查、回退）见 [DEPLOY.md](DEPLOY.md)。

```bash
# 上传代码到服务器后
cd LabHub

# 可选：在 .env 中覆盖 JWT_SECRET / LAB_INVITE_CODE / INIT_ADMIN_PASSWORD / NAS_DRIVE_URL
# （docker compose 会自动读取同目录 .env）

docker compose up -d --build
```

容器只监听服务器本机 `127.0.0.1:3000`，需由 Nginx 反向代理后通过域名访问：`https://labaroma.cn/`（官网）与 `https://labaroma.cn/hub/`（内部平台）。

- 容器启动时会自动执行 `prisma db push` 并写入初始化数据（仅数据库为空时）。
- 宿主机 `./data` 挂载到容器 `/app/data`，**定期备份该目录即可**（含 `labhub.db` 与 `uploads`）。
- 升级代码：替换源码后执行 `docker compose up -d --build`，数据不受影响。

阿里云安全组只需放通 80 / 443；3000 端口仅监听本机，由 Nginx 反向代理。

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
| `NAS_DRIVE_URL` | 首页「群晖 Drive 数据盘」快捷入口地址（仅初始化时写入） | `https://drive.lab.local` |

## 功能与权限

- **登录保护**：官网公开，内部平台 `/hub/` 所有页面需登录；登录态为 httpOnly Cookie（JWT，7 天），未登录自动跳转登录页，修改密码后旧登录态立即失效。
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
