/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 生成《smw.docx》：四类 AI 功能在控制台中的提示词与返回信息截图
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  ImageRun, BorderStyle
} = require('docx');

const SHEN_DIR = path.join(os.tmpdir(), 'trae', 'screenshots');
const SHEN_OUT = path.join(os.homedir(), 'Desktop', 'smw.docx');

function shen_p(shen_text, shen_options = {}) {
  return new Paragraph({
    alignment: shen_options.align || AlignmentType.JUSTIFIED,
    spacing: { line: 340, after: shen_options.after === undefined ? 120 : shen_options.after },
    indent: shen_options.indent,
    children: [new TextRun({
      text: shen_text,
      size: shen_options.size || 22,
      bold: !!shen_options.bold,
      color: shen_options.color || '1F2D3D',
      font: { ascii: '等线', eastAsia: '等线' }
    })]
  });
}

function shen_h1(shen_text, shen_break) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore: !!shen_break,
    spacing: { before: 240, after: 140 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: '2F6FB0' } },
    children: [new TextRun({
      text: shen_text,
      bold: true,
      size: 30,
      color: '0B2545',
      font: { ascii: '微软雅黑', eastAsia: '微软雅黑' }
    })]
  });
}

function shen_h2(shen_text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 200, after: 100 },
    children: [new TextRun({
      text: shen_text,
      bold: true,
      size: 25,
      color: '2F6FB0',
      font: { ascii: '微软雅黑', eastAsia: '微软雅黑' }
    })]
  });
}

/**
 * 读取 PNG 尺寸
 */
function shen_pngSize(shen_buffer) {
  if (shen_buffer.length > 24 && shen_buffer.toString('ascii', 1, 4) === 'PNG') {
    return { width: shen_buffer.readUInt32BE(16), height: shen_buffer.readUInt32BE(20) };
  }
  return { width: 920, height: 560 };
}

/**
 * 插入截图与图注
 */
function shen_figure(shen_fileName, shen_caption) {
  const shen_path = path.join(SHEN_DIR, shen_fileName);
  if (!fs.existsSync(shen_path)) {
    return [shen_p('（截图缺失：' + shen_fileName + '）', { color: 'D64545' })];
  }
  const shen_buffer = fs.readFileSync(shen_path);
  const shen_pixel = shen_pngSize(shen_buffer);
  const shen_ratio = shen_pixel.height / shen_pixel.width;
  let shen_width = 452;
  let shen_height = Math.round(shen_width * shen_ratio);
  if (shen_height > 630) {
    shen_height = 630;
    shen_width = Math.round(shen_height / shen_ratio);
  }
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 100, after: 50 },
      children: [new ImageRun({
        data: shen_buffer,
        transformation: { width: shen_width, height: shen_height }
      })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 180 },
      children: [new TextRun({
        text: shen_caption,
        size: 18,
        color: '6B7C8F',
        font: { ascii: '等线', eastAsia: '等线' }
      })]
    })
  ];
}

const shen_children = [
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 480, after: 120 },
    children: [new TextRun({
      text: 'LLM 应用控制台截图记录',
      bold: true,
      size: 44,
      color: '0B2545',
      font: { ascii: '微软雅黑', eastAsia: '微软雅黑' }
    })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new TextRun({
      text: '发送给大模型的提示词 与 收到的大模型返回信息',
      size: 24,
      color: '4A6076',
      font: { ascii: '微软雅黑', eastAsia: '微软雅黑' }
    })]
  }),
  shen_p('姓名：沈明伟        学号：24001010108', { align: AlignmentType.CENTER, size: 24, after: 80 }),
  shen_p('项目：科技资讯全栈平台        日期：2026 年 11 月 19 日', { align: AlignmentType.CENTER, size: 24, after: 420 }),
  shen_p('说明：以下截图在功能实际运行时抓取，内容与浏览器控制台（F12 → Console）及后端服务终端输出一致。每类功能均包含“发送给大模型的数据”与“收到大模型返回的数据”两部分；图像识别的 Base64 图片数据在日志中已按设计省略，其余字段完整。', { after: 200 })
];

// 一、AI 对话
shen_children.push(shen_h1('一、AI 对话'));
shen_children.push(shen_p('前端提交通用对话消息，后端补充 system 提示词后调用 deepseek-ai/DeepSeek-V4-Flash，并将完整请求体与返回体打印到控制台。'));
shen_children.push(...shen_figure('console_chat_prompt.png', '图 1  AI 对话：发送给大模型的数据（system + user 消息）'));
shen_children.push(...shen_figure('console_chat_response.png', '图 2  AI 对话：收到大模型返回的数据（回答内容与 token 用量）'));

// 二、知识库
shen_children.push(shen_h1('二、知识库 RAG 问答', true));
shen_children.push(shen_p('提问后系统先检索 Top-4 知识片段，将片段拼接为上下文后调用大模型，答案附带可溯源的引用来源。'));
shen_children.push(...shen_figure('console_kb_prompt.png', '图 3  知识库问答：发送给大模型的数据（含检索到的参考资料）'));
shen_children.push(...shen_figure('console_kb_response.png', '图 4  知识库问答：收到大模型返回的数据'));

// 三、评论分析
shen_children.push(shen_h1('三、科技评论情感分析', true));
shen_children.push(shen_p('每 10 条评论为一批，要求模型仅输出 JSON 数组（index / sentiment / reason），后端解析后汇总分类并绘制饼图。'));
shen_children.push(...shen_figure('console_review_prompt.png', '图 5  评论分析：发送给大模型的数据（system 规则 + 第 1 批评论）'));
shen_children.push(...shen_figure('console_review_response.png', '图 6  评论分析：收到大模型返回的数据（JSON 分类结果）'));

// 四、智能识别
shen_children.push(shen_h1('四、智能识别（语音 / 图像）', true));
shen_children.push(shen_h2('4.1 语音识别'));
shen_children.push(shen_p('上传音频或使用麦克风录音后，后端调用 SenseVoiceSmall 完成转写，日志输出音频参数、模型信息与识别文本。'));
shen_children.push(...shen_figure('console_voice_prompt.png', '图 7  语音识别：发送给大模模的数据（文件与模型信息）'.replace('大模模', '大模型')));
shen_children.push(...shen_figure('console_voice_response.png', '图 8  语音识别：收到大模型返回的数据（文本、语言、时长）'));

shen_children.push(shen_h2('4.2 图像识别'));
shen_children.push(shen_p('图片以内联 Base64 方式发送至 Qwen3-VL，返回目标类别、像素坐标与置信度，前端据此在画布上绘制检测框。'));
shen_children.push(...shen_figure('console_image_prompt.png', '图 9  图像识别：发送给大模型的数据（Base64 已省略）'));
shen_children.push(...shen_figure('console_image_response.png', '图 10  图像识别：收到大模型返回的数据（目标、坐标、置信度）'));

shen_children.push(shen_p('以上截图均对应本机真实请求，可在浏览器控制台与后端终端复现：启动 shen_start_backend.bat 后访问 http://localhost:8108/index.html，按对应功能操作即可。', { after: 160 }));

const shen_doc = new Document({
  creator: '沈明伟',
  title: 'LLM 应用控制台截图记录',
  styles: {
    default: {
      document: { run: { font: { ascii: '等线', eastAsia: '等线' }, size: 22 } }
    }
  },
  sections: [{
    properties: { page: { margin: { top: 1134, bottom: 1134, left: 1247, right: 1247 } } },
    children: shen_children
  }]
});

Packer.toBuffer(shen_doc)
  .then((shen_buffer) => {
    fs.writeFileSync(SHEN_OUT, shen_buffer);
    console.log('已生成：', SHEN_OUT, Math.round(shen_buffer.length / 1024), 'KB');
  })
  .catch((shen_error) => {
    console.error('生成失败：', shen_error.message);
    process.exit(1);
  });
