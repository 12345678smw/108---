# 接口文档（shen_interface.md）

> 姓名：【沈明伟】 | 学号：【24001010108】 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
>
> 服务地址：`http://localhost:8108`，所有接口以 `/api/` 为前缀，统一响应格式：
> `{ "code": 0, "msg": "提示信息", "data": { } }`，`code = 0` 成功，非 0 失败。

---

## 1. 测试 MySQL 数据库连接

- 接口路径：`/api/shen_db/connect`
- HTTP 方法：`POST`
- 请求参数（JSON Body，所有字段可缺省，缺省时使用 `backend/.env` 配置）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| shen_user | string | 否 | MySQL 用户名，默认 root |
| shen_password | string | 否 | MySQL 密码 |
| shen_host | string | 否 | 数据库地址，默认 127.0.0.1 |
| shen_port | number | 否 | 数据库端口，默认 3306 |
| shen_database | string | 否 | 目标数据库名，默认 shen_tech_db |

请求示例：

```json
{
  "shen_user": "root",
  "shen_password": "root",
  "shen_host": "127.0.0.1",
  "shen_port": 3306,
  "shen_database": "shen_tech_db"
}
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "MySQL 数据库连接成功",
  "data": {
    "shen_connected": true,
    "shen_target": {
      "shen_host": "127.0.0.1",
      "shen_port": 3306,
      "shen_user": "root",
      "shen_database": "shen_tech_db"
    },
    "shen_mysql_version": "9.0.1",
    "shen_current_user": "root@localhost",
    "shen_server_time": "2026-11-09T10:00:00.000Z",
    "shen_databases": ["information_schema", "shen_tech_db", "mysql"],
    "shen_tables": [
      { "shen_table_name": "shen_gallery", "shen_table_rows": 8 },
      { "shen_table_name": "shen_news", "shen_table_rows": 8 }
    ]
  }
}
```

失败响应示例：

```json
{
  "code": 1,
  "msg": "MySQL 数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)",
  "data": {
    "shen_connected": false,
    "shen_target": {
      "shen_host": "127.0.0.1",
      "shen_port": 3306,
      "shen_user": "root",
      "shen_database": "shen_tech_db"
    },
    "shen_error_code": "ER_ACCESS_DENIED_ERROR",
    "shen_error_message": "Access denied for user 'root'@'localhost' (using password: YES)"
  }
}
```

- 修改时间：2026-11-09

---

## 2. 获取科技新闻列表

- 接口路径：`/api/shen_news/list`
- HTTP 方法：`GET`
- 请求参数：无

请求示例：

```
GET http://localhost:8108/api/shen_news/list
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "科技新闻列表获取成功",
  "data": {
    "shen_total": 8,
    "shen_list": [
      {
        "shen_news_id": 1,
        "shen_news_title": "国产开源大模型发布 3.0 版本，推理成本下降四成",
        "shen_news_summary": "新版本在中文理解与代码生成两项评测中刷新开源模型成绩……",
        "shen_news_category": "人工智能",
        "shen_news_source": "IT之家",
        "shen_news_author": "沈明伟",
        "shen_news_url": "https://www.ithome.com/0/792/101.htm",
        "shen_news_publish_time": "2026-11-08T01:30:00.000Z",
        "shen_news_views": 18420
      }
    ]
  }
}
```

- 修改时间：2026-11-09

---

## 3. 获取图文列表

- 接口路径：`/api/shen_gallery/list`
- HTTP 方法：`GET`
- 请求参数：无

请求示例：

```
GET http://localhost:8108/api/shen_gallery/list
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "图文列表获取成功",
  "data": {
    "shen_total": 8,
    "shen_list": [
      {
        "shen_gallery_id": 1,
        "shen_gallery_title": "智能工厂里的机械臂协同作业",
        "shen_gallery_desc": "产线上的六轴机械臂通过边缘计算网关共享节拍数据……",
        "shen_gallery_image": "https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=800&q=80",
        "shen_gallery_tag": "智能制造",
        "shen_gallery_author": "沈明伟",
        "shen_gallery_publish_date": "2026-11-08T00:00:00.000Z",
        "shen_gallery_likes": 386
      }
    ]
  }
}
```

- 修改时间：2026-11-09

---

## 4. AI 对话（后端代理调用硅基流动大模型）

- 接口路径：`/api/shen_chat/completions`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| shen_messages | array | 是 | 对话历史，元素为 `{ role, content }`，role 取 user / assistant，后端取最后 20 条 |

请求示例：

```json
{
  "shen_messages": [
    { "role": "user", "content": "你好，请介绍一下你自己" }
  ]
}
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "AI 回复成功",
  "data": {
    "shen_reply": "你好，我是本项目接入的 AI 助手……",
    "shen_model": "deepseek-ai/DeepSeek-V4-Flash",
    "shen_finish_reason": "stop",
    "shen_usage": { "prompt_tokens": 36, "completion_tokens": 58, "total_tokens": 94 },
    "shen_create_time": "2026-11-12T08:30:00.000Z"
  }
}
```

失败响应示例：

```json
{
  "code": 1,
  "msg": "大模型接口调用失败：Invalid token",
  "data": null
}
```

补充说明：API Key 只存放在 `backend/.env` 的 `SILICONFLOW_API_KEY`，由后端代理调用上游接口，前端不接触密钥；后端会在服务端控制台打印发送给大模型的请求数据与上游返回的原始数据，前端在浏览器控制台打印同样的收发数据。

- 修改时间：2026-11-12

---

## 5. 知识库（RAG）相关接口

知识库采用“上传 → 解析 → 分块 → BGE-M3 向量化 → 存入 MySQL → 检索 topK → 拼上下文调用大模型”的流程。

### 5.1 上传知识库文件

- 接口路径：`/api/shen_kb/upload`
- HTTP 方法：`POST`（`multipart/form-data`）
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| shen_file | file | 是 | 支持 docx / doc / pptx / ppt / pdf / txt / md，单文件 ≤ 10MB |

请求示例：

```
curl -X POST http://localhost:8108/api/shen_kb/upload -F "shen_file=@D:/资料/客服手册.docx"
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "文件《客服手册.docx》已成功加入知识库，共生成 5 个知识片段",
  "data": {
    "shen_doc_id": 11,
    "shen_doc_name": "客服手册.docx",
    "shen_doc_type": "docx",
    "shen_chunk_count": 5
  }
}
```

失败响应示例：

```json
{ "code": 1, "msg": "文件解析失败：未能从文件中解析到有效文本，请确认文件内容或另存为 .docx / .pptx 后重试", "data": null }
```

- 修改时间：2026-11-12

### 5.2 查询知识库文档列表

- 接口路径：`/api/shen_kb/documents`
- HTTP 方法：`GET`
- 请求参数：无

成功响应示例：

```json
{
  "code": 0,
  "msg": "知识库文档列表获取成功",
  "data": {
    "shen_total": 8,
    "shen_ready_total": 2,
    "shen_chunk_total": 8,
    "shen_list": [
      {
        "shen_doc_id": 12,
        "shen_doc_name": "科技资讯平台使用指南.pptx",
        "shen_doc_type": "pptx",
        "shen_doc_size": 90753,
        "shen_doc_chunk_count": 3,
        "shen_doc_status": "ready",
        "shen_doc_source": "backend/knowledge/科技资讯平台使用指南.pptx",
        "shen_doc_create_time": "2026-11-12T08:22:00.000Z"
      }
    ]
  }
}
```

- 修改时间：2026-11-12

### 5.3 删除知识库文档

- 接口路径：`/api/shen_kb/documents/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id` 为文档 ID，文档分块由外键级联删除

请求示例：

```
DELETE http://localhost:8108/api/shen_kb/documents/13
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "文档《shen_upload_test.txt》已删除",
  "data": { "shen_doc_id": 13, "shen_affected": 1 }
}
```

- 修改时间：2026-11-12

### 5.4 基于知识库的问答

- 接口路径：`/api/shen_kb/ask`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| shen_question | string | 是 | 用户问题，最长 500 字 |

请求示例：

```json
{ "shen_question": "知识库支持上传哪些文件格式？" }
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "知识库问答成功",
  "data": {
    "shen_question": "知识库支持上传哪些文件格式？",
    "shen_answer": "根据参考资料，知识库支持 docx、doc、pptx、ppt、pdf、txt、md 共七种格式，单个文件不超过 10MB。",
    "shen_references": [
      {
        "shen_doc_name": "科技资讯平台客服问答手册.docx",
        "shen_chunk_index": 2,
        "shen_score": 0.7503,
        "shen_content": "问题 3：知识库支持上传哪些文件格式？……"
      }
    ],
    "shen_model": "deepseek-ai/DeepSeek-V4-Flash",
    "shen_usage": { "prompt_tokens": 812, "completion_tokens": 56, "total_tokens": 868 }
  }
}
```

失败响应示例：

```json
{ "code": 1, "msg": "知识库为空，请先在页面上传知识库文件（支持 docx / doc / pptx / ppt / pdf / txt / md）", "data": null }
```

补充说明：后端会在控制台打印检索到的知识片段、`[shen_kb_service] 发送给大模型的数据` 与 `大模型返回的数据`；前端在浏览器控制台打印 `【知识库问答】发送给大模型的数据` 与 `【知识库问答】大模型返回的数据`。

- 修改时间：2026-11-12

---

## 6. 商业评论情感分类接口

### 6.1 上传 Excel 并完成情感分类

- 接口路径：`/api/shen_review/analyze`
- HTTP 方法：`POST`（`multipart/form-data`）
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| shen_file | file | 是 | xlsx / xls 文件，≤5MB，单次最多 200 条评论；表头需包含“评论内容”（可选“用户昵称”“评分”） |

请求示例：

```
curl -X POST http://localhost:8108/api/shen_review/analyze -F "shen_file=@D:/评论.xlsx"
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "分析完成，共处理 20 条科技评论",
  "data": {
    "shen_file_name": "shen_sample_watch_reviews.xlsx",
    "shen_model": "deepseek-ai/DeepSeek-V4-Flash",
    "shen_total": 20,
    "shen_distribution": [
      { "shen_sentiment": "好评", "shen_count": 6, "shen_percent": 30 },
      { "shen_sentiment": "中评", "shen_count": 6, "shen_percent": 30 },
      { "shen_sentiment": "差评", "shen_count": 8, "shen_percent": 40 }
    ],
    "shen_reviews": [
      {
        "shen_index": 1,
        "shen_nickname": "ruoxi",
        "shen_rating": 5,
        "shen_content": "屏幕在强光下依然清晰，运动时抬腕亮屏很灵敏。",
        "shen_sentiment": "好评",
        "shen_reason": "功能表现优秀，明确满意"
      }
    ],
    "shen_featured": [
      {
        "shen_index": 1,
        "shen_nickname": "ruoxi",
        "shen_rating": 5,
        "shen_content": "屏幕在强光下依然清晰，运动时抬腕亮屏很灵敏。",
        "shen_sentiment": "好评",
        "shen_reason": "功能表现优秀，明确满意"
      }
    ]
  }
}
```

失败响应示例：

```json
{ "code": 1, "msg": "未识别到评论内容列，请确保表头包含“评论内容”或“评论”列", "data": null }
```

补充说明：

- 后端按每批 10 条调用大模型，服务端控制台打印 `[shen_review_service] 第 N 批发送给大模型的数据` 与 `大模型返回的数据`
- 前端在浏览器控制台打印 `【科技评论分析】发送给大模型的数据` 与 `【科技评论分析】大模型返回的数据`
- 精选评论规则：每类情感取内容最长的 2 条，共 6 条
- 示例数据文件：`frontend/samples/` 下 3 个 xlsx，每个 20 条，可通过页面直接下载

- 修改时间：2026-11-16

> 2026-11-16 调整：知识库内容由古代历史主题重构为**科技资讯平台**主题，
> 系统提示词改为“科技资讯平台知识库助手”，内置文档更换为《科技资讯平台使用手册.docx》与
> 《前沿科技知识速览.pptx》，归档记录同步替换为科技类文档；接口路径与返回结构保持不变。

> 2026-11-16 调整：为与项目“科技资讯平台”主题保持一致，接口语义由商业评论调整为**科技产品与科技资讯评论**，
> 系统提示词、示例数据文件与页面文案同步更新，接口路径与返回结构保持不变。
> 示例文件：`frontend/samples/shen_sample_phone_reviews.xlsx`（智能手机）、
> `shen_sample_watch_reviews.xlsx`（智能手表）、`shen_sample_ai_news_reviews.xlsx`（科技资讯 App），每个 20 条。

---

## 10. 语音识别（音频转文字）

- 接口路径：`/api/shen_recognition/voice`
- HTTP 方法：`POST`（multipart/form-data）
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| shen_file | file | 是 | 音频文件，支持 wav / mp3 / m4a / flac / ogg / aac / webm，≤10MB |

请求示例：

```bash
curl -X POST http://localhost:8108/api/shen_recognition/voice -F "shen_file=@shen_voice_demo.wav"
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "语音识别完成",
  "data": {
    "shen_file_name": "shen_voice_demo.wav",
    "shen_mime_type": "audio/wav",
    "shen_size": 193338,
    "shen_format": "wav",
    "shen_duration_seconds": 5,
    "shen_language": "Chinese",
    "shen_text": "你好，这是一段语音识别功能测试。",
    "shen_confidence": null,
    "shen_model": "FunAudioLLM/SenseVoiceSmall",
    "shen_elapsed_ms": 1175
  }
}
```

> 说明：SenseVoiceSmall 为端到端识别模型，接口不返回置信度字段，故 `shen_confidence` 为 null，服务端日志会同时打印该说明。
- 修改时间：2026-11-16

## 11. 图像识别（目标检测与坐标）

- 接口路径：`/api/shen_recognition/image`
- HTTP 方法：`POST`（multipart/form-data）
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| shen_file | file | 是 | 图片文件，支持 jpg / jpeg / png / webp / bmp，≤5MB |

请求示例：

```bash
curl -X POST http://localhost:8108/api/shen_recognition/image -F "shen_file=@shen_image_demo.jpg"
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "图像识别完成，共检测到 7 个目标",
  "data": {
    "shen_file_name": "shen_image_demo.jpg",
    "shen_mime_type": "image/jpeg",
    "shen_size": 143648,
    "shen_width": 800,
    "shen_height": 533,
    "shen_format": "jpeg",
    "shen_objects": [
      { "shen_label": "汽车", "shen_bbox": [49, 477, 513, 905], "shen_confidence": 0.98 }
    ],
    "shen_description": "一排深蓝色汽车停在停车场",
    "shen_model": "Qwen/Qwen3-VL-8B-Instruct",
    "shen_elapsed_ms": 6051,
    "shen_usage": { "prompt_tokens": 1391, "completion_tokens": 201, "total_tokens": 1592 }
  }
}
```

> 说明：坐标基于原图像素，服务端已对模型返回的坐标做范围裁剪，并兼容模型返回 0—1 归一化坐标的情况。
- 修改时间：2026-11-16

---

## 12. 获取图形验证码

- 接口路径：`/api/shen_auth/captcha`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "验证码获取成功",
  "data": {
    "shen_captcha_id": "9f2c6a1d8b7e4f0a3c5d6e7f",
    "shen_captcha_svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" ...>…</svg>"
  }
}
```

> 说明：验证码 4 位，5 分钟内有效且一次性使用；SVG 由后端生成，前端直接插入页面。
- 修改时间：2026-11-19

## 13. 用户注册

- 接口路径：`/api/shen_auth/register`
- HTTP 方法：`POST`（application/json）
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| shen_username | string | 是 | 4—20 位字母、数字或下划线 |
| shen_nickname | string | 否 | 昵称，默认与用户名相同 |
| shen_password | string | 是 | 6—20 位，需包含字母和数字 |
| shen_confirm | string | 是 | 确认密码，需与密码一致 |
| shen_captcha_id | string | 是 | 验证码接口返回的标识 |
| shen_captcha_code | string | 是 | 用户输入的 4 位验证码 |

请求示例：

```json
{
  "shen_username": "shen_test2026",
  "shen_nickname": "测试用户",
  "shen_password": "Test@2026",
  "shen_confirm": "Test@2026",
  "shen_captcha_id": "9f2c6a1d8b7e4f0a3c5d6e7f",
  "shen_captcha_code": "DVQL"
}
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "注册成功，请使用新账号登录",
  "data": { "shen_user_id": 9, "shen_username": "shen_test2026", "shen_nickname": "测试用户" }
}
```

失败示例：

```json
{ "code": 2, "msg": "该用户名已被注册，请更换后重试", "data": null }
```

- 修改时间：2026-11-19

## 14. 用户登录

- 接口路径：`/api/shen_auth/login`
- HTTP 方法：`POST`（application/json）
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| shen_username | string | 是 | 用户名 |
| shen_password | string | 是 | 明文密码（后端以 scrypt 哈希比对） |
| shen_captcha_id | string | 是 | 验证码标识 |
| shen_captcha_code | string | 是 | 4 位验证码 |

成功响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "shen_token": "eyJzaGVuX3VzZXJfaWQiOjEs... .Xr7d9w",
    "shen_expires_in": 604800,
    "shen_user": {
      "shen_user_id": 1,
      "shen_username": "shen_keji01",
      "shen_nickname": "科技观察员01",
      "shen_created_at": "2026-11-19T07:38:54.000Z"
    }
  }
}
```

> 说明：令牌为 HMAC-SHA256 签名的无状态令牌，有效期 7 天，前端保存至 localStorage 并在请求头携带 `Authorization: Bearer <token>`。
- 修改时间：2026-11-19

## 15. 获取当前登录用户

- 接口路径：`/api/shen_auth/me`
- HTTP 方法：`GET`
- 请求参数：请求头 `Authorization: Bearer <token>`
- 成功响应示例：

```json
{
  "code": 0,
  "msg": "登录状态有效",
  "data": {
    "shen_user": {
      "shen_user_id": 1,
      "shen_username": "shen_keji01",
      "shen_nickname": "科技观察员01",
      "shen_created_at": "2026-11-19T07:38:54.000Z"
    }
  }
}
```

- 失效响应示例：

```json
{ "code": 401, "msg": "登录状态已失效，请重新登录", "data": null }
```

- 修改时间：2026-11-19

## 16. 退出登录

- 接口路径：`/api/shen_auth/logout`
- HTTP 方法：`POST`
- 请求参数：无（令牌为无状态签名令牌，客户端清除即可）
- 响应格式：

```json
{ "code": 0, "msg": "已退出登录", "data": null }
```

- 修改时间：2026-11-19

---

## 17. 后台管理接口（统一鉴权）

- 接口前缀：`/api/shen_admin`
- 鉴权方式：请求头 `Authorization: Bearer <登录令牌>`，未登录或令牌失效统一返回 HTTP 401
- 统一响应：`{ "code": 0, "msg": "…", "data": { … } }`

### 17.1 仪表盘统计

- 路径：`GET /api/shen_admin/stats`
- 响应示例：

```json
{
  "code": 0,
  "msg": "统计数据获取成功",
  "data": {
    "shen_cards": { "shen_news": 8, "shen_gallery": 8, "shen_users": 10, "shen_documents": 8, "shen_chunks": 11 },
    "shen_news_categories": [ { "shen_label": "人工智能", "shen_value": 1 } ],
    "shen_news_views": [ { "shen_label": "国产开源大模型发布 3.0 版本…", "shen_value": 5200 } ],
    "shen_kb_formats": [ { "shen_label": "docx", "shen_value": 2 } ],
    "shen_user_trend": [ { "shen_label": "11-19", "shen_value": 8 } ]
  }
}
```

### 17.2 列表（搜索 + 分页）

- 路径：`GET /api/shen_admin/{entity}?keyword=&page=1&pageSize=5`
- entity 取值：`news`（科技新闻）、`gallery`（图文专题）、`users`（用户账号）
- 参数：keyword 模糊匹配各实体搜索字段；page 从 1 开始；pageSize 5—50

```json
{
  "code": 0,
  "msg": "列表获取成功",
  "data": {
    "shen_list": [ { "shen_news_id": 1, "shen_news_title": "…" } ],
    "shen_total": 8,
    "shen_page": 1,
    "shen_page_size": 5,
    "shen_pages": 2
  }
}
```

### 17.3 详情 / 新增 / 修改 / 删除

| 操作 | 方法与路径 | 说明 |
| --- | --- | --- |
| 详情 | `GET /api/shen_admin/{entity}/{id}` | 返回 `data.shen_item` 完整字段（用户不含密码） |
| 新增 | `POST /api/shen_admin/{entity}` | 新闻必填标题、分类；图文必填标题、图片；用户必填用户名、昵称、密码（scrypt 加密） |
| 修改 | `PUT /api/shen_admin/{entity}/{id}` | 仅更新提交的字段；用户不修改用户名，密码留空则不修改 |
| 删除 | `DELETE /api/shen_admin/{entity}/{id}` | 返回受影响行数 |

新增新闻请求示例：

```json
{
  "shen_news_title": "量子计算新突破",
  "shen_news_summary": "摘要内容",
  "shen_news_category": "前沿科技",
  "shen_news_source": "科技日报",
  "shen_news_author": "沈明伟",
  "shen_news_publish_time": "2026-11-19 16:30:00",
  "shen_news_views": 0
}
```

未登录响应示例（HTTP 401）：

```json
{ "code": 401, "msg": "未登录或登录状态已失效，请重新登录", "data": null }
```

- 修改时间：2026-11-19

---

## 18. Supabase Edge Function：AI 对话接口

- 接口路径：`https://ahynnlhikingjluqiasl.supabase.co/functions/v1/shen-ai-chat`
- HTTP 方法：`POST`（另有 `OPTIONS` 用于跨域预检）
- 运行环境：Supabase Edge Function（Deno），`verify_jwt = true`
- 请求头：

| 请求头 | 值 |
| --- | --- |
| `Content-Type` | `application/json` |
| `apikey` | Supabase anon key |
| `Authorization` | `Bearer <Supabase anon key>` |

- 请求参数：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `shen_messages` | array | 是 | 对话消息列表，1—30 条 |
| `shen_messages[].role` | string | 是 | `user` 或 `assistant` |
| `shen_messages[].content` | string | 是 | 消息内容，单条不超过 4000 字 |

请求示例：

```json
{
  "shen_messages": [
    { "role": "user", "content": "请用一句话介绍你自己" }
  ]
}
```

- 响应格式（成功，HTTP 200）：

```json
{
  "code": 0,
  "msg": "对话成功",
  "data": {
    "shen_reply": "我是科技资讯平台的 AI 助手……",
    "shen_model": "deepseek-ai/DeepSeek-V4-Flash",
    "shen_usage": { "prompt_tokens": 45, "completion_tokens": 91, "total_tokens": 136 },
    "shen_duration_ms": 3588
  }
}
```

- 响应格式（失败）：`{ "code": 1, "msg": "服务异常：具体原因", "data": null }`，HTTP 状态码为 400 / 405 / 500 / 502。
- 说明：大模型 API Key 与模型名通过 Edge Function 环境变量 `SHEN_LLM_API_KEY`、`SHEN_LLM_MODEL` 注入，前端不接触密钥；
  上游接口为 `https://api.siliconflow.cn/v1/chat/completions`，函数服务端会打印发送与返回的完整数据。
- 前端页面：`frontend/supabase_chat.html`（样式 `css/shen_supabase_chat.css`，脚本 `js/shen_supabase_chat.js`）
- 修改时间：2026-11-26

---

## 19. Supabase Edge Function：页面导航管理接口

- 接口路径：`https://ahynnlhikingjluqiasl.supabase.co/functions/v1/shen-portal-pages`
- HTTP 方法：`POST`（另有 `OPTIONS` 用于跨域预检）
- 运行环境：Supabase Edge Function（Deno），`verify_jwt = true`，服务端使用 `SUPABASE_SERVICE_ROLE_KEY` 操作数据
- 请求头：

| 请求头 | 值 |
| --- | --- |
| `Content-Type` | `application/json` |
| `apikey` | Supabase anon key |
| `Authorization` | `Bearer <Supabase anon key>` |

- 请求参数（通过 `shen_action` 区分动作）：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `shen_action` | string | 是 | `create` / `update` / `delete` |
| `shen_page` | object | create 必填 | 页面字段对象，见下表 |
| `shen_page_id` | number | update / delete 必填 | 要操作的页面主键 |

`shen_page` 字段：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `shen_page_title` | string | 是 | 页面标题，不超过 60 字 |
| `shen_page_desc` | string | 否 | 页面描述，不超过 200 字，默认空字符串 |
| `shen_page_url` | string | 是 | 页面链接，需以 `./`、`/`、`http://`、`https://` 开头，不超过 300 字 |
| `shen_page_category` | string | 是 | `frontend` / `supabase` / `api` |
| `shen_page_sort` | number | 否 | 排序值，整数，默认 100，越小越靠前 |
| `shen_page_featured` | boolean | 否 | 是否首页精选，默认 `false` |
| `shen_page_status` | string | 否 | `active` / `hidden`，默认 `active` |

新增请求示例：

```json
{
  "shen_action": "create",
  "shen_page": {
    "shen_page_title": "个人简历",
    "shen_page_desc": "大学生求职简历网页",
    "shen_page_url": "./resume.html",
    "shen_page_category": "frontend",
    "shen_page_sort": 1,
    "shen_page_featured": true,
    "shen_page_status": "active"
  }
}
```

修改请求示例（字段可选，仅传需要变更的部分）：

```json
{
  "shen_action": "update",
  "shen_page_id": 1,
  "shen_page": { "shen_page_title": "个人简历（新版）" }
}
```

删除请求示例：

```json
{
  "shen_action": "delete",
  "shen_page_id": 13
}
```

- 响应格式（成功，HTTP 200）：

```json
{
  "code": 0,
  "msg": "新增成功",
  "data": {
    "shen_page": {
      "shen_page_id": 13,
      "shen_page_title": "个人简历",
      "shen_page_desc": "大学生求职简历网页",
      "shen_page_url": "./resume.html",
      "shen_page_category": "frontend",
      "shen_page_sort": 1,
      "shen_page_featured": true,
      "shen_page_status": "active",
      "shen_page_created_at": "2026-11-26T08:00:00.000Z",
      "shen_page_updated_at": "2026-11-26T08:00:00.000Z"
    }
  }
}
```

- 响应格式（失败）：`{ "code": 1, "msg": "具体错误原因", "data": null }`，HTTP 状态码为 400 / 404 / 405 / 500。
- 读取接口（前端直接调用 PostgREST，只读）：

```text
GET https://ahynnlhikingjluqiasl.supabase.co/rest/v1/shen_portal_page
  ?select=*&order=shen_page_category.asc,shen_page_sort.asc,shen_page_id.asc
```

响应为页面对象数组，例如：

```json
[
  {
    "shen_page_id": 1,
    "shen_page_title": "个人简历",
    "shen_page_category": "frontend",
    "shen_page_status": "active",
    "shen_page_featured": true,
    "shen_page_sort": 1
  }
]
```

- 前端页面：`frontend/index.html`、`frontend/portal_frontend.html`、`frontend/portal_supabase.html`、
  `frontend/portal_api.html`、`frontend/portal_admin.html`
- 修改时间：2026-11-26
