/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 *
 * 知识库初始化脚本（科技资讯主题）
 * 作用：生成 2 个科技知识库文件（docx 平台使用手册 + pptx 前沿科技速览），并解析入库
 * 用法：node backend/scripts/shen_kb_seed.js
 */
const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel
} = require('docx');
const PptxGenJS = require('pptxgenjs');

const { shen_pool } = require('../config/shen_db');
const shen_kb_model = require('../models/shen_kb_model');
const { shen_ingestFile } = require('../services/shen_kb_service');

// 知识库样例文件目录
const shen_knowledgeDir = path.join(__dirname, '..', 'knowledge');
const shen_docxPath = path.join(shen_knowledgeDir, '科技资讯平台使用手册.docx');
const shen_pptxPath = path.join(shen_knowledgeDir, '前沿科技知识速览.pptx');

/**
 * 生成 docx 版平台使用手册
 */
async function shen_createDocx() {
  const shen_qaList = [
    ['平台包含哪些核心板块？', '平台包含科技新闻、图文专题、AI 智能对话、知识库问答、科技评论分析五个板块，所有页面由 Express 在 8108 端口统一托管，浏览器直接访问即可。'],
    ['科技新闻数据从哪里来，如何排序？', '科技新闻数据存储在 MySQL 的 shen_news 表，内容涵盖人工智能、芯片半导体、通信、消费电子、新能源等方向，接口按发布时间倒序返回标题、摘要、来源与阅读量。'],
    ['图文列表页面展示什么内容？', '图文列表读取 shen_gallery 表，展示产品图赏与技术专题，每张卡片包含标题、简介、网络图片、分类标签、作者与点赞数。'],
    ['AI 智能对话支持哪些能力？', 'AI 对话通过后端代理调用硅基流动的 deepseek-ai/DeepSeek-V4-Flash 模型，支持多轮上下文对话、科技问答与代码问题，前端不接触 API Key。'],
    ['知识库问答的工作原理是什么？', '上传文档后，后端先解析文本并按约 300 字分块，再调用 BGE-M3 生成向量存入 MySQL；提问时对问题向量化，用余弦相似度召回最相关的 4 个片段，拼接上下文交给大模型作答，并返回引用来源。'],
    ['知识库支持哪些文件格式和限制？', '支持 docx、doc、pptx、ppt、pdf、txt、md 七种格式，单个文件不超过 10MB，单次问答最多召回 4 个知识片段。'],
    ['科技评论分析如何使用？', '在“科技评论”页面上传含评论内容的 Excel（xlsx / xls，≤5MB，最多 200 条），系统每 10 条一批调用大模型，分类为好评、中评、差评，并用饼状图展示分布、提取精选评论。'],
    ['平台的技术架构是怎样的？', '前端使用原生 HTML、CSS、JavaScript，不引入任何第三方库；后端使用 Node.js + Express，采用 RESTful 与 MVC 分层；数据存储使用 MySQL，所有接口以 /api 为前缀并支持跨域。'],
    ['API Key 和数据库凭据如何保存？', '凭据统一下载到后端 .env 文件，通过 dotenv 读取，不写入代码与前端页面；.env 与上传目录均已加入 .gitignore。'],
    ['问答提示“知识库中暂无相关信息”怎么办？', '说明当前知识库文档未覆盖该问题，可上传包含该主题的文档（如行业报告、产品手册）后重试，或直接在 AI 对话页面提问。'],
    ['上传知识库文件失败时如何排查？', '先确认文件格式在白名单内且未超过 10MB；旧版 .doc / .ppt 建议另存为 docx / pptx；若提示接口异常，检查 8108 端口服务是否已启动。'],
    ['平台支持手机访问吗？', '支持。页面采用响应式布局，在手机浏览器中访问同一地址即可使用新闻浏览、AI 对话与知识库问答，数据由服务端统一提供。'],
    ['如何在平台中新增一个页面？', '在 frontend 目录新增 HTML 文件与对应 css / js，复用 shen_common.css 的统一导航与卡片样式，并在 index.html 的导航区追加超链接入口。']
  ];

  const shen_children = [
    new Paragraph({
      text: '科技资讯平台使用手册',
      heading: HeadingLevel.HEADING_1
    }),
    new Paragraph({
      children: [
        new TextRun('文档版本：V1.0    适用范围：平台功能使用与常见问题    更新日期：2026-11-16')
      ]
    }),
    new Paragraph({
      children: [
        new TextRun('本手册面向平台使用者与维护者，说明科技新闻、图文专题、AI 对话、知识库问答与科技评论分析五大板块的功能、技术实现与常见问题，可作为知识库问答的权威参考资料。')
      ]
    })
  ];

  shen_qaList.forEach((shen_item, shen_index) => {
    shen_children.push(
      new Paragraph({
        text: `问题 ${shen_index + 1}：${shen_item[0]}`,
        heading: HeadingLevel.HEADING_2
      }),
      new Paragraph({
        children: [new TextRun(`解答：${shen_item[1]}`)]
      })
    );
  });

  const shen_document = new Document({
    sections: [{ children: shen_children }]
  });

  const shen_buffer = await Packer.toBuffer(shen_document);
  fs.writeFileSync(shen_docxPath, shen_buffer);
  console.log(`[shen_kb_seed] 已生成：${shen_docxPath}`);
}

/**
 * 生成 pptx 版前沿科技知识速览
 */
async function shen_createPptx() {
  const shen_ppt = new PptxGenJS();
  shen_ppt.layout = 'LAYOUT_16x9';

  const shen_slides = [
    {
      shen_title: '前沿科技知识速览',
      shen_lines: ['V1.0 · 2026-11-16', '覆盖人工智能、半导体、通信、新能源与消费电子']
    },
    {
      shen_title: '人工智能',
      shen_lines: ['大模型基于 Transformer 架构，通过海量语料预训练获得通用能力', 'RAG 检索增强生成：先检索外部知识再生成答案，降低幻觉', '多模态模型可同时理解文本、图像、音频与视频', 'AIGC 已应用于写作、编程、设计与客服等场景']
    },
    {
      shen_title: '半导体与芯片',
      shen_lines: ['制程节点从 7nm、5nm 演进到 3nm，晶体管密度持续提升', '光刻是先进制程的核心环节，EUV 光刻机决定极限线宽', 'GPU 擅长并行计算，NPU 面向端侧 AI 推理加速', '先进封装（如 Chiplet）可在不缩小制程的前提下提升性能']
    },
    {
      shen_title: '通信技术',
      shen_lines: ['5G 三大场景：增强移动宽带、超可靠低时延、海量机器通信', '6G 目标包括空天地一体、通感一体与更高频段利用', 'Wi-Fi 7 引入多链路聚合，提升高密度场景吞吐', '通信与算力融合，形成“算力网络”新型基础设施']
    },
    {
      shen_title: '新能源与储能',
      shen_lines: ['光伏电池由 P 型向 N 型（TOPCon、HJT）演进，转换效率提升', '动力电池以磷酸铁锂与三元锂为主，固态电池是下一阶段方向', '钠离子电池成本低，适合储能与低速电动车', '储能系统承担削峰填谷与电网调频功能']
    },
    {
      shen_title: '消费电子',
      shen_lines: ['折叠屏依靠铰链与柔性屏材料进步，折痕与重量持续优化', 'OLED 已成主流，MicroLED 具备高亮度与长寿命潜力', '快充协议包括 PD、QC 与各厂商私有协议，功率可达百瓦级', 'eSIM、UWB 与卫星通信正在扩展终端连接能力']
    },
    {
      shen_title: '机器人与自动驾驶',
      shen_lines: ['自动驾驶按 L0—L5 分级，L2 辅助驾驶已大规模量产', '感知方案分为纯视觉与激光雷达融合两条路线', '人形机器人结合大模型，走向具身智能', '关键挑战在于数据闭环、长尾场景与安全冗余']
    },
    {
      shen_title: '趋势与学习建议',
      shen_lines: ['关注官方发布会、厂商白皮书与顶会论文，避免只看二手信息', '按“技术原理—产业环节—代表产品”三层结构建立知识框架', '具身智能、算力网络、隐私计算是值得持续跟踪的方向']
    }
  ];

  shen_slides.forEach((shen_slide) => {
    const shen_page = shen_ppt.addSlide();
    shen_page.background = { color: '0B2545' };
    shen_page.addText(shen_slide.shen_title, {
      x: 0.6,
      y: 0.5,
      w: 8.8,
      h: 0.9,
      fontSize: 30,
      bold: true,
      color: 'FFFFFF'
    });
    shen_page.addText(
      shen_slide.shen_lines.map((shen_line) => ({
        text: shen_line,
        options: { bullet: true, breakLine: true }
      })),
      {
        x: 0.8,
        y: 1.7,
        w: 8.4,
        h: 3.2,
        fontSize: 17,
        color: 'D7E5F5',
        lineSpacingMultiple: 1.45
      }
    );
  });

  await shen_ppt.writeFile({ fileName: shen_pptxPath });
  console.log(`[shen_kb_seed] 已生成：${shen_pptxPath}`);
}

/**
 * 将指定文件导入知识库（同名文档先删除再重建）
 * @param {string} shen_filePath 文件绝对路径
 */
async function shen_importFile(shen_filePath) {
  const shen_docName = path.basename(shen_filePath);
  const shen_docType = path.extname(shen_docName).toLowerCase().replace('.', '');
  const shen_stat = fs.statSync(shen_filePath);

  const shen_existing = await shen_kb_model.shen_findDocumentByName(shen_docName);
  if (shen_existing) {
    await shen_kb_model.shen_deleteDocument(shen_existing.shen_doc_id);
    console.log(`[shen_kb_seed] 已移除同名旧文档：${shen_docName}`);
  }

  const shen_result = await shen_ingestFile({
    shen_filePath,
    shen_docName,
    shen_docType,
    shen_docSize: shen_stat.size,
    shen_docSource: `backend/knowledge/${shen_docName}`
  });

  console.log(`[shen_kb_seed] 导入完成：${shen_docName}，分块数 ${shen_result.shen_chunkCount}`);
}

/**
 * 脚本入口
 */
async function shen_main() {
  fs.mkdirSync(shen_knowledgeDir, { recursive: true });

  await shen_createDocx();
  await shen_createPptx();
  await shen_importFile(shen_docxPath);
  await shen_importFile(shen_pptxPath);

  console.log('[shen_kb_seed] 科技资讯知识库文件已生成并导入完成');
}

shen_main()
  .catch((shen_error) => {
    console.error('[shen_kb_seed] 初始化失败：', shen_error);
  })
  .finally(async () => {
    await shen_pool.end().catch(() => {});
  });
