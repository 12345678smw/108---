# 数据库变更记录（shen_database.md）

> 姓名：【沈明伟】 | 学号：【24001010108】 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
>
> 本文件按执行顺序追加记录所有建库、建表、改表与数据初始化 SQL，禁止覆盖已有内容。
> 仅凭本文件中的 SQL 即可在新机器上完整重建本项目数据库。

## 2026-11-09 初始化数据库与业务表

### 1. 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS shen_tech_db
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE shen_tech_db;
```

### 2. 创建科技新闻表 shen_news

```sql
CREATE TABLE IF NOT EXISTS shen_news (
  shen_news_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻主键 ID',
  shen_news_title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  shen_news_summary VARCHAR(500) NOT NULL COMMENT '新闻摘要',
  shen_news_category VARCHAR(50) NOT NULL COMMENT '新闻分类',
  shen_news_source VARCHAR(100) NOT NULL COMMENT '来源媒体',
  shen_news_author VARCHAR(50) NOT NULL COMMENT '作者',
  shen_news_url VARCHAR(500) NOT NULL COMMENT '原文链接',
  shen_news_publish_time DATETIME NOT NULL COMMENT '发布时间',
  shen_news_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '阅读量',
  shen_news_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记录创建时间',
  PRIMARY KEY (shen_news_id),
  KEY shen_news_category_index (shen_news_category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科技新闻数据表';
```

### 3. 科技新闻测试数据（8 条）

```sql
INSERT INTO shen_news
  (shen_news_title, shen_news_summary, shen_news_category, shen_news_source, shen_news_author, shen_news_url, shen_news_publish_time, shen_news_views)
VALUES
  ('国产开源大模型发布 3.0 版本，推理成本下降四成',
   '新版本在中文理解与代码生成两项评测中刷新开源模型成绩，配套工具链同步开源，中小企业可低成本私有化部署。',
   '人工智能', 'IT之家', '沈明伟', 'https://www.ithome.com/0/792/101.htm', '2026-11-08 09:30:00', 18420),
  ('3nm 制程芯片进入量产爬坡期，AI 算力单价持续走低',
   '多家晶圆厂公布三季度产能规划，先进制程良率改善明显，用于训练推理的加速卡交付周期由 20 周缩短至 11 周。',
   '芯片半导体', '36氪', '李泽言', 'https://36kr.com/p/shen_news_chip_2026', '2026-11-07 14:05:00', 15360),
  ('量子纠错实验取得突破，逻辑量子比特错误率再降一个数量级',
   '研究团队采用表面码方案将逻辑量子比特错误率降至 10 的负六次方量级，为容错量子计算工程化提供关键验证。',
   '量子计算', 'InfoQ', '王思远', 'https://www.infoq.cn/article/shen_news_quantum_2026', '2026-11-06 10:20:00', 9870),
  ('云原生数据库支持向量检索，RAG 应用落地明显提速',
   '主流云厂商在数据库内核中集成向量索引，企业无需额外搭建向量库即可完成检索增强生成应用的检索层建设。',
   '云计算', '阿里云开发者社区', '陈欣然', 'https://developer.aliyun.com/article/shen_news_vector_db', '2026-11-05 16:40:00', 11240),
  ('折叠屏手机三季度出货量创新高，铰链与屏幕工艺成竞争焦点',
   '机构数据显示折叠屏在高端市场份额提升至 18%，铰链寿命与折痕控制成为用户选购的首要关注指标。',
   '智能硬件', '新浪科技', '周子墨', 'https://tech.sina.com.cn/shen_news_fold_2026', '2026-11-04 11:15:00', 7645),
  ('城市级自动驾驶示范区扩容，车路协同进入规模化验证阶段',
   '新增开放测试道路 320 公里，路侧感知设备与云控平台完成联调，重点验证复杂路口与恶劣天气下的接管率。',
   '自动驾驶', '汽车之家', '赵一鸣', 'https://www.autohome.com.cn/shen_news_ad_2026', '2026-11-03 08:50:00', 6890),
  ('开源社区发布新型前端构建工具，冷启动速度提升三倍',
   '工具采用增量编译与原生模块打包方案，在千级组件项目中冷启动耗时从 8 秒降低到 2.6 秒，配置复杂度同步下降。',
   '开源技术', '开源中国', '孙可', 'https://www.oschina.net/news/shen_news_build_tool', '2026-11-02 19:30:00', 14350),
  ('数据安全新规落地，企业零信任架构改造加速',
   '新规明确数据分类分级与访问审计要求，多家企业启动零信任试点，身份治理与终端准入成为改造首要环节。',
   '网络安全', '安全客', '吴桐', 'https://www.anquanke.com/post/shen_news_security_2026', '2026-11-01 13:00:00', 8720);
```

### 4. 创建图文列表数据表 shen_gallery

```sql
CREATE TABLE IF NOT EXISTS shen_gallery (
  shen_gallery_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图文主键 ID',
  shen_gallery_title VARCHAR(200) NOT NULL COMMENT '图文标题',
  shen_gallery_desc VARCHAR(500) NOT NULL COMMENT '图文描述',
  shen_gallery_image VARCHAR(500) NOT NULL COMMENT '网络图片地址',
  shen_gallery_tag VARCHAR(50) NOT NULL COMMENT '图文标签',
  shen_gallery_author VARCHAR(50) NOT NULL COMMENT '作者',
  shen_gallery_publish_date DATE NOT NULL COMMENT '发布日期',
  shen_gallery_likes INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  shen_gallery_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记录创建时间',
  PRIMARY KEY (shen_gallery_id),
  KEY shen_gallery_tag_index (shen_gallery_tag)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='图文列数据表';
```

### 5. 图文列表测试数据（8 条）

```sql
INSERT INTO shen_gallery
  (shen_gallery_title, shen_gallery_desc, shen_gallery_image, shen_gallery_tag, shen_gallery_author, shen_gallery_publish_date, shen_gallery_likes)
VALUES
  ('智能工厂里的机械臂协同作业',
   '产线上的六轴机械臂通过边缘计算网关共享节拍数据，实现多工位协同装配，单线换型时间缩短至 12 分钟。',
   'https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=800&q=80',
   '智能制造', '沈明伟', '2026-11-08', 386),
  ('数据中心液冷机柜巡检',
   '浸没式液冷机柜将单机柜功率密度提升到 40kW，运维人员通过传感器实时监控冷却液温度与流量。',
   'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
   '云计算', '李泽言', '2026-11-07', 274),
  ('城市夜景中的 5G 基站',
   '宏基站与灯杆微站协同组网，在密集城区实现连续覆盖，夜间完成自动化节能调度。',
   'https://images.unsplash.com/photo-1516116216624-53e697fedbea?auto=format&fit=crop&w=800&q=80',
   '通信网络', '王思远', '2026-11-06', 198),
  ('量子计算原型机调试现场',
   '工程师在稀释制冷机旁校准微波控制线路，确保量子比特在毫开尔文温区保持稳定相干时间。',
   'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=800&q=80',
   '量子计算', '陈欣然', '2026-11-05', 452),
  ('团队协作评审产品原型',
   '产品与技术团队围绕交互原型逐条评审需求，用看板同步开发进度与验收标准。',
   'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
   '团队协作', '周子墨', '2026-11-04', 531),
  ('网络安全攻防演练现场',
   '蓝队通过流量分析与终端溯源定位异常访问，红队则尝试绕过边界防护，演练结果直接进入整改清单。',
   'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
   '网络安全', '赵一鸣', '2026-11-03', 367),
  ('新能源车路测数据采集',
   '测试车在开放道路上采集激光雷达与摄像头融合数据，为感知算法迭代提供真实场景样本。',
   'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80',
   '自动驾驶', '孙可', '2026-11-02', 289),
  ('柔性屏折叠测试实验室',
   '屏幕样品在恒温恒湿箱中完成 30 万次折叠测试，工程师逐帧比对折痕与亮度衰减数据。',
   'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
   '智能硬件', '吴桐', '2026-11-01', 615);
```

---

## 2026-11-12 知识库（RAG）数据表

### 6. 创建知识库文档表 shen_kb_document

```sql
CREATE TABLE IF NOT EXISTS shen_kb_document (
  shen_doc_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文档主键 ID',
  shen_doc_name VARCHAR(255) NOT NULL COMMENT '文档名称（含扩展名）',
  shen_doc_type VARCHAR(20) NOT NULL COMMENT '文件类型：docx/doc/pptx/ppt/pdf/txt/md',
  shen_doc_size INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '文件大小（字节）',
  shen_doc_chunk_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '解析出的文本分块数量',
  shen_doc_status VARCHAR(20) NOT NULL DEFAULT 'ready' COMMENT '状态：ready 可用 / failed 解析失败 / archived 归档',
  shen_doc_source VARCHAR(255) NOT NULL DEFAULT '' COMMENT '文件存储路径或来源说明',
  shen_doc_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (shen_doc_id),
  KEY shen_doc_status_index (shen_doc_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文档表';
```

### 7. 创建知识库分块表 shen_kb_chunk

```sql
CREATE TABLE IF NOT EXISTS shen_kb_chunk (
  shen_chunk_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分块主键 ID',
  shen_doc_id INT UNSIGNED NOT NULL COMMENT '所属文档 ID',
  shen_chunk_index INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '文档内分块序号（从 1 开始）',
  shen_chunk_content TEXT NOT NULL COMMENT '分块文本内容',
  shen_chunk_embedding MEDIUMTEXT NULL COMMENT '文本向量（JSON 数组字符串，BGE-M3 生成）',
  shen_chunk_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (shen_chunk_id),
  KEY shen_chunk_doc_index (shen_doc_id),
  CONSTRAINT shen_chunk_doc_fk FOREIGN KEY (shen_doc_id)
    REFERENCES shen_kb_document (shen_doc_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文本分块及向量表';
```

### 8. 知识库文档测试数据（8 条，其中 2 条为内置知识库文件）

```sql
INSERT INTO shen_kb_document
  (shen_doc_name, shen_doc_type, shen_doc_size, shen_doc_chunk_count, shen_doc_status, shen_doc_source, shen_doc_create_time)
VALUES
  ('科技资讯平台客服问答手册.docx', 'docx', 18620, 0, 'ready', 'backend/knowledge/科技资讯平台客服问答手册.docx', '2026-11-12 09:00:00'),
  ('科技资讯平台使用指南.pptx', 'pptx', 24380, 0, 'ready', 'backend/knowledge/科技资讯平台使用指南.pptx', '2026-11-12 09:00:00'),
  ('客服问答手册 V1.0（历史归档）.docx', 'docx', 15240, 0, 'archived', '历史归档：已被新版客服手册替代', '2026-09-18 10:20:00'),
  ('平台使用指南 V0.9（历史归档）.pptx', 'pptx', 21060, 0, 'archived', '历史归档：界面改版前的旧版指南', '2026-08-05 15:40:00'),
  ('2026 年服务条款草稿.pdf', 'pdf', 98400, 0, 'archived', '历史归档：法务评审用草稿', '2026-07-12 11:05:00'),
  ('用户调研纪要.docx', 'docx', 12880, 0, 'archived', '历史归档：需求调研阶段资料', '2026-06-22 16:30:00'),
  ('常见故障排查清单.txt', 'txt', 5320, 0, 'archived', '历史归档：运维交接资料', '2026-05-30 09:45:00'),
  ('产品发布会演讲提纲.ppt', 'ppt', 34200, 0, 'archived', '历史归档：旧版 .ppt 格式演示文稿', '2026-04-16 14:10:00');
```

> 说明：shen_kb_chunk 中的分块内容与向量由后端解析上传文件后自动生成（每份文档约 5～12 个分块），
> 因向量数据体积较大，不便于在文档中逐条保存；在新机器上先执行以上 SQL，再执行
> `node backend/scripts/shen_kb_seed.js` 即可重建全部分块与向量数据。

---

## 2026-11-12 知识库内容调整为「中国古代历史」主题

### 9. 清空原客服类知识库文档（分块由外键级联删除）

```sql
DELETE FROM shen_kb_document;
```

### 10. 重新导入两个历史知识库文件

```sql
-- 以下两个文档由脚本生成并解析入库（含分块与向量），脚本会写入文档元数据
-- node backend/scripts/shen_kb_seed.js
-- 生成文件：backend/knowledge/中国古代历史问答手册.docx（6 个分块）
--           backend/knowledge/中国古代历史专题梳理.pptx（3 个分块）
```

### 11. 历史类归档文档记录（6 条，用于知识库管理列表展示）

```sql
INSERT INTO shen_kb_document
  (shen_doc_name, shen_doc_type, shen_doc_size, shen_doc_chunk_count, shen_doc_status, shen_doc_source, shen_doc_create_time)
VALUES
  ('中国古代史讲义（历史归档）.pdf', 'pdf', 156000, 0, 'archived', '历史归档：课程讲义，已被问答手册替代', '2026-06-10 10:00:00'),
  ('世界古代史资料汇编（历史归档）.docx', 'docx', 98400, 0, 'archived', '历史归档：世界史扩展资料', '2026-05-18 14:30:00'),
  ('先秦诸子思想笔记（历史归档）.docx', 'docx', 32800, 0, 'archived', '历史归档：百家争鸣专题笔记', '2026-04-22 09:15:00'),
  ('唐宋变革研究综述（历史归档）.pdf', 'pdf', 210500, 0, 'archived', '历史归档：研究综述资料', '2026-03-30 16:20:00'),
  ('明清制度变迁讲稿（历史归档）.ppt', 'ppt', 64500, 0, 'archived', '历史归档：旧版 .ppt 讲稿', '2026-02-14 11:00:00'),
  ('历史朝代年表（历史归档）.txt', 'txt', 8600, 0, 'archived', '历史归档：朝代纪年速查表', '2026-01-09 08:40:00');
```

> 当前知识库状态：文档 8 条（可用 2 条、归档 6 条），知识分块 9 个。

---

## 2026-11-16 知识库内容重构为「科技资讯」主题

### 12. 清空历史主题知识库并重新导入科技文档

```sql
DELETE FROM shen_kb_document;
```

```sql
-- 以下两个文档由脚本生成并解析入库（含分块与向量）
-- node backend/scripts/shen_kb_seed.js
-- 生成文件：backend/knowledge/科技资讯平台使用手册.docx（7 个分块）
--           backend/knowledge/前沿科技知识速览.pptx（4 个分块）
```

### 13. 科技类归档文档记录（6 条）

```sql
INSERT INTO shen_kb_document
  (shen_doc_name, shen_doc_type, shen_doc_size, shen_doc_chunk_count, shen_doc_status, shen_doc_source, shen_doc_create_time)
VALUES
  ('2026 人工智能产业观察报告.pdf', 'pdf', 482000, 0, 'archived', '历史归档：AI 产业研究资料', '2026-10-12 10:00:00'),
  ('半导体供应链笔记（历史归档）.docx', 'docx', 76400, 0, 'archived', '历史归档：芯片产业链梳理', '2026-09-08 14:30:00'),
  ('5G 与 6G 技术白皮书摘编.pdf', 'pdf', 268000, 0, 'archived', '历史归档：通信技术资料', '2026-08-19 09:20:00'),
  ('消费电子年度评测汇总（历史归档）.pptx', 'pptx', 325000, 0, 'archived', '历史归档：终端产品评测', '2026-07-25 16:10:00'),
  ('新能源电池技术路线图.pdf', 'pdf', 198000, 0, 'archived', '历史归档：储能与动力电池资料', '2026-06-14 11:00:00'),
  ('科技周报合辑（历史归档）.md', 'md', 15600, 0, 'archived', '历史归档：每周科技动态汇总', '2026-05-06 08:40:00');
```

> 当前知识库状态：文档 8 条（可用 2 条、归档 6 条），知识分块 11 个。




---

## 2026-11-19 用户账号表 shen_user

```sql
CREATE TABLE IF NOT EXISTS shen_user (
  shen_user_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  shen_username VARCHAR(32) NOT NULL COMMENT '用户名（4—20 位字母数字下划线）',
  shen_password VARCHAR(255) NOT NULL COMMENT '密码哈希（scrypt$盐$哈希）',
  shen_nickname VARCHAR(32) NOT NULL COMMENT '昵称',
  shen_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (shen_user_id),
  UNIQUE KEY uk_shen_username (shen_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户账号表';
```

```sql
INSERT IGNORE INTO shen_user (shen_username, shen_password, shen_nickname) VALUES ('shen_keji01', 'scrypt$b1a714e49e3f87c4f4b9fa6b65d6643b$30b362db1dcb03bdf49fcd78d1719823ebd4ab532c35ec91dd36286488f32ce018950f2dfb91bf60acde8256215b49caf891dc9de4b4af58c52d64423c6f275f', '科技观察员01');
INSERT IGNORE INTO shen_user (shen_username, shen_password, shen_nickname) VALUES ('shen_keji02', 'scrypt$22af9c02ef33fcca028b47440cd637af$183c5d98091bdde722dbf1d156a6a808dba10231cfd512433ca2479945a358d6ec51245b3d33c8956dd5a95662d2ffe82d8e9c01face83435858d7d7c7412ee4', '科技观察员02');
INSERT IGNORE INTO shen_user (shen_username, shen_password, shen_nickname) VALUES ('shen_keji03', 'scrypt$f3224f2cfacab997a2c13a4a208107cc$0065adb80280e5e583eb23661ebfe8e4446f68c2f875489baa5eeb11b7851d76ce90154ca44cf6774ea6ef4174a1f88adfd3a23e2ca821bb58897867c7a66494', '科技观察员03');
INSERT IGNORE INTO shen_user (shen_username, shen_password, shen_nickname) VALUES ('shen_keji04', 'scrypt$269589c178b315fefda9b7dd3824f3e3$d29bd24de66c79ef91636d4b8c3f72ffae32fc50a045e4421c7b3ebd0fd47d7afe871c4ff600786dd462095b552322debfe4e23ddf8b55c5faab962cb89f39aa', '科技观察员04');
INSERT IGNORE INTO shen_user (shen_username, shen_password, shen_nickname) VALUES ('shen_keji05', 'scrypt$7ee18cd09d3e0f53bd5c0b4f83fb156a$da52e59ecb88acd46922c4f55ff74d35258f5f1b8b497646ce2902907a3d2c34b1fb174eec99abb7b8ffa588000951901ded44fc3acd1531d3f32718b4caff31', '科技观察员05');
INSERT IGNORE INTO shen_user (shen_username, shen_password, shen_nickname) VALUES ('shen_keji06', 'scrypt$c3b4b5caa1f875ecbc9351c080724a9b$cc57e85f29c64bc593b4efd42b9258065ab278a022b94cbc44bdf511544081eaf29c9d7ca674ccd97865e22bb1873c247d5e5b003ece99be59a36c1cf7e64384', '科技观察员06');
INSERT IGNORE INTO shen_user (shen_username, shen_password, shen_nickname) VALUES ('shen_admin', 'scrypt$dd2ce752fa72542f35eaab3ca263ca92$6299a8476efb4d5756e9782a8ac852bfc15a869ab8444be4b02f829b2c559ab9b0feb1f03d232b550a7e3ffe0c3899824499e6e1a6a1423cd1e35ecc03d14c75', '平台管理员');
INSERT IGNORE INTO shen_user (shen_username, shen_password, shen_nickname) VALUES ('shen_guest', 'scrypt$5d32badcb694514ecebb8db9717f4433$1b0f18ca4a84720b1254bb14f03f9f9a78a50439dcd75818635430b611c58acc06d0a1ef4e6a6c60b728df5cb57549a3d3334d1be68b5c07eba8872d1415c8d1', '访客体验账号');
```

> 说明：测试账号密码分别为 Keji@2026（shen_keji01—06）、Admin@2026（shen_admin）、Guest@2026（shen_guest），入库均为 scrypt 加盐哈希；通过注册接口新增的用户由后端实时写入本表。

### 2026-11-19 数据恢复（测试误删后按种子数据回填）

```sql
INSERT INTO shen_news
  (shen_news_id, shen_news_title, shen_news_summary, shen_news_category, shen_news_source, shen_news_author, shen_news_url, shen_news_publish_time, shen_news_views)
VALUES
  (1, '国产开源大模型发布 3.0 版本，推理成本下降四成', '新版本在中文理解与代码生成两项评测中刷新开源模型成绩，配套工具链同步开源，中小企业可低成本私有化部署。', '人工智能', 'IT之家', '沈明伟', 'https://www.ithome.com/0/792/101.htm', '2026-11-08 09:30:00', 18420),
  (2, '3nm 制程芯片进入量产爬坡期，AI 算力单价持续走低', '多家晶圆厂公布三季度产能规划，先进制程良率改善明显，用于训练推理的加速卡交付周期由 20 周缩短至 11 周。', '芯片半导体', '36氪', '李泽言', 'https://36kr.com/p/shen_news_chip_2026', '2026-11-07 14:05:00', 15360),
  (3, '量子纠错实验取得突破，逻辑量子比特错误率再降一个数量级', '研究团队采用表面码方案将逻辑量子比特错误率降至 10 的负六次方量级，为容错量子计算工程化提供关键验证。', '量子计算', 'InfoQ', '王思远', 'https://www.infoq.cn/article/shen_news_quantum_2026', '2026-11-06 10:20:00', 9870);
```

```sql
-- 2026-11-23 恢复被测试删除的第 1 条图文记录
INSERT INTO shen_gallery
  (shen_gallery_id, shen_gallery_title, shen_gallery_desc, shen_gallery_image, shen_gallery_tag, shen_gallery_author, shen_gallery_publish_date, shen_gallery_likes)
VALUES
  (1, '智能工厂里的机械臂协同作业', '产线上的六轴机械臂通过边缘计算网关共享节拍数据，实现多工位协同装配，单线换型时间缩短至 12 分钟。', 'https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=800&q=80', '智能制造', '沈明伟', '2026-11-08', 386);
```
