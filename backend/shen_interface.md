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
