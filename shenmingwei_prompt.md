# 提示词记录（shenmingwei_prompt.md）

> 姓名：【沈明伟】 | 学号：【24001010108】 | 大模型：DeepSeek-V4.1-Flash
>
> 本文件一律追加写入，禁止覆盖已有内容。记录格式：时间 | 提示词全文 | 大模型名称

---

## 2026-11-09 16:05:00 | 大模型：DeepSeek-V4.1-Flash

**提示词全文：**

在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8108（你的学号后3位），
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库：  MySQL （用户名root、密码：****），
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 shen_ 开头
- 每个文件头部包含注释块：
  姓名：【沈明伟】 | 学号：【24001010108】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- shenmingwei_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/shen_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/shen_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败
## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外

---

## 2026-11-09 16:16:56 | 大模型：DeepSeek-V4.1-Flash

**提示词全文：**

请基于 vibe coding 全栈项目开发流程，初始化本项目，严格按照下面全部需求实现：
前置环境：node.js 24+，使用cnpm。

## 任务清单
1. 执行 git init，生成 .gitignore 文件，需要排除 node_modules、.env，完成首次git提交。
2. 按照 AGENTS.md 规则搭建前后端目录骨架，安装项目所需依赖。
3. 编写前端首页 index.html：
    - 页面包含姓名、学号、项目名称、项目类别
    - 页面内放置所有后续html页面的超链接导航
    - 增加 canvas 背景动画
    - 页面布局美观
4. 在项目根目录创建 readme.md，写入学号、姓名信息。
5. 在根目录创建用于启动后台的 bat 运行脚本文件。
6. 数据库模块（使用MySQL，sqlite不需要）：
    - 新建 database.html 页面，提供用户名、密码输入框，用来连接MySQL数据库
    - 默认账号：用户名root，密码root
    - 连接成功/失败都要有页面提示，页面展示后端接口地址与返回的数据内容
7. 开发科技新闻列表页面：新闻数据存储在MySQL数据表中，网页展示后端接口链接和新闻数据。
8. 开发图文列表页面：新建一张数据表存放图文数据，图片可使用网络图片，网页展示后端接口链接和图文数据。

请先梳理项目目录结构，确认方案后开始编写代码。
