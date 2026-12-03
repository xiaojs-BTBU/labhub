# 部署到阿里云服务器（官网 + 内部平台）

本文说明如何把本地修改后的网站更新到阿里云服务器。适用于本次合并之后的版本：同一个服务同时提供实验室官网和内部平台 Lab Hub。

## 一、上线后的地址

| 地址 | 内容 | 谁能访问 |
| --- | --- | --- |
| `https://labaroma.cn/` | 实验室官网首页 | 所有人 |
| `https://labaroma.cn/research.html` 等 | 官网各栏目页（研究方向、新闻、研究成果、团队、资源、招生、联系） | 所有人 |
| `https://labaroma.cn/hub/` | 内部平台 Lab Hub（公告、SOP 与手册、数据台账、成员名单） | 实验室成员，需登录 |

合并前内部平台直接挂在 `https://labaroma.cn/` 下。合并后它移到了 `/hub/`。旧地址 `/login`、`/wiki`、`/datasets`、`/members`、`/register` 会自动跳转到新地址，收藏夹里的旧链接仍然能打开。**第一次上线前，请在组里通知一下新的内部平台地址。**

## 二、服务器现状

| 项目 | 值 |
| --- | --- |
| 项目目录 | `/opt/labhub` |
| 数据目录 | `/opt/labhub/data`（数据库 `labhub.db` 和上传的文件，**不要删除或覆盖**） |
| 环境变量文件 | `/opt/labhub/.env`（密钥和邀请码，**不要覆盖**） |
| 容器名 | `labhub`，只监听服务器本机的 `127.0.0.1:3000` |
| 对外访问 | 宿主机 Nginx（`/etc/nginx/conf.d/labhub.conf`）把 443 端口反向代理到 3000 |

Nginx 是把整个站点转发到 3000 端口，官网和 `/hub/` 都由同一个容器处理，所以**这次更新不需要改 Nginx 配置**。如果 `labhub.conf` 里曾经为特定路径（例如 `/login`）单独写过规则，请先确认这些规则不会挡住官网页面。

服务器的登录账号和密码请向管理员获取，不要写进本文或代码仓库。

## 三、每次更新的步骤

### 第 1 步：本地确认能正常运行

在项目根目录（`D:\zzw\aroma-lab`）打开终端：

```powershell
npm run build
```

```powershell
npm start
```

浏览器打开 <http://localhost:3000>（官网）和 <http://localhost:3000/hub/>（内部平台），确认页面正常后按 `Ctrl + C` 停止。

### 第 2 步：打包代码

打包时**排除**依赖、构建产物、本地数据和本地 `.env`，这些内容要么由服务器自己生成，要么不能覆盖服务器上的版本：

```powershell
tar -czf ..\labhub-update.tar.gz --exclude=node_modules --exclude=client/node_modules --exclude=client/dist --exclude=data --exclude=.env --exclude=.git .
```

完成后，在 `D:\zzw` 下会得到 `labhub-update.tar.gz`。

### 第 3 步：上传到服务器

```powershell
scp ..\labhub-update.tar.gz root@<服务器IP>:/opt/
```

也可以用 WinSCP、FinalShell 等图形工具，把文件拖到服务器的 `/opt/` 目录。

### 第 4 步：在服务器上备份并解压

先用 SSH 登录服务器：

```powershell
ssh root@<服务器IP>
```

以下命令在服务器上执行。先备份数据和当前代码，出问题可以回退：

```bash
cd /opt
tar -czf labhub-backup-$(date +%Y%m%d-%H%M).tar.gz --exclude=labhub/node_modules labhub
```

解压新代码，覆盖到项目目录（压缩包里不含 `data` 和 `.env`，所以不会动到它们）：

```bash
tar -xzf /opt/labhub-update.tar.gz -C /opt/labhub
```

### 第 5 步：重新构建并启动

```bash
cd /opt/labhub
docker compose up -d --build
```

构建大约需要几分钟。容器启动时会自动同步数据库结构，已有数据不受影响。

### 第 6 步：检查

```bash
docker compose ps
docker compose logs --tail 30
curl -s http://127.0.0.1:3000/api/health
```

`/api/health` 返回 `{"ok":true}` 即后端正常。日志里应能看到这两行：

```
实验室官网: http://localhost:3000/
内部平台 Lab Hub: http://localhost:3000/hub/
```

然后在自己电脑的浏览器里检查：

- `https://labaroma.cn/`：显示官网首页，导航栏各栏目都能打开；
- `https://labaroma.cn/hub/`：跳到内部平台登录页，登录后四个模块正常；
- `https://labaroma.cn/wiki`：自动跳到 `https://labaroma.cn/hub/wiki`；
- 浏览器缓存可能显示旧页面，按 `Ctrl + F5` 强制刷新。

全部正常后，可以删掉服务器上的 `/opt/labhub-update.tar.gz`。备份包建议保留最近几份。

## 四、出问题时回退

用第 4 步生成的备份包恢复，再重新构建：

```bash
cd /opt
docker compose -f labhub/docker-compose.yml down
mv labhub labhub-failed
tar -xzf labhub-backup-<日期>.tar.gz
cd labhub
docker compose up -d --build
```

`labhub-failed` 目录确认无用后再删除。

## 五、只改官网内容时

官网的文字和数据都在 `site/` 目录：

| 想改的内容 | 文件 |
| --- | --- |
| 论文、新闻、仪器、学生名单、负责人办公地点 | `site/assets/data.js` |
| 各栏目页的文字 | `site/` 下对应的 `.html`，例如团队页是 `site/team.html` |
| 照片、地图 | `site/assets/img/` |
| 样式、动画 | `site/assets/site.css`、`site/assets/site.js` |

官网文件会被打包进容器，所以**改完后同样要走一遍第 2 至第 6 步**，只改文字也一样。

## 六、常见问题

**构建时卡在下载依赖或 Prisma 引擎很久不动**

服务器在国内，访问 npm 官方源和 Prisma 下载服务器可能很慢。可以在 `Dockerfile` 两个阶段的 `npm ci` 之前各加一行，改用国内镜像：

```dockerfile
RUN npm config set registry https://registry.npmmirror.com
ENV PRISMA_ENGINES_MIRROR=https://registry.npmmirror.com/-/binary/prisma
```

**打开 `https://labaroma.cn/hub/` 显示"内部平台前端尚未构建"**

说明镜像里缺少前端构建产物。确认用的是 `docker compose up -d --build`（带 `--build`），并检查构建日志里 `npm run build` 是否报错。

**官网正常，但内部平台登录后又跳回登录页**

检查 `/opt/labhub/.env` 里的 `JWT_SECRET` 是否被改动或清空。改动后所有人的登录状态都会失效，需要重新登录。

**页面上的旧内容一直不变**

先按 `Ctrl + F5` 强制刷新。仍然不变时，用 `docker compose logs --tail 30` 确认容器已经重启，并确认上传的压缩包是新打的。

## 七、安全提醒

- 不要把 `.env`、`data` 目录或服务器密码提交到 Git，也不要发到群里。
- `handsoff.md` 记录过服务器 root 密码曾在对话中暴露，建议尽快修改密码，并改用 SSH 密钥登录。
- 生产环境的 `JWT_SECRET` 必须是随机长字符串；`INIT_ADMIN_PASSWORD` 只在数据库为空时生效，管理员上线后应在页面里自行修改密码。
