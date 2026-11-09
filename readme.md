# 科技资讯全栈平台

- 姓名：沈明伟
- 学号：24001010108
- 项目类别：Web 全栈开发（Node.js + Express + MySQL，RESTful + MVC）
- 前端：原生 HTML、CSS、JavaScript（无任何第三方库与 CDN）
- 后端：Node.js + Express，接口统一前缀 `/api/`，服务端口 `8108`

## 页面

| 页面 | 说明 |
| --- | --- |
| frontend/index.html | 首页：个人信息、页面导航、Canvas 背景动画 |
| frontend/database.html | MySQL 连接测试：输入用户名、密码，查看接口返回 |
| frontend/news.html | 科技新闻列表：读取 shen_news 表 |
| frontend/gallery.html | 图文列表：读取 shen_gallery 表 |

## 启动方式

1. 安装依赖：`cd backend` 后执行 `cnpm i`（失败时使用 `npm i`）
2. 确认 `backend/.env` 中的数据库凭据正确
3. 双击根目录 `shen_start_backend.bat`，或执行 `cd backend && node app.js`
4. 浏览器访问 `http://localhost:8108/index.html`

## 目录结构

```
网页开发/
├── frontend/          前端静态页面（css / js / fonts / images）
├── backend/           后端服务（config / models / controllers / routes）
│   ├── shen_interface.md   接口记录
│   └── shen_database.md    数据库 SQL 记录
├── shenmingwei_prompt.md   提示词记录
└── shen_start_backend.bat  后端启动脚本
```
