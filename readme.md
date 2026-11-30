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
| frontend/chat.html | AI 智能对话：后端代理调用硅基流动大模型 |
| frontend/knowledge.html | 知识库问答（RAG）：文件上传、解析入库、文档管理与知识库问答 |
| frontend/review.html | 科技资讯评论情感分析：上传科技评论 Excel，大模型分类好评 / 中评 / 差评，饼状图与精选评论 |
| frontend/recognition.html | 智能识别：麦克风录音或上传音频转文字、图片目标检测（类别 / 置信度 / 坐标），全链路控制台日志 |
| frontend/login.html | 用户登录：实时表单校验、图形验证码、签名令牌持久化登录状态 |
| frontend/register.html | 用户注册：密码强度提示、scrypt 加密存储、重复用户名校验 |
| frontend/admin_login.html | 后台登录：登录鉴权入口，未登录访问后台自动跳转至此 |
| frontend/admin.html | 后台仪表盘：统计卡片 + 4 个 Canvas 图表（分类柱状、格式环形、注册折线、阅读量条形） |
| frontend/admin_news.html | 新闻管理：列表 / 搜索 / 分页 / 详情 / 新增 / 编辑 / 删除 |
| frontend/admin_gallery.html | 图文管理：列表 / 搜索 / 分页 / 详情 / 新增 / 编辑 / 删除 |
| frontend/admin_users.html | 用户管理：列表 / 搜索 / 分页 / 详情 / 新增 / 编辑 / 删除（密码加密存储） |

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
