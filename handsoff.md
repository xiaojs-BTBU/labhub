# Lab Hub 交接说明（handsoff）

> 用途：下次接手网站更新时，先读本文件，快速恢复上下文。最后更新：2026-12-13。

## 1. 项目定位

高校课题组网站：对外为实验室官网（`site/` 静态多页面），对内为内部平台「Lab Hub（极简版）」。核心原则：结构干净、单容器部署、界面清爽科研风。**不要擅自增加看板（Kanban）、仪器预约、大文件上传等冗余功能。**

- 本地目录：`d:\work\LabHub`
- 线上地址：官网 <https://labaroma.cn/>（`www.labaroma.cn` 自动跳转），内部平台 <https://labaroma.cn/hub/>（需登录）
- 管理员邮箱：`xiaojs@btbu.edu.cn`（密码由本人保管，未记录在本文件）；seed 初始化的管理员为 `admin@lab.cn`，仅在空库首次启动时创建

## 2. 技术栈与结构

- 前端：React 18 + Vite + Tailwind CSS + Lucide Icons，打包到 `client/dist`，由 Express 挂在 `/hub/`；官网为 `site/` 下静态多页面，挂在根路径 `/`，同一端口 3000
- 后端：Node.js（固有 ESM）+ Express + Prisma + SQLite + Multer + bcryptjs + JWT（httpOnly Cookie）
- 数据目录：`./data`（容器内 `/app/data`）
  - `labhub.db`：SQLite
  - `uploads/`：Wiki 的 Word / PDF 文件
- 关键目录：
  - `client/src/pages/`：Home、WikiList、WikiDetail、WikiEdit、Datasets、Members、Login/Register
  - `server/routes/`：auth、announcements、links、wiki、datasets、members、upload
  - `server/lib/seed.js`：首次初始化
  - `prisma/schema.prisma`：5 张表
  - `site/`：官网静态多页面（各页面 HTML + `assets/`）
  - `DEPLOY.md`：线上更新、备份与回退步骤

## 3. 数据模型（SQLite，禁用 enum / 数组，全部 String）

- `User`：name、email(unique)、password、role（ADMIN/MEMBER）、identity（导师/博士生/硕士生/本科生/校友）、grade、researchFocus、tokenVersion（改密后旧 token 失效）
- `Announcement`：title、content、isPinned、createdAt
- `QuickLink`：title、url、description、icon、sortOrder
- `Wiki`：title、content（保留字段，当前为空）、category（SOP/INSTRUMENT/TIPS）、tags（逗号分隔）、**filePath、fileName、fileType（大写扩展名，如 DOCX/PDF/PPTX/ZIP）、fileSize**、authorId、createdAt、updatedAt
- `DataRecord`：title、category（原始数据/毕业论文/发表论文）、year、nasPath、description、ownerName、uploaderId

## 4. 功能现状

- 登录保护：官网公开，内部平台 `/hub/` 需登录；JWT 存 httpOnly + SameSite=Lax Cookie（HTTPS 下 Secure），7 天；注册需邀请码（值见服务器 `.env` 的 `LAB_INVITE_CODE`）
- 首页：公告（管理员增删置顶）、快捷入口（管理员维护）、最近更新 5 篇 Wiki
- SOP 与手册：**已改为文件归档，不提供在线富文本编辑**
  - 上传白名单：PDF、DOCX、PPT/PPTX、XLS/XLSX、TXT、MD、CSV、ZIP、7Z、PNG/JPG/JPEG/GIF/WEBP（单文件 ≤50MB，每人每日 500MB）
  - 明确拒绝 HTML/SVG/JS/EXE 等可脚本或可执行类型；旧版 `.doc` 需另存为 `.docx`
  - PDF 与图片在页面内直接展示；Word 用 `docx-preview` 懒加载按页近似渲染；其余类型改为附件下载卡片
  - 分类：实验 SOP / 仪器与试剂盒指南 / 避坑指南；搜索仅覆盖标题、文件名、标签
  - 全员可新建/编辑，仅管理员或作者可删除；删除会同步清理磁盘文件
- 数据台账：只登记群晖 NAS 路径，不上传大文件；类别/年份联动预填路径；一键复制、筛选、CSV 导出（带 UTF-8 BOM）；仅管理员或本人可删除。NAS 目录规范沿用《群晖NAS目录结构与使用指南》v1.4（三份指南已从仓库移除，不在版本库中）。顶层固定 `01_RawData / 02_Theses / 03_Publications`，与台账前缀一致；空间分两类：公共区 `lab`（默认只读，仅本人提交目录可写，只放整理好的成品）与个人区 `home`（实际 `/volume1/homes/<拼音>`，本人读写、互不可见，学生自己通过 SMB 或 Synology Drive 同步）；`06_Literature` 由后台脚本把学生个人 WebDAV 家目录中的 zip 解包，直接按 Zotero 顶层集合名建项目、按学生分文件夹汇总（不设 Lab_ 前缀，未归类进 `_Unfiled`），清单为 `06_Literature/manifest.csv`，学生只读。
- 成员名单：按身份分组；本人可改年级/研究方向/邮箱/密码；管理员可改身份/角色或删除成员

## 5. 安全相关（已实施）

- 上传文件需登录访问（`/uploads` 不再公开静态）；文件按随机名存储
- 按扩展名白名单 + 文件头校验：docx/pptx/xlsx 校验 ZIP 头与对应内部条目，ppt/xls 校验 OLE 头，zip/7z、PDF、图片校验魔数，txt/md/csv 校验非二进制
- 非内联类型（Office、压缩包、文本）由 `express.static` 强制 `application/octet-stream` + `Content-Disposition: attachment`，并带 `X-Content-Type-Options: nosniff`，避免 HTML/SVG 同源脚本执行
- 每用户每日上传配额（`UPLOAD_DAILY_MB`，默认 500MB）
- 修改密码递增 `tokenVersion`，旧登录态立即失效
- 生产环境缺少 `JWT_SECRET` 时启动失败；Compose 也强制要求
- Nginx 请求体上限 60m，响应头含 `X-Frame-Options: SAMEORIGIN` 与 `nosniff`

## 6. 部署信息

- 服务器：阿里云 `101.201.208.107`（root，密码已在本机对话中暴露过，**建议尽快改密并改用 SSH 密钥**）
- 项目路径：`/opt/labhub`；数据持久化：`/opt/labhub/data`
- 容器名：`labhub`；镜像：`labhub-labhub:latest`
- Compose：单服务，仅监听 `127.0.0.1:3000`，由宿主机 Nginx 反代 443
- Nginx 配置：`/etc/nginx/conf.d/labhub.conf`
- HTTPS：Let's Encrypt，`certbot-renew.timer` 自动续期
- 环境变量（`/opt/labhub/.env`）：`NODE_ENV`、`DATABASE_URL`、`UPLOAD_DIR`、`JWT_SECRET`、`LAB_INVITE_CODE`、`INIT_ADMIN_PASSWORD`、`NAS_DRIVE_URL`、`UPLOAD_MAX_MB`、`UPLOAD_DAILY_MB`
- 启动流程：`docker-entrypoint.sh` 先 `npx prisma db push`，再 `seed`（仅库空时建默认管理员与快捷入口），最后启动服务
- 原 Dify 的镜像、容器、数据卷均已清理；`INIT_ADMIN_PASSWORD` 仅在空库时生效

## 7. 本地开发与更新流程

本地：

```bash
npm install                 # 根目录
npm --prefix client install
npm --prefix client run build
npm start                   # 官网 http://localhost:3000/，内部平台 /hub/
```

本地 Prisma CLI 注意：`.env` 中 `DATABASE_URL=file:./data/labhub.db` 会被 CLI 按 `prisma/` 目录解析，需显式覆盖：

```powershell
$env:DATABASE_URL='file:../data/labhub.db'
npx prisma db push
npx prisma generate
```

线上更新（源码上传 + 服务器构建）：

1. 本地构建通过
2. 打包变更文件（排除 `node_modules`、`dist`、`.env`、`data`）上传到 `/opt/labhub`
3. `cd /opt/labhub && docker compose up -d --build`
4. 检查：`docker compose ps`、`docker compose logs --tail 30`、`https://labaroma.cn/api/health`

## 8. 已知限制 / 后续可做

- Word 预览是近似排版，复杂字体/公式/分栏以下载原件为准；如需完全一致，可考虑服务端转 PDF（需 LibreOffice，容器会变大，违背极简原则）
- PPT/Excel/压缩包/文本不支持页面内预览，只提供下载；如需在线预览需引入额外渲染库或服务端转换
- 不支持 `.doc` 旧格式，也不支持 HTML/SVG/可执行文件
- 搜索不覆盖 Word/PDF 正文；如需全文检索，可服务端用 `mammoth` 提取 docx 文本入库
- 公告/快捷入口/台账仍为原有能力，未做改动
- 当前没有自动化测试套件，验证主要靠接口脚本与浏览器检查

## 9. 变更记录（近期）

- 2026-12-28：团队页更新学生名单（仅 `site/`）。在读学生 15 人（博士 1、硕士 14），只展示姓名、年级、一句研究方向与头像，不放电话、邮箱等个人信息，占位条目已删除；往届学生新增张凯奇、杨芳、许梦月。学生照片在 `site/assets/img/people/`，名单在 `site/assets/data.js` 的 `members` / `alumni`
- 2026-12-15：按 Raka 的英文审阅意见修改官网。英文名改为 Aroma and Health Sciences Laboratory；首页英文导语改写，负责人标为 Principal Investigator / Dr. Hua Wu；研究方向英文标题与简介改写（Aroma and Barrier Biology / Aroma and Psychophysiology / Essential Oil Informatics and Rational Blend Design）；团队英文名加 Prof.（教授）/ Dr.（副教授），吴华老师英文简介重写，「团队教师」英文改为 Affiliated Faculty；在读学生分组改为 Doctoral / Master's Students，往届显示「2025 届硕士毕业生 / Class of 2025 (MS)」（需在 data.js 填 degree）；新闻改为杂志式版面（头条 + 卡片，插画封面，可用 img 字段换真实照片）；研究成果顶部新增「研究亮点」（data.js 的 `featured`）；招生文字改为发送简历与研究兴趣至邮箱；英文导航防换行
- 2026-12-14：新增杜秋月副教授；按新简历重写郝帅老师简介
- 2026-12-13：官网内容与版式更新（仅 `site/`，未改内部平台）。首页只保留首屏（去掉研究方向/成果按钮及下方各栏目，首屏信息只留负责人与地点）；页脚去掉负责人；「招生」与「联系」合并为「招生与合作」（`join.html`，新增合作栏目，`contact.html` 改为跳转到 `join.html#contact`）；研究方向由 4 个整合为 3 个并精简文案（粒子动画按标签数自适应）；团队教师新增金建明教授、杜秋月副教授，按教授、副教授排序（金建明、郝帅、肖俊松、杜秋月）；研究成果新增吴华老师 3 项授权发明专利；往届学生更新为 10 人，按届别从新到旧排列，显示「20xx 届毕业生」，去向统一为「单位 · 岗位（方向）」；新增学生照片目录 `site/assets/img/people/`；直接双击本地 HTML 打开时，「内部平台」链接改指向线上 `https://labaroma.cn/hub/`
- 2026-12-03：统一内部平台新地址相关文档与配置：前端登录跳转与 `BrowserRouter basename` 改由 `import.meta.env.BASE_URL` 推导；`site/404.html` 导航与静态资源改绝对路径；favicon 改为紫色主题；新增 `NAS_DRIVE_URL` 环境变量（初始化快捷入口地址）；README / DEPLOY / handsoff 同步 `/hub/` 地址并修正公网访问与登录范围说明；同日完成线上部署（备份 `/opt/labhub-backup-20261203-1352.tar.gz`）
- 2026-12-02：与实验室官网合并。官网（多页面静态站，源码 `site/`）挂在根路径 `/`，栏目为首页、研究方向、新闻、研究成果、团队、资源、招生、联系；Lab Hub 改挂 `/hub/`（Vite `base` 与 `BrowserRouter basename` 均为 `/hub`），作为官网导航中的「内部平台」入口，仍需登录。旧地址 `/login`、`/register`、`/wiki`、`/datasets`、`/members` 301 跳转到 `/hub/` 下；未知页面返回 `site/404.html`。Dockerfile 新增 `COPY site ./site`。Lab Hub 主题色改为与官网一致的紫色，顶栏与登录页加「返回实验室官网」链接。上线后访问 `https://labaroma.cn/` 为官网，`https://labaroma.cn/hub/` 为内部平台
- 2026-11-24：SOP 与手册放开上传类型。新增 `server/lib/uploadTypes.js` 统一白名单/内联/禁止类型；允许 PPT/PPTX、XLS/XLSX、TXT/MD/CSV、ZIP/7Z 与图片，明确拒绝 HTML/SVG/JS/EXE 等可脚本或可执行类型；文件头校验按类型扩展（docx/pptx/xlsx 查内部条目、ppt/xls 查 OLE 头、zip/7z/PDF/图片查魔数）；`/uploads` 对非内联类型强制附件下载并加 nosniff；`fileType` 改为按服务器扩展名归一化；详情页新增图片预览与「不支持预览」下载卡片
- 2026-11-23：指南升至 v1.4，确立“两类空间”：公共区 `lab` 只放整理好的成品，学生默认只读、仅本人提交目录可写；个人区 `home` 为日常工作区（草稿、中间文件），本人读写、互不可见，由学生自行通过 SMB（H:）或 Synology Drive 同步。第四章改为双盘符 L:=lab、H:=home，附录 A/B 与前后口径同步；文献汇总简化为直接写入 `06_Literature`：取消 Lab_ 集合前缀，学生个人库全部文献按 Zotero 顶层集合名建项目、按学生分文件夹，未归类进 `_Unfiled`，清单放 `06_Literature/manifest.csv`；旧版 v1.3 已删除
- 2026-11-23：指南升至 v1.3，文献方案改为“个人 WebDAV 家目录 + 后台按项目汇总”：学生只用个人 Zotero 与自己的 NAS 账号，附件以 `<附件Key>.zip` / `.prop` 落在 `homes/<拼音>/zotero`；NAS 脚本用只读 Zotero API Key 读集合结构、解包并按 `Lab_` 前缀过滤，汇总到 `06_Literature/_Overview/<项目>/<学生>/`，生成 `_Index/manifest.csv`；不再使用 ZotMoov、映射盘符或独立 `zotero` 共享文件夹
- 2026-11-23：指南升至 v1.2，新增学生端附件自动归档流程（ZotFile 已不兼容 Zotero 7+，改用 ZotMoov / Attanger），并将 06_Literature 项目目录扁平化（PDF 直接放项目文件夹，`_Index` / `_Notes` 用下划线前缀）
- 2026-11-23：指南升至 v1.1，新增文献库方案（`06_Literature` 项目化目录、独立 `zotero` 共享文件夹与 WebDAV 配置）及校外访问评估；明确 Zotero WebDAV 仅支持个人库、不支持群组库与项目文件夹
- 2026-11-23：新增《群晖 DS925+ 存储方案与使用指南》，明确 lab 共享目录结构、权限矩阵、校园网 SMB 与 Synology Drive 访问流程
- 2026-11-23：Wiki 全面改为 Word/PDF 文件归档；移除 Markdown 编辑器、模板、turndown/react-markdown；新增 docx 上传校验与 docx-preview 预览；清空旧 Markdown 文档与附件；seed 不再生成示例 SOP
- 2026-11-23：上传上限调整；Cookie 鉴权、上传目录鉴权、文件头校验、每日配额、tokenVersion 上线
- 更早：域名与 HTTPS 部署、默认管理员迁移至 `xiaojs@btbu.edu.cn`
