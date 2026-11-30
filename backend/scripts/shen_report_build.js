/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 项目报告生成脚本（依据《LLM应用设计-实验指导书》的报告要求编排）
 * 输出：桌面 24001010108-沈明伟.docx
 * 用法：node backend/scripts/shen_report_build.js
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, BorderStyle, ImageRun,
  ShadingType, VerticalAlign
} = require('docx');

const SHEN_SCREEN_DIR = path.join(os.tmpdir(), 'trae', 'screenshots');
const SHEN_DESKTOP = path.join(os.homedir(), 'Desktop');
const SHEN_OUT = path.join(SHEN_DESKTOP, '24001010108-沈明伟.docx');

// 常用文本格式
const SHEN_BODY_FONT = '等线';
const SHEN_HEAD_FONT = '微软雅黑';

/**
 * 正文段落
 * @param {string} shen_text 文本
 * @param {Object} shen_options 选项（bold/indent/align/size/color/spaceAfter）
 * @returns {Paragraph}
 */
function shen_p(shen_text, shen_options = {}) {
  return new Paragraph({
    alignment: shen_options.align || AlignmentType.JUSTIFIED,
    spacing: { line: 360, after: shen_options.spaceAfter === undefined ? 120 : shen_options.spaceAfter, before: 0 },
    indent: shen_options.indent === undefined ? { firstLine: 480 } : shen_options.indent,
    children: [
      new TextRun({
        text: shen_text,
        bold: !!shen_options.bold,
        size: shen_options.size || 22,
        color: shen_options.color || '1F2D3D',
        font: { ascii: SHEN_BODY_FONT, eastAsia: SHEN_BODY_FONT }
      })
    ]
  });
}

/**
 * 居中段落（封面等）
 */
function shen_center(shen_text, shen_size, shen_bold, shen_color, shen_after) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: shen_after === undefined ? 160 : shen_after, line: 360 },
    children: [new TextRun({
      text: shen_text,
      bold: !!shen_bold,
      size: shen_size,
      color: shen_color || '1F2D3D',
      font: { ascii: SHEN_HEAD_FONT, eastAsia: SHEN_HEAD_FONT }
    })]
  });
}

/**
 * 一级标题
 */
function shen_h1(shen_text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore: true,
    spacing: { before: 320, after: 160 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: '2F6FB0' } },
    children: [new TextRun({
      text: shen_text,
      bold: true,
      size: 32,
      color: '0B2545',
      font: { ascii: SHEN_HEAD_FONT, eastAsia: SHEN_HEAD_FONT }
    })]
  });
}

/**
 * 二级标题
 */
function shen_h2(shen_text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 100 },
    children: [new TextRun({
      text: shen_text,
      bold: true,
      size: 26,
      color: '2F6FB0',
      font: { ascii: SHEN_HEAD_FONT, eastAsia: SHEN_HEAD_FONT }
    })]
  });
}

/**
 * 三级标题
 */
function shen_h3(shen_text) {
  return new Paragraph({
    spacing: { before: 160, after: 80 },
    children: [new TextRun({
      text: shen_text,
      bold: true,
      size: 23,
      color: '1B3A5C',
      font: { ascii: SHEN_HEAD_FONT, eastAsia: SHEN_HEAD_FONT }
    })]
  });
}

/**
 * 项目符号列表
 */
function shen_bullet(shen_items) {
  return shen_items.map((shen_item) => new Paragraph({
    bullet: { level: 0 },
    spacing: { line: 340, after: 80 },
    children: [new TextRun({
      text: shen_item,
      size: 22,
      color: '1F2D3D',
      font: { ascii: SHEN_BODY_FONT, eastAsia: SHEN_BODY_FONT }
    })]
  }));
}

/**
 * 表格单元格
 */
function shen_cell(shen_text, shen_isHead, shen_width) {
  return new TableCell({
    width: { size: shen_width, type: WidthType.PERCENTAGE },
    verticalAlign: VerticalAlign.CENTER,
    shading: shen_isHead ? { type: ShadingType.CLEAR, fill: 'E9F1FA' } : undefined,
    margins: { top: 90, bottom: 90, left: 110, right: 110 },
    children: [new Paragraph({
      spacing: { line: 300 },
      children: [new TextRun({
        text: String(shen_text),
        bold: !!shen_isHead,
        size: 20,
        color: shen_isHead ? '0B2545' : '33465C',
        font: { ascii: SHEN_BODY_FONT, eastAsia: SHEN_BODY_FONT }
      })]
    })]
  });
}

/**
 * 三线表
 */
function shen_table(shen_headers, shen_rows, shen_widths) {
  const shen_border = { style: BorderStyle.SINGLE, size: 4, color: 'BFCEDD' };
  const shen_borders = { top: shen_border, bottom: shen_border, left: shen_border, right: shen_border };
  const shen_widthList = shen_widths || shen_headers.map(() => Math.floor(100 / shen_headers.length));

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: shen_headers.map((shen_header, shen_index) =>
          shen_cell(shen_header, true, shen_widthList[shen_index]))
      }),
      ...shen_rows.map((shen_row) => new TableRow({
        children: shen_row.map((shen_value, shen_index) =>
          shen_cell(shen_value, false, shen_widthList[shen_index]))
      }))
    ],
    borders: shen_borders
  });
}

/**
 * 读取图片像素宽高（支持 PNG / JPEG）
 * @param {Buffer} shen_buffer 图片数据
 * @returns {{width:number, height:number}|null} 尺寸
 */
function shen_readImageSize(shen_buffer) {
  try {
    if (shen_buffer.length > 24 && shen_buffer.toString('ascii', 1, 4) === 'PNG') {
      return { width: shen_buffer.readUInt32BE(16), height: shen_buffer.readUInt32BE(20) };
    }
    if (shen_buffer[0] === 0xff && shen_buffer[1] === 0xd8) {
      let shen_index = 2;
      while (shen_index < shen_buffer.length - 9) {
        if (shen_buffer[shen_index] !== 0xff) {
          shen_index += 1;
          continue;
        }
        const shen_marker = shen_buffer[shen_index + 1];
        if (shen_marker >= 0xc0 && shen_marker <= 0xcf && [0xc4, 0xc8, 0xcc].indexOf(shen_marker) === -1) {
          return {
            height: shen_buffer.readUInt16BE(shen_index + 5),
            width: shen_buffer.readUInt16BE(shen_index + 7)
          };
        }
        if (shen_marker === 0xd8 || shen_marker === 0xd9 || (shen_marker >= 0xd0 && shen_marker <= 0xd7)) {
          shen_index += 2;
          continue;
        }
        const shen_length = shen_buffer.readUInt16BE(shen_index + 2);
        if (shen_length <= 0) {
          return null;
        }
        shen_index += 2 + shen_length;
      }
    }
    return null;
  } catch (shen_error) {
    return null;
  }
}

/**
 * 按原图比例计算报告中的显示尺寸（限制最大宽高，避免变形或超出页面）
 * @param {Buffer} shen_buffer 图片数据
 * @param {number} shen_maxWidth 最大宽（pt）
 * @param {number} shen_maxHeight 最大高（pt）
 * @returns {{width:number, height:number}} 显示尺寸
 */
function shen_displaySize(shen_buffer, shen_maxWidth, shen_maxHeight) {
  const shen_size = shen_readImageSize(shen_buffer);
  if (!shen_size || !shen_size.width || !shen_size.height) {
    return { width: shen_maxWidth, height: Math.round(shen_maxWidth * 0.62) };
  }
  const shen_ratio = shen_size.height / shen_size.width;
  let shen_width = shen_maxWidth;
  let shen_height = Math.round(shen_width * shen_ratio);
  if (shen_height > shen_maxHeight) {
    shen_height = shen_maxHeight;
    shen_width = Math.round(shen_height / shen_ratio);
  }
  return { width: shen_width, height: shen_height };
}

/**
 * 插入截图并附图注
 */
function shen_figure(shen_fileName, shen_caption, shen_width) {
  const shen_path = path.join(SHEN_SCREEN_DIR, shen_fileName);
  if (!fs.existsSync(shen_path)) {
    return [shen_p('（截图缺失：' + shen_fileName + '）', { color: 'D64545' })];
  }
  const shen_buffer = fs.readFileSync(shen_path);
  const shen_size = shen_displaySize(shen_buffer, shen_width || 430, 600);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 60 },
      children: [new ImageRun({
        data: shen_buffer,
        transformation: { width: shen_size.width, height: shen_size.height }
      })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [new TextRun({
        text: shen_caption,
        size: 18,
        color: '6B7C8F',
        font: { ascii: SHEN_BODY_FONT, eastAsia: SHEN_BODY_FONT }
      })]
    })
  ];
}

/**
 * 代码 / 日志块
 */
function shen_code(shen_text) {
  const shen_lines = String(shen_text).split('\n');
  return new Paragraph({
    spacing: { before: 80, after: 160, line: 260 },
    shading: { type: ShadingType.CLEAR, fill: 'F4F7FA' },
    border: {
      left: { style: BorderStyle.SINGLE, size: 12, color: '2F6FB0' },
      top: { style: BorderStyle.SINGLE, size: 2, color: 'DCE6F0' },
      bottom: { style: BorderStyle.SINGLE, size: 2, color: 'DCE6F0' },
      right: { style: BorderStyle.SINGLE, size: 2, color: 'DCE6F0' }
    },
    indent: { left: 220, right: 160 },
    children: shen_lines.flatMap((shen_line, shen_index) => {
      const shen_runs = [new TextRun({
        text: shen_line,
        size: 17,
        font: { ascii: 'Consolas', eastAsia: '等线' },
        color: '24405F'
      })];
      if (shen_index < shen_lines.length - 1) {
        shen_runs.push(new TextRun({ break: 1 }));
      }
      return shen_runs;
    })
  });
}

// 截图尺寸（控制台图较宽，单独设置）
const shen_content = [];

// ============ 封面 ============
shen_content.push(
  shen_center('《高级网页设计 I》', 26, true, '2F6FB0', 300),
  shen_center('LLM 应用设计 项目报告', 44, true, '0B2545', 520),
  shen_center('项目名称：科技资讯全栈平台', 28, true, '1B3A5C', 120),
  shen_center('（AI 对话 · 知识库 RAG · 评论分析 · 智能识别 · 用户认证）', 21, false, '4A6076', 900),
  shen_center('学    号：24001010108', 24, false, '1F2D3D', 140),
  shen_center('姓    名：沈明伟', 24, false, '1F2D3D', 140),
  shen_center('班    级：________________', 24, false, '1F2D3D', 140),
  shen_center('日    期：2026 年 11 月 19 日', 24, false, '1F2D3D', 900),
  shen_center('得    分：________________', 24, false, '1F2D3D', 140)
);

// ============ 一、项目概述 ============
shen_content.push(shen_h1('一、项目概述'));
shen_content.push(shen_h2('1.1 项目背景与目标'));
shen_content.push(shen_p('本项目面向《高级网页设计 I》的 LLM 应用设计实验要求，以“科技资讯”为主题，构建一个前后端分离的全栈平台。项目在不使用任何前端第三方库的前提下，使用原生 HTML、CSS、JavaScript 完成页面交互，后端基于 Node.js 与 Express 搭建 RESTful 服务，数据统一存储于 MySQL，并接入硅基流动大模型服务，实现 AI 对话、知识库检索增强问答（RAG）、科技评论情感分类、语音识别与图像识别等 AI 能力，同时补充用户登录注册体系，形成可演示、可复现、可扩展的完整应用。'));
shen_content.push(shen_p('项目目标是完整覆盖课程要求的四个方向（基础 AI 聊天、知识库管理、Harness Engineering 结构化输出、自选题目），并满足工程规范、接口规范、提示词记录与数据库可重建等要求。'));

shen_content.push(shen_h2('1.2 选题与完成情况'));
shen_content.push(shen_table(
  ['课程方向', '对应功能', '完成情况'],
  [
    ['基础 AI 聊天', 'AI 对话页：多轮上下文、Enter 发送 / Shift+Enter 换行、清空对话', '已完成'],
    ['知识库管理（RAG）', '文档上传解析、分块向量化、Top-K 检索、答案引用溯源、文档删除', '已完成'],
    ['Harness Engineering', '评论情感分类：JSON 结构约定、分批调用、解析校验、失败重试与兜底', '已完成'],
    ['自选题目', '语音识别（含麦克风录音）、图像识别（目标类别 / 置信度 / 坐标）、用户登录注册', '已完成'],
    ['工程与记录规范', 'AGENTS.md、.env 凭据隔离、接口 / 数据库 / 提示词三类记录文件、git 提交', '已完成']
  ],
  [22, 58, 20]
));

shen_content.push(shen_h2('1.3 开发与运行环境'));
shen_content.push(shen_table(
  ['类别', '配置'],
  [
    ['操作系统', 'Windows 11'],
    ['运行时', 'Node.js 24 及以上（使用 cnpm 安装依赖）'],
    ['后端框架', 'Express 4 + cors + dotenv + mysql2'],
    ['数据库', 'MySQL 8.x，数据库名 shen_tech_db'],
    ['服务端口', '8108（学号后三位），express.static 托管 frontend 目录'],
    ['大模型服务', '硅基流动 API：DeepSeek-V4-Flash（对话）、BGE-M3（向量）、SenseVoiceSmall（语音）、Qwen3-VL-8B-Instruct（视觉）'],
    ['开发工具', 'TraeCode（DeepSeek-V4.1-Flash）、VS Code、Chrome / Edge']
  ],
  [24, 76]
));

shen_content.push(shen_h2('1.4 项目成果概览'));
shen_content.push(shen_p('项目最终交付 10 个前端页面、16 个后端接口、5 张数据表，前端零第三方依赖，后端按 MVC 分层。核心成果如下：'));
shen_content.push(...shen_bullet([
  '科技新闻、图文列表：数据库驱动的列表页，展示真实测试数据与接口地址；',
  '数据库连接页：可由用户输入账号密码连接 MySQL，成功 / 失败均有页面提示与后端原始返回；',
  'AI 对话：多轮上下文、模型信息展示、浏览器与服务端双端日志；',
  '知识库：支持 docx / doc / pptx / ppt / pdf / txt / md 解析，检索问答并返回引用来源；',
  '评论分析：Excel 上传、LLM 逐条分类、Canvas 饼状图与精选评论；',
  '智能识别：音频转写（含浏览器录音）、图片目标检测与坐标标注；',
  '用户认证：scrypt 密码加密、图形验证码、7 天签名令牌持久化登录。'
]));

// ============ 二、需求分析 ============
shen_content.push(shen_h1('二、需求分析'));

shen_content.push(shen_h2('2.1 功能需求'));
shen_content.push(shen_table(
  ['编号', '功能模块', '需求描述'],
  [
    ['F1', '首页与导航', '展示姓名、学号、项目名称与类别，提供全部页面入口，含 Canvas 粒子背景动画'],
    ['F2', '数据库连接', '输入用户名 / 密码连接 MySQL，展示后端接口地址与完整返回数据，成功失败均有提示'],
    ['F3', '科技新闻', '从数据库读取新闻，展示接口地址与新闻数据'],
    ['F4', '图文列表', '独立图文数据表，使用网络图片，展示接口地址与图文卡片'],
    ['F5', 'AI 对话', '多轮上下文对话，展示模型名与接口，发送 / 接收数据输出到控制台'],
    ['F6', '知识库（RAG）', '文件上传解析、文档管理、基于检索的问答与引用来源，支持 7 种格式'],
    ['F7', '评论分析', '上传含评论的 Excel，LLM 分类好评 / 中评 / 差评，饼状图 + 精选评论'],
    ['F8', '智能识别', '语音转文字（含录音）、图像目标检测，输出类别、置信度与坐标及全链路日志'],
    ['F9', '用户认证', '登录 / 注册、实时校验、密码加密、图形验证码、登录状态持久化']
  ],
  [10, 20, 70]
));

shen_content.push(shen_h2('2.2 非功能需求'));
shen_content.push(...shen_bullet([
  '安全性：API Key 与数据库凭据仅保存在 backend/.env，前端不出现密钥；密码使用 scrypt 加盐哈希；上传文件做类型白名单与大小限制。',
  '规范性：所有接口以 /api 为前缀，统一返回 { code, msg, data }；文件头包含姓名、学号、时间、模型注释；命名统一 shen_ 前缀。',
  '可用性：页面响应式适配桌面与移动端，操作有加载态、错误提示与空状态。',
  '可观测性：关键流程在浏览器控制台与服务端终端同步打印输入、处理、输出数据。',
  '可维护性：前后端分层清晰，接口、数据库、提示词变更均有文档追加记录。'
]));

shen_content.push(shen_h2('2.3 典型使用流程'));
shen_content.push(shen_p('用户在首页选择功能入口：浏览科技新闻与图文 → 与 AI 对话 → 上传资料构建知识库并提问 → 上传评论 Excel 获取情感分布 → 录音或上传音频、图片完成识别 → 注册登录并保持会话状态。各页面之间通过顶部导航互相跳转，任意页面间跳转不超过两次点击。'));

// ============ 三、系统设计 ============
shen_content.push(shen_h1('三、系统设计'));

shen_content.push(shen_h2('3.1 总体架构'));
shen_content.push(shen_p('系统采用“前端页面层—接口路由层—业务服务层—数据与模型层”四层结构，前后端通过 JSON 交互，模型调用统一收敛在后端，保证密钥安全与调用可控。'));
shen_content.push(shen_table(
  ['层次', '主要内容', '职责'],
  [
    ['前端页面层', '10 个 HTML 页面 + 独立 CSS / JS', '表单交互、数据渲染、Canvas 可视化、控制台日志'],
    ['接口路由层', 'routes/ 下 7 个路由文件', '路径分发、上传中间件、参数接收、统一响应'],
    ['业务服务层', 'controllers/ 与 services/', '参数校验、业务编排、模型调用、结构化解析'],
    ['数据与模型层', 'models/、MySQL、硅基流动 API', '数据持久化、向量存储与检索、大模型推理']
  ],
  [22, 38, 40]
));

shen_content.push(shen_h2('3.2 目录结构'));
shen_content.push(shen_code(`网页开发/
├── AGENTS.md                    开发规范
├── readme.md                    环境、启动与功能说明
├── shenmingwei_prompt.md        提示词记录（追加）
├── shen_start_backend.bat       一键启动脚本
├── frontend/
│   ├── index.html               首页（姓名学号、导航、Canvas 动画）
│   ├── database.html            数据库连接
│   ├── news.html / gallery.html 新闻与图文列表
│   ├── chat.html                AI 对话
│   ├── knowledge.html           知识库（RAG）
│   ├── review.html              评论情感分析
│   ├── recognition.html         语音 / 图像识别
│   ├── login.html / register.html  用户登录与注册
│   ├── css/  js/  samples/  images/  fonts/
└── backend/
    ├── app.js                   入口（跨域、静态托管、路由挂载）
    ├── config/                  数据库、模型、认证配置
    ├── routes/ controllers/ services/ models/
    ├── scripts/                 建库建表、示例数据、报告生成
    ├── knowledge/               知识库原始文档
    ├── shen_interface.md        接口记录
    └── shen_database.md         数据库脚本记录`));

shen_content.push(shen_h2('3.3 数据库设计'));
shen_content.push(shen_table(
  ['表名', '用途', '关键字段', '数据量'],
  [
    ['shen_news', '科技新闻', '标题、摘要、来源、分类、发布时间、阅读量', '8 条'],
    ['shen_gallery', '图文专题', '标题、简介、图片地址、标签、作者、点赞数', '8 条'],
    ['shen_kb_document', '知识库文档', '文件名、格式、大小、分块数、状态', '8 条'],
    ['shen_kb_chunk', '知识分块与向量', '文档外键、段落序号、内容、向量 JSON', '11 条'],
    ['shen_user', '用户账号', '用户名、密码哈希、昵称、注册时间', '8 条']
  ],
  [22, 22, 42, 14]
));
shen_content.push(shen_p('知识分块表通过外键关联文档表并级联删除；向量以 JSON 存储，问答时在内存中计算余弦相似度。所有建表与测试数据 SQL 均按执行顺序记录于 backend/shen_database.md，可单文件重建数据库。'));

shen_content.push(shen_h2('3.4 接口设计'));
shen_content.push(shen_table(
  ['模块', '接口', '方法'],
  [
    ['数据库', '/api/shen_db/connect', 'POST'],
    ['新闻', '/api/shen_news/list', 'GET'],
    ['图文', '/api/shen_gallery/list', 'GET'],
    ['AI 对话', '/api/shen_chat/completions', 'POST'],
    ['知识库', '/api/shen_kb/upload、/documents、/documents/:id、/ask', 'POST / GET / DELETE / POST'],
    ['评论分析', '/api/shen_review/analyze', 'POST'],
    ['智能识别', '/api/shen_recognition/voice、/image', 'POST'],
    ['用户认证', '/api/shen_auth/captcha、/register、/login、/me、/logout', 'GET / POST']
  ],
  [18, 62, 20]
));

shen_content.push(shen_h2('3.5 关键技术方案'));
shen_content.push(shen_h3('3.5.1 大模型代理与提示词组织'));
shen_content.push(shen_p('前端只提交业务消息，后端在 config/shen_ai.js 中统一读取 .env 的环境变量并组装请求，调用 https://api.siliconflow.cn/v1/chat/completions，使用 deepseek-ai/DeepSeek-V4-Flash 模型。系统提示词按业务场景分别定义（通用助手、知识库助手、评论分类器），请求体与响应体同步打印到服务端终端，前端浏览器控制台打印发送与返回数据，满足取证要求。'));

shen_content.push(shen_h3('3.5.2 RAG 检索增强问答'));
shen_content.push(shen_p('文档上传后进行格式校验与文本解析（mammoth、word-extractor、pdf-parse、JSZip 解析 pptx），按约 300 字分块并保留 40 字重叠；调用 BGE-M3 生成 1024 维向量存入 MySQL。提问时将问题向量化，与全部分块计算余弦相似度，取 Top-4 片段拼接为上下文，要求模型仅依据资料作答，并返回文件名、段落号与相似度用于溯源。'));

shen_content.push(shen_h3('3.5.3 结构化输出与容错'));
shen_content.push(shen_p('评论分类要求模型只输出 JSON 数组（index / sentiment / reason），后端逐条解析并做标签归一化（兼容“正面 / 负面”等表达）、索引对齐与缺项补齐；解析失败时自动重试一次，仍失败则返回明确错误。每批 10 条，降低单次输出长度与解析风险。'));

shen_content.push(shen_h3('3.5.4 认证与登录状态'));
shen_content.push(shen_p('注册密码使用 crypto.scryptSync 加 16 字节随机盐生成哈希，格式为 scrypt$盐$哈希，数据库不保存明文。登录成功后签发 HMAC-SHA256 签名令牌（载荷含用户 ID 与过期时间，有效期 7 天），前端保存至 localStorage，刷新页面时调用 /me 校验并恢复登录态；图形验证码由后端生成 SVG，5 分钟有效且一次性使用。'));

// ============ 四、功能实现 ============
shen_content.push(shen_h1('四、功能实现与运行效果'));

shen_content.push(shen_h2('4.1 首页与导航'));
shen_content.push(shen_p('首页展示项目名称、类别、姓名与学号，使用 Canvas 绘制粒子连线背景动画，并以卡片形式提供全部功能入口。页面完全使用原生 JavaScript 实现动画与交互，未引入任何第三方库。'));
shen_content.push(...shen_figure('report_index.png', '图 1  首页：项目信息、功能导航与 Canvas 背景动画'));

shen_content.push(shen_h2('4.2 数据库连接模块'));
shen_content.push(shen_p('页面提供用户名、密码输入框，默认值 root / root。提交后由后端 /api/shen_db/connect 使用用户传入的凭据建立临时连接，返回数据库版本、库列表与表清单；连接失败时返回具体错误。页面同时展示接口地址与后端返回的原始 JSON。'));
shen_content.push(...shen_figure('database-connection-test.png', '图 2  数据库连接成功：提示信息、接口地址与返回数据'));

shen_content.push(shen_h2('4.3 科技新闻列表'));
shen_content.push(shen_p('新闻数据存储在 shen_news 表，接口按发布时间倒序返回标题、摘要、来源、分类与阅读量。页面在顶部展示接口链接，列表中每条新闻独立成卡，包含分类标签与阅读量。'));
shen_content.push(...shen_figure('report_news.png', '图 3  科技新闻列表：接口地址与 8 条新闻数据'));

shen_content.push(shen_h2('4.4 图文列表'));
shen_content.push(shen_p('图文数据独立存储于 shen_gallery 表，图片使用网络图片地址。页面以网格卡片呈现标题、简介、分类标签、作者与点赞数，并展示接口地址。'));
shen_content.push(...shen_figure('report_gallery.png', '图 4  图文列表：网络图片卡片与接口地址'));

shen_content.push(shen_h2('4.5 AI 智能对话'));
shen_content.push(shen_p('对话页维护完整消息历史，每次请求携带最近多轮上下文；支持 Enter 发送、Shift+Enter 换行、清空对话与请求中状态提示。后端在转发前补充系统提示词，并在服务端打印发送与返回数据；前端在控制台打印相同内容。'));
shen_content.push(...shen_figure('chat-multiturn.png', '图 5  AI 对话：多轮上下文问答与模型信息'));

shen_content.push(shen_h2('4.6 知识库管理与 RAG 问答'));
shen_content.push(shen_p('知识库页包含文档上传、文档列表与统计、删除、提问四个部分。上传后自动完成解析、分块与向量化，列表展示格式、大小、分块数与状态；提问时返回答案及引用片段，可展开查看原文与相似度。系统内置 2 个可用知识库文档（平台使用手册 docx、前沿科技知识速览 pptx），另有 6 条归档记录用于展示文档管理。'));
shen_content.push(...shen_figure('knowledge_qa_report.png', '图 6  知识库问答：答案、引用来源与相似度'));

shen_content.push(shen_h2('4.7 科技评论情感分析'));
shen_content.push(shen_p('上传含评论的 Excel 后，后端解析评论列并按每批 10 条调用大模型，要求返回 JSON 分类结果；随后汇总好评、中评、差评数量与占比，按类别选取内容最长的 2 条作为精选评论。前端使用原生 Canvas 绘制环形饼图，并展示精选卡片与逐条明细。项目提供 3 个各含 20 条数据的模拟文件（智能手机、智能手表、科技资讯 App）。'));
shen_content.push(...shen_figure('pie_chart.png', '图 7  评论情感分布：Canvas 环形饼图与图例'));
shen_content.push(...shen_figure('featured_reviews.png', '图 8  精选评论：分类、原文与判断依据'));

shen_content.push(shen_h2('4.8 语音与图像识别'));
shen_content.push(shen_p('语音识别支持上传音频与麦克风录音：录音通过 getUserMedia 采集 PCM，前端编码为 16 位单声道 WAV 后复用识别接口；后端校验格式与大小、解析 WAV 头参数，调用 SenseVoiceSmall 转写并输出文本、语言与耗时。图像识别将图片转为 Base64 内联发送至 Qwen3-VL，要求返回目标类别、置信度与像素坐标；后端对坐标做范围裁剪并兼容归一化坐标，前端在画布上绘制检测框与标签。两项功能均在全链路打印接收、处理、发送、返回日志。'));
shen_content.push(...shen_figure('recognition_result.png', '图 9  语音识别：识别文本与音频参数', 300));
shen_content.push(...shen_figure('image_recognition_section.png', '图 10  图像识别：检测框、类别、置信度与坐标'));

shen_content.push(shen_h2('4.9 用户登录与注册'));
shen_content.push(shen_p('登录与注册页面均包含完整表单控件与自定义样式，输入时实时校验用户名格式、密码长度与字符组成、确认密码一致性及验证码位数，不合法时提交按钮禁用并显示红色提示。注册成功自动跳转登录页并回填用户名；登录成功后令牌写入 localStorage，刷新页面仍显示已登录面板。'));
shen_content.push(...shen_figure('report_login.png', '图 11  登录页：表单、图形验证码与实时校验'));
shen_content.push(...shen_figure('report_login_state.png', '图 12  登录状态持久化：刷新后显示已登录面板'));
shen_content.push(...shen_figure('report_register.png', '图 13  注册页：用户名格式校验提示'));

// ============ 五、测试结果 ============
shen_content.push(shen_h1('五、测试结果'));

shen_content.push(shen_h2('5.1 测试环境与方法'));
shen_content.push(shen_p('测试在 Windows 11 + Chrome / Edge 环境中进行，后端运行于 http://localhost:8108，数据库为 shen_tech_db。测试方式包括：浏览器实际操作、接口直接请求（curl / PowerShell）、服务端终端日志核对、浏览器控制台日志核对，以及多视口宽度下的响应式检查。'));

shen_content.push(shen_h2('5.2 功能测试用例'));
shen_content.push(shen_table(
  ['编号', '测试项', '输入 / 操作', '预期结果', '结果'],
  [
    ['T01', '首页加载', '访问 index.html', '信息、导航、动画正常', '通过'],
    ['T02', '数据库连接', 'root / root 连接', '提示成功并展示版本与表清单', '通过'],
    ['T03', '连接失败提示', '错误密码', '提示失败并展示错误信息', '通过'],
    ['T04', '新闻列表', '访问 news.html', '展示 8 条新闻与接口地址', '通过'],
    ['T05', '图文列表', '访问 gallery.html', '展示 8 条图文与网络图片', '通过'],
    ['T06', 'AI 多轮对话', '连续提问两次', '上下文连贯，双端日志完整', '通过'],
    ['T07', '知识库上传', '上传 txt / docx', '解析分块并入库，统计更新', '通过'],
    ['T08', '知识库问答', '提问工作原理', '命中第 3 段，相似度 0.6925', '通过'],
    ['T09', '知识库边界', '提问无关问题', '回答“知识库中暂无相关信息”', '通过'],
    ['T10', '评论分析', '上传智能手表 20 条', '好评 6 / 中评 6 / 差评 8', '通过'],
    ['T11', '语音识别', '上传 5 秒示例音频', '正确转写测试语句', '通过'],
    ['T12', '麦克风录音', '录制 3.5 秒', '生成 WAV（328 KB）并完成识别', '通过'],
    ['T13', '图像识别', '上传示例图片', '检测 7 个目标并绘制检测框', '通过'],
    ['T14', '注册校验', '用户名 ab、密码不一致', '显示错误提示，按钮禁用', '通过'],
    ['T15', '登录与持久化', '登录后刷新登录页', '显示“科技观察员01”已登录面板', '通过']
  ],
  [8, 18, 26, 36, 12]
));

shen_content.push(shen_h2('5.3 接口测试'));
shen_content.push(shen_p('使用 curl 直接请求接口，核对响应结构与错误提示，均符合统一格式。以下为知识库问答与图像识别的响应示例：'));
shen_content.push(shen_code(`{
  "code": 0,
  "msg": "知识库问答成功",
  "data": {
    "shen_answer": "知识库问答的工作原理：上传文档后，后端先解析文本并按约 300 字分块……",
    "shen_references": [
      { "shen_doc_name": "科技资讯平台使用手册.docx", "shen_chunk_index": 3, "shen_score": 0.6925 }
    ]
  }
}`));

shen_content.push(shen_h2('5.4 发送给 LLM 的提示词（控制台截图）'));
shen_content.push(shen_p('服务端在每次调用前打印完整请求体，包括模型名、system 提示词、拼接后的参考资料与用户问题，便于核对提示词工程效果。'));
shen_content.push(...shen_figure('console_prompt.png', '图 14  后端控制台：发送给大模型的数据', 440));

shen_content.push(shen_h2('5.5 收到的 LLM 返回信息（控制台截图）'));
shen_content.push(shen_p('模型返回内容与 token 用量同步输出，覆盖知识库问答、评论分类、语音识别与用户登录四类业务，便于统计成本与排查问题。'));
shen_content.push(...shen_figure('console_response.png', '图 15  后端控制台：收到大模型返回的数据', 440));

shen_content.push(shen_h2('5.6 异常与兼容性测试'));
shen_content.push(...shen_bullet([
  '空输入与非法输入：登录 / 注册 / 评论文件均有前端拦截与后端二次校验；',
  '超长与超限：音频 >10MB、图片 >5MB、知识库文件 >10MB、评论 >200 条均返回明确错误；',
  '格式错误：知识库上传 exe、图片上传 gif（非白名单）、音频扩展名不符均被拒绝；',
  '网络异常：后端未启动时页面提示“无法访问后端接口”，不出现空白页；',
  '响应式：在 1280、1024、768、375 宽度下检查，双栏自动折叠为单列；',
  '浏览器兼容：Chrome 与 Edge 下功能一致，录音功能依赖 localhost 安全上下文。'
]));

shen_content.push(shen_h2('5.7 安全性检查'));
shen_content.push(...shen_bullet([
  '前端源码与页面中不含 API Key，模型调用全部经后端代理；',
  'backend/.env 已加入 .gitignore，git 提交记录中不含密钥与凭据；',
  '数据库仅保存 scrypt 加盐哈希，未保存明文密码；',
  '上传目录与内存存储均有限制，文件名与内容不直接拼接进 SQL；查询使用参数化语句；',
  '登录令牌带签名与过期时间，前端篡改无法通过 /me 校验。'
]));

// ============ 六、总结与展望 ============
shen_content.push(shen_h1('六、总结与展望'));

shen_content.push(shen_h2('6.1 项目总结'));
shen_content.push(shen_p('本项目完成了从“资讯展示”到“AI 能力集成”的完整闭环：以 MySQL 承载业务数据，以 Express 作为统一的模型代理与业务编排层，以前端原生技术实现交互与可视化。通过知识库 RAG，模型回答被约束在真实资料范围内，并可通过引用定位到原文段落；通过结构化输出与解析校验，评论分类结果稳定可展示；通过语音与视觉模型，平台具备多模态输入能力；通过签名令牌与图形验证码，系统具备基础账号体系。'));
shen_content.push(shen_p('在工程层面，项目坚持了三条约束：一是密钥只进 .env 且永不进入前端；二是所有接口统一响应格式并打印可取证日志；三是每次数据库、接口与提示词变更都追加记录，使项目可凭文档重建。这些约束让功能迭代过程可追溯，也降低了后期维护成本。'));

shen_content.push(shen_h2('6.2 提示词优化说明'));
shen_content.push(shen_p('知识库问答的初版提示词仅要求“根据资料回答”，模型在资料不足时仍会补充常识，出现超出知识库的回答。优化后明确三点：一是角色与边界（“你是科技资讯平台的知识库助手”），二是约束（“只能依据参考资料回答”），三是缺失处理（“资料没有相关信息时明确回答‘知识库中暂无相关信息’，不要编造”），并要求答案简明分点。优化后，无关问题（如历史类提问）能够稳定返回“暂无相关信息”，相关问题的回答也能对应到具体资料段落。'));
shen_content.push(shen_p('评论分类的初版提示词只描述“分为好评、中评、差评”，模型偶尔输出解释性文字导致解析失败。优化后固定 JSON 结构与字段说明，要求“只输出 JSON 数组、不要 Markdown、不要解释”，并加入索引对齐规则；同时在 system 中强调“依据评论语气与明确态度判断，避免仅凭评分”。配合后端分批调用与失败重试，解析成功率明显提升，分类结果与人工判断基本一致。'));

shen_content.push(shen_h2('6.3 待完善与展望'));
shen_content.push(...shen_bullet([
  '对话落库与会话管理：当前对话仅保存在页面内存，后续可增加会话表、历史回放、重命名与导出；',
  '流式输出：将 /api/shen_chat/completions 改为 SSE，逐字返回并支持中断；',
  '检索优化：引入 BM25 混合检索与重排模型，提升长文档与专有名词的召回质量；',
  '多模态扩展：支持图片 OCR 抽取文字入库、音频批量转写归档；',
  '权限体系：区分普通用户与管理员，知识库上传与删除增加角色校验；',
  '工程化：补充自动化接口测试、统一日志组件与生产环境部署方案。'
]));

// ============ 附录 ============
shen_content.push(shen_h1('附录 A  项目文件清单'));
shen_content.push(shen_table(
  ['目录 / 文件', '说明'],
  [
    ['frontend/', '10 个页面、css / js / samples / images / fonts'],
    ['backend/app.js', '服务入口：跨域、静态托管、路由挂载、统一错误处理'],
    ['backend/config/', '数据库连接池、大模型配置、认证配置'],
    ['backend/routes/ · controllers/ · services/ · models/', 'MVC 分层实现'],
    ['backend/scripts/', '知识库与评论示例数据、用户初始化、报告生成'],
    ['backend/knowledge/', '知识库原始文档（docx / pptx）'],
    ['backend/shen_interface.md', '接口变更记录（16 个接口）'],
    ['backend/shen_database.md', '数据库建表与测试数据 SQL'],
    ['shenmingwei_prompt.md', '提示词与开发指令记录'],
    ['shen_start_backend.bat', '一键启动后端脚本']
  ],
  [34, 66]
));

shen_content.push(shen_h1('附录 B  测试账号与运行方式'));
shen_content.push(shen_table(
  ['项目', '内容'],
  [
    ['启动后端', '双击 shen_start_backend.bat，或执行 cd backend && node app.js'],
    ['访问地址', 'http://localhost:8108/index.html'],
    ['测试账号', 'shen_keji01—06 / Keji@2026；shen_admin / Admin@2026；shen_guest / Guest@2026'],
    ['数据库配置', 'backend/.env（DB_USER、DB_PASSWORD、DB_HOST、DB_NAME）'],
    ['模型配置', 'SILICONFLOW_API_KEY、SILICONFLOW_ASR_MODEL、SILICONFLOW_VISION_MODEL 等'],
    ['重建数据库', '按 backend/shen_database.md 顺序执行 SQL']
  ],
  [22, 78]
));
shen_content.push(shen_p('说明：本报告全部截图均取自项目真实运行界面，数据与当前系统一致；报告生成日期为 2026 年 11 月 19 日。', { spaceAfter: 200 }));

// ============ 文档组装 ============
const shen_doc = new Document({
  creator: '沈明伟',
  title: 'LLM 应用设计 项目报告',
  description: '科技资讯全栈平台项目报告',
  styles: {
    default: {
      document: {
        run: { font: { ascii: SHEN_BODY_FONT, eastAsia: SHEN_BODY_FONT }, size: 22 }
      }
    }
  },
  sections: [{
    properties: {
      page: {
        margin: { top: 1134, bottom: 1134, left: 1247, right: 1247 }
      }
    },
    children: shen_content
  }]
});

Packer.toBuffer(shen_doc)
  .then((shen_buffer) => {
    fs.writeFileSync(SHEN_OUT, shen_buffer);
    console.log('报告已生成：', SHEN_OUT, Math.round(shen_buffer.length / 1024), 'KB');
  })
  .catch((shen_error) => {
    console.error('生成失败：', shen_error.message);
    process.exit(1);
  });
