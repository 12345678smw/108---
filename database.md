# database.md

> 本文件记录 AI 新闻功能所使用的 Supabase 数据库全部信息，可据此在新环境完整重建。
> 姓名：沈明伟 · 学号：24001010108 · 更新时间：2026-11-23

## 一、项目连接信息

| 项目 | 值 |
| --- | --- |
| 平台 | Supabase（PostgreSQL） |
| Project Ref | `ahynnlhikingjluqiasl` |
| Project URL | `https://ahynnlhikingjluqiasl.supabase.co` |
| REST 接口前缀 | `https://ahynnlhikingjluqiasl.supabase.co/rest/v1/` |
| 数据表 | `public.shen_ai_news` |
| 访问角色 | `anon`（只读） |

### 前端使用的公开密钥

```text
apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFoeW5ubGhpa2luZ2psdXFpYXNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MTQ4MDEsImV4cCI6MjExMDk5MDgwMX0.iHgNEV2JEJUiUv760iJNtz7DqmK7q1TyNeKH3xBPE48
```

> 说明：该密钥为 anon（匿名）角色密钥，仅具备 `select` 权限，可安全用于前端；请勿使用 service_role 密钥。

## 二、表结构

```sql
create table if not exists public.shen_ai_news (
  shen_ai_news_id bigserial primary key,
  shen_ai_news_title text not null,
  shen_ai_news_summary text not null,
  shen_ai_news_category text not null,
  shen_ai_news_source text,
  shen_ai_news_author text,
  shen_ai_news_cover text,
  shen_ai_news_published_at timestamptz not null default now(),
  shen_ai_news_views integer not null default 0,
  shen_ai_news_created_at timestamptz not null default now()
);

create index if not exists shen_ai_news_published_idx
  on public.shen_ai_news (shen_ai_news_published_at desc);
```

### 字段说明

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `shen_ai_news_id` | bigserial | 主键，自增 |
| `shen_ai_news_title` | text | 新闻标题，非空 |
| `shen_ai_news_summary` | text | 摘要，非空 |
| `shen_ai_news_category` | text | 分类（大模型、AI芯片、智能体等） |
| `shen_ai_news_source` | text | 来源媒体 |
| `shen_ai_news_author` | text | 作者 |
| `shen_ai_news_cover` | text | 封面图网络地址 |
| `shen_ai_news_published_at` | timestamptz | 发布时间，列表按其倒序 |
| `shen_ai_news_views` | integer | 阅读量，默认 0 |
| `shen_ai_news_created_at` | timestamptz | 入库时间，默认当前时间 |

## 三、行级安全（RLS）与授权

```sql
alter table public.shen_ai_news enable row level security;

create policy "shen_ai_news_public_read" on public.shen_ai_news
  for select to anon, authenticated using (true);

grant usage on schema public to anon, authenticated;
grant select on public.shen_ai_news to anon, authenticated;
```

> 该表只允许读取，不开放匿名写入；后续如需后台管理写入，应新增带鉴权的接口或使用 service_role 密钥在服务端操作。

## 三之二、实时订阅（Realtime）

在 Supabase 表编辑器中将该表“实时”开启，等价于执行：

```sql
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'shen_ai_news'
  ) then
    alter publication supabase_realtime add table public.shen_ai_news;
  end if;
end $$;

alter table public.shen_ai_news replica identity full;
```

前端不使用 SDK，直接通过 WebSocket 订阅：

```javascript
const ws = new WebSocket(
  'wss://ahynnlhikingjluqiasl.supabase.co/realtime/v1/websocket?apikey=' + ANON_KEY + '&vsn=1.0.0'
);
ws.onopen = () => ws.send(JSON.stringify({
  topic: 'realtime:public:shen_ai_news',
  event: 'phx_join',
  payload: { config: { postgres_changes: [{ event: '*', schema: 'public', table: 'shen_ai_news' }] } },
  ref: '1'
}));
```

订阅成功后，数据库的新增 / 修改 / 删除会实时推送，页面自动刷新列表并在接口行显示“实时已更新 · 时间”。

## 四、初始化数据（20 条）

```sql
insert into public.shen_ai_news
  (shen_ai_news_title, shen_ai_news_summary, shen_ai_news_category, shen_ai_news_source, shen_ai_news_author, shen_ai_news_cover, shen_ai_news_published_at, shen_ai_news_views)
values
  ('国产开源大模型 3.0 发布，推理成本再降四成', '新版本在中文理解与代码生成评测中刷新开源成绩，配套工具链同步开源，中小企业可低成本私有化部署。', '大模型', 'IT之家', '沈明伟', 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80', '2026-11-22 09:30:00+08', 18420),
  ('多模态智能体首次通过企业级任务评测', '在包含文档、表格与图表的复合任务中，智能体自主规划步骤并调用工具，完成率达到 87%。', '智能体', '机器之心', '李泽言', 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=900&q=80', '2026-11-21 14:10:00+08', 15260),
  ('3nm AI 加速芯片量产爬坡，算力单价持续走低', '多家晶圆厂良率改善，训练卡交付周期由 20 周缩短至 11 周，云厂商同步下调推理实例价格。', 'AI芯片', '36氪', '周子墨', 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80', '2026-11-20 10:05:00+08', 21370),
  ('AI 编程助手进入“仓库级”重构时代', '新版本可读取整个代码仓库上下文，完成跨文件重构与测试补全，大型项目接入成本明显下降。', 'AI编程', 'InfoQ', '王思远', 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80', '2026-11-19 16:40:00+08', 17650),
  ('端侧小模型跑进千元机，离线助手成标配', '量化后模型体积压缩至 1.8GB，支持离线摘要、翻译与语音转写，隐私数据不再出端。', '端侧AI', '量子位', '陈欣然', 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=80', '2026-11-18 11:20:00+08', 12980),
  ('具身智能机器人进驻汽车工厂总装线', '双臂机器人完成线束插接与螺栓紧固工序，单班次节拍稳定在 42 秒，良品率达 99.2%。', '具身智能', '新浪科技', '赵一鸣', 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=900&q=80', '2026-11-17 08:45:00+08', 16830),
  ('检索增强生成进入“混合检索 + 重排”阶段', '向量召回与关键词检索并行，配合交叉编码器重排，企业问答命中率平均提升 19 个百分点。', 'RAG', '阿里云开发者社区', '沈明伟', 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80', '2026-11-16 15:30:00+08', 9870),
  ('医疗大模型通过执业医师模拟考试', '在 600 道临床综合题测试中得分超过及格线 23 分，辅助问诊场景已进入三甲医院试点。', '医疗AI', '健康时报', '林知夏', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80', '2026-11-15 09:55:00+08', 13450),
  ('开源社区发布多智能体协作框架', '框架内置任务分解、角色分配与结果校验机制，一周内获得两万星标，插件生态快速扩张。', '开源生态', 'GitHub Blog', '张一凡', 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=900&q=80', '2026-11-14 20:15:00+08', 11020),
  ('AI 视频生成时长突破 60 秒，一致性明显提升', '新模型通过关键帧记忆机制保持人物与场景连贯，广告与短剧制作开始规模化试用。', '多模态', '极客公园', '苏晚晴', 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=900&q=80', '2026-11-13 13:05:00+08', 24780),
  ('向量数据库下沉到数据库内核', '主流数据库在存储层集成向量索引，RAG 应用无需额外维护向量库，运维复杂度显著降低。', '基础设施', 'InfoQ', '陈欣然', 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=900&q=80', '2026-11-12 10:40:00+08', 8760),
  ('高校开设“提示词工程与智能体设计”课程', '课程覆盖提示词设计、检索增强与智能体编排，首批 32 所高校将其纳入人工智能专业选修。', '教育AI', '中国教育报', '林知夏', 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80', '2026-11-11 17:25:00+08', 6540),
  ('AI 安全评测标准草案公开征求意见', '草案覆盖幻觉率、越狱攻击与数据泄露三类指标，要求上线前完成基线评测并留存报告。', '政策与产业', '工信部网站', '周子墨', 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80', '2026-11-10 09:00:00+08', 7320),
  ('语音大模型实现 12 种方言实时互译', '模型在粤语、川渝话等方言上识别准确率超过 92%，会议同传延迟控制在 800 毫秒以内。', '语音AI', '科大讯飞', '王思远', 'https://images.unsplash.com/photo-1589254065878-42c9da997008?auto=format&fit=crop&w=900&q=80', '2026-11-09 14:50:00+08', 10430),
  ('自动驾驶端到端大模型开启城区规模验证', '无图方案在 12 个城市开放测试，复杂路口接管率环比下降 31%，雨季场景表现仍待观察。', '自动驾驶', '汽车之家', '赵一鸣', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80', '2026-11-08 08:30:00+08', 14160),
  ('AI 生成内容标识新规落地，平台上线水印能力', '主要平台对生成图片、音视频增加显式与隐式标识，提供一键检测与投诉入口。', '政策与产业', '网信办', '苏晚晴', 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=900&q=80', '2026-11-07 11:10:00+08', 5980),
  ('千卡集群训练效率优化，MFU 提升至 58%', '通过通信重叠与显存复用，千卡集群有效算力利用率创新高，单次训练成本下降约三成。', '基础设施', '智算前沿', '张一凡', 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=80', '2026-11-06 16:00:00+08', 8120),
  ('AI 客服接管八成常见问题，人工转向复杂工单', '企业客服中心数据显示，标准化问题由智能体闭环处理，人工坐席转向投诉与售后协调。', '企业应用', '36氪', '李泽言', 'https://images.unsplash.com/photo-1553775282-20af80779df7?auto=format&fit=crop&w=900&q=80', '2026-11-05 10:20:00+08', 9670),
  ('视觉语言模型实现工业质检零样本迁移', '无需重新标注即可识别新品类缺陷，产线换型调试时间由两周缩短到两天。', '工业AI', '机器之心', '沈明伟', 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80', '2026-11-04 09:15:00+08', 7460),
  ('智能眼镜接入实时翻译，AR 助手走向日常', '新品支持 40 种语言字幕投射与会议纪要生成，整机重量降至 46 克，续航约 8 小时。', '消费电子', 'IT之家', '陈欣然', 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&w=900&q=80', '2026-11-03 13:35:00+08', 11890);
```

## 五、接口调用方式

前端直接使用 PostgREST，无需后端代理：

```javascript
const url = 'https://ahynnlhikingjluqiasl.supabase.co/rest/v1/shen_ai_news' +
  '?select=*&order=shen_ai_news_published_at.desc';

fetch(url, {
  headers: {
    apikey: ANON_KEY,
    Authorization: 'Bearer ' + ANON_KEY
  }
}).then(res => res.json()).then(console.log);
```

对应页面：`frontend/ai_news.html`（分类筛选与关键字搜索在前端完成）。

## 六、验证

```sql
-- 记录总数（应为 20）
select count(*) from public.shen_ai_news;

-- 分类分布
select shen_ai_news_category, count(*)
from public.shen_ai_news
group by shen_ai_news_category
order by count(*) desc;
```

已验证：`GET /rest/v1/shen_ai_news?select=*` 返回 `Content-Range: 0-19/20`，前端页面正常渲染 20 条新闻。

## 七、变更记录

| 时间 | 操作 |
| --- | --- |
| 2026-11-23 | 创建 `public.shen_ai_news` 表、倒序索引、RLS 只读策略，写入 20 条 AI 新闻数据 |
| 2026-11-23 | 补充 `anon` / `authenticated` 的 schema usage 与表 select 授权（PostgREST 曾返回 401 / 42501） |
| 2026-11-23 | 开启 `shen_ai_news` 的 Realtime 订阅（加入 `supabase_realtime` 发布、`replica identity full`），前端改为 WebSocket 实时刷新 |

---

# 二、页面导航表 `public.shen_portal_page`

> 用途：驱动新首页、三个分类聚合页与页面管理页的导航数据。
> 读取：前端直接调用 PostgREST（anon，只读）；写入：Supabase Edge Function `shen-portal-pages`（service_role）。

## 2.1 表结构

```sql
create table if not exists public.shen_portal_page (
  shen_page_id bigserial primary key,
  shen_page_title text not null,
  shen_page_desc text not null default '',
  shen_page_url text not null,
  shen_page_category text not null check (shen_page_category in ('frontend', 'supabase', 'api')),
  shen_page_sort integer not null default 100,
  shen_page_featured boolean not null default false,
  shen_page_status text not null default 'active' check (shen_page_status in ('active', 'hidden')),
  shen_page_created_at timestamptz not null default now(),
  shen_page_updated_at timestamptz not null default now()
);

create index if not exists shen_portal_page_category_idx
  on public.shen_portal_page (shen_page_category, shen_page_sort);
```

### 字段说明

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `shen_page_id` | bigserial | 主键，自增 |
| `shen_page_title` | text | 页面标题，非空，不超过 60 字 |
| `shen_page_desc` | text | 页面描述，默认空字符串，不超过 200 字 |
| `shen_page_url` | text | 页面链接，非空，以 `./`、`/`、`http(s)://` 开头 |
| `shen_page_category` | text | 分类：`frontend` 纯前端 / `supabase` 云端 / `api` 后台接口 |
| `shen_page_sort` | integer | 排序值，越小越靠前，默认 100 |
| `shen_page_featured` | boolean | 是否首页精选，默认 `false` |
| `shen_page_status` | text | 状态：`active` 上架 / `hidden` 隐藏，默认 `active` |
| `shen_page_created_at` | timestamptz | 创建时间，默认当前时间 |
| `shen_page_updated_at` | timestamptz | 更新时间，默认当前时间（Edge Function 修改时自动刷新） |

## 2.2 行级安全（RLS）与授权

```sql
alter table public.shen_portal_page enable row level security;

create policy "shen_portal_page_select" on public.shen_portal_page
  for select to anon, authenticated using (true);

grant usage on schema public to anon, authenticated;
grant select on public.shen_portal_page to anon, authenticated;

-- Edge Function 以 service_role 执行写操作，需显式授权表与自增序列
grant select, insert, update, delete on public.shen_portal_page to service_role;
grant usage, select on sequence public.shen_portal_page_shen_page_id_seq to service_role;
```

> 说明：不开放匿名写入，所有增删改都必须经过 Edge Function 校验；前端仅持 anon key 只读。

## 2.3 初始化数据（12 条）

```sql
insert into public.shen_portal_page
  (shen_page_title, shen_page_desc, shen_page_url, shen_page_category, shen_page_sort, shen_page_featured, shen_page_status)
values
  ('个人简历', '大学生求职简历网页，深色科技风配 Canvas 粒子背景动画，支持打印与导出 PDF', './resume.html', 'frontend', 1, true, 'active'),
  ('AI 新闻列表', '数据存储于 Supabase，前端通过 PostgREST 接口实时读取，支持分类筛选与关键词搜索', './ai_news.html', 'supabase', 1, false, 'active'),
  ('Supabase AI 对话', '前端直接调用 Supabase Edge Function，大模型 API Key 存放在函数环境变量中，支持多轮对话', './supabase_chat.html', 'supabase', 2, false, 'active'),
  ('数据库连接测试', '输入 MySQL 用户名与密码，查看后端接口返回的连接结果', './database.html', 'api', 1, false, 'active'),
  ('科技新闻列表', '读取 shen_news 数据表，展示 8 条科技新闻与接口地址', './news.html', 'api', 2, false, 'active'),
  ('图文列表', '读取 shen_gallery 数据表，以图文卡片形式展示网络图片', './gallery.html', 'api', 3, false, 'active'),
  ('AI 智能对话', '通过后端代理调用大模型接口，与 AI 进行多轮问答', './chat.html', 'api', 4, false, 'active'),
  ('科技资讯知识库', '上传平台手册与行业文档自动解析入库，基于知识库回答平台功能与前沿科技问题', './knowledge.html', 'api', 5, false, 'active'),
  ('科技资讯评论分析', '上传科技产品与资讯评论 Excel，大模型分类好评 / 中评 / 差评，饼状图呈现分布并提取精选评论', './review.html', 'api', 6, false, 'active'),
  ('智能识别（语音 / 图像）', '上传音频自动转写为文字，上传图片检测目标类别、置信度与坐标，全链路日志输出到控制台', './recognition.html', 'api', 7, false, 'active'),
  ('用户登录与注册', 'scrypt 密码加密、图形验证码、签名令牌持久化登录状态，含实时表单校验', './login.html', 'api', 8, false, 'active'),
  ('后台管理系统', '新闻 / 图文 / 用户三实体增删改查，支持搜索与分页；仪表盘图表由真实接口数据驱动，未登录自动拦截', './admin_login.html', 'api', 9, false, 'active');
```

## 2.4 接口调用方式

读取（PostgREST，按分类与排序返回）：

```javascript
const url = 'https://ahynnlhikingjluqiasl.supabase.co/rest/v1/shen_portal_page' +
  '?select=*&order=shen_page_category.asc,shen_page_sort.asc,shen_page_id.asc';
fetch(url, {
  headers: { apikey: ANON_KEY, Authorization: 'Bearer ' + ANON_KEY }
}).then(res => res.json()).then(console.log);
```

写入（Edge Function `shen-portal-pages`）：

```javascript
fetch('https://ahynnlhikingjluqiasl.supabase.co/functions/v1/shen-portal-pages', {
  method: 'POST',
  headers: {
    apikey: ANON_KEY,
    Authorization: 'Bearer ' + ANON_KEY,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ shen_action: 'create', shen_page: { /* 页面字段 */ } })
}).then(res => res.json()).then(console.log);
```

对应页面：

| 页面 | 说明 |
| --- | --- |
| `frontend/index.html` | 新首页，精选简历横幅 + 三分类预览 |
| `frontend/portal_frontend.html` | 纯前端页面聚合页 |
| `frontend/portal_supabase.html` | Supabase 页面聚合页 |
| `frontend/portal_api.html` | 后台接口页面聚合页 |
| `frontend/portal_admin.html` | 页面管理（新增 / 编辑 / 上下架 / 删除） |

## 2.5 验证

```sql
-- 记录总数（应为 12）
select count(*) from public.shen_portal_page;

-- 分类分布
select shen_page_category, count(*)
from public.shen_portal_page
group by shen_page_category
order by shen_page_category;
```

已验证：`GET /rest/v1/shen_portal_page?select=*` 返回 12 条记录；Edge Function 新增 / 修改 / 删除均返回 `code = 0`，
管理页刷新后列表与首页同步。

## 2.6 变更记录

| 时间 | 操作 |
| --- | --- |
| 2026-11-26 | 创建 `public.shen_portal_page` 表、分类排序索引、RLS 只读策略，写入 12 条页面导航数据 |
| 2026-11-26 | 补充 `service_role` 表与序列授权，解决 Edge Function 返回 `permission denied for table shen_portal_page` |
| 2026-11-26 | 部署 Edge Function `shen-portal-pages`（create / update / delete），前端管理页接入 |
