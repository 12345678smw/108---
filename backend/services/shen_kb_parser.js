/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 *
 * 知识库文件解析服务
 * 支持格式：docx / doc / pptx / ppt / pdf / txt / md
 * 说明：解析结果统一为纯文本，供后续分块与向量化使用
 */
const fs = require('fs');
const mammoth = require('mammoth');
const WordExtractor = require('word-extractor');
const JSZip = require('jszip');
const pdfParse = require('pdf-parse');

// 允许上传的文件类型
const shen_allowedTypes = ['docx', 'doc', 'pptx', 'ppt', 'pdf', 'txt', 'md'];

/**
 * 还原 XML 中的实体字符
 * @param {string} shen_text 原始 XML 文本
 * @returns {string} 还原后的文本
 */
function shen_decodeXml(shen_text) {
  return shen_text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (shen_match, shen_code) => String.fromCharCode(Number(shen_code)))
    .replace(/&amp;/g, '&');
}

/**
 * 解析 docx（基于 mammoth 提取正文）
 * @param {Buffer} shen_buffer 文件内容
 * @returns {Promise<string>} 文本
 */
async function shen_extractDocx(shen_buffer) {
  const shen_result = await mammoth.extractRawText({ buffer: shen_buffer });
  return shen_result.value || '';
}

/**
 * 解析旧版 doc（基于 word-extractor 提取正文）
 * @param {Buffer} shen_buffer 文件内容
 * @returns {Promise<string>} 文本
 */
async function shen_extractDoc(shen_buffer) {
  const shen_extractor = new WordExtractor();
  const shen_document = await shen_extractor.extract(shen_buffer);
  return shen_document.getBody() || '';
}

/**
 * 解析 pptx（解压后按页读取 <a:t> 文本节点）
 * @param {Buffer} shen_buffer 文件内容
 * @returns {Promise<string>} 文本
 */
async function shen_extractPptx(shen_buffer) {
  const shen_zip = await JSZip.loadAsync(shen_buffer);
  const shen_slideFiles = Object.keys(shen_zip.files)
    .filter((shen_name) => /^ppt\/slides\/slide\d+\.xml$/.test(shen_name))
    .sort((shen_a, shen_b) => {
      const shen_indexA = Number(shen_a.match(/slide(\d+)\.xml/)[1]);
      const shen_indexB = Number(shen_b.match(/slide(\d+)\.xml/)[1]);
      return shen_indexA - shen_indexB;
    });

  const shen_parts = [];
  for (let shen_i = 0; shen_i < shen_slideFiles.length; shen_i++) {
    const shen_xml = await shen_zip.file(shen_slideFiles[shen_i]).async('string');
    const shen_texts = [];
    const shen_regex = /<a:t>([\s\S]*?)<\/a:t>/g;
    let shen_match = shen_regex.exec(shen_xml);
    while (shen_match !== null) {
      const shen_value = shen_decodeXml(shen_match[1]).trim();
      if (shen_value) {
        shen_texts.push(shen_value);
      }
      shen_match = shen_regex.exec(shen_xml);
    }
    if (shen_texts.length > 0) {
      shen_parts.push(`【第 ${shen_i + 1} 页】\n` + shen_texts.join('\n'));
    }
  }
  return shen_parts.join('\n\n');
}

/**
 * 解析旧版 ppt（二进制 OLE 文档，按 UTF-16LE 文本片段尽力提取）
 * @param {Buffer} shen_buffer 文件内容
 * @returns {string} 文本
 */
function shen_extractPpt(shen_buffer) {
  const shen_rawText = shen_buffer.toString('utf16le');
  // 只保留中文、英文、数字与常见标点的连续片段
  const shen_segments = shen_rawText.match(/[\u4e00-\u9fa5A-Za-z0-9，。、；：？！“”‘’（）《》【】%\-—.,:;?!()\s]{8,}/g) || [];
  const shen_cleanSegments = shen_segments
    .map((shen_item) => shen_item.replace(/\s+/g, ' ').trim())
    // 过滤纯符号或无实际含义的片段
    .filter((shen_item) => /[\u4e00-\u9fa5]{2,}/.test(shen_item) || /[A-Za-z]{4,}/.test(shen_item));

  // 去重并拼接
  const shen_unique = Array.from(new Set(shen_cleanSegments));
  return shen_unique.join('\n');
}

/**
 * 解析 pdf（基于 pdf-parse 提取全部文本）
 * @param {Buffer} shen_buffer 文件内容
 * @returns {Promise<string>} 文本
 */
async function shen_extractPdf(shen_buffer) {
  const shen_result = await pdfParse(shen_buffer);
  return shen_result.text || '';
}

/**
 * 统一文本清洗：统一换行、压缩空白、去除空行冗余
 * @param {string} shen_text 原始文本
 * @returns {string} 清洗后的文本
 */
function shen_normalizeText(shen_text) {
  return String(shen_text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * 根据文件类型解析文本
 * @param {string} shen_filePath 文件绝对路径
 * @param {string} shen_fileType 扩展名（小写，不含点）
 * @returns {Promise<string>} 解析并清洗后的文本
 */
async function shen_extractText(shen_filePath, shen_fileType) {
  if (!shen_allowedTypes.includes(shen_fileType)) {
    throw new Error(`暂不支持的文件类型：.${shen_fileType}`);
  }

  const shen_buffer = await fs.promises.readFile(shen_filePath);
  let shen_text = '';

  switch (shen_fileType) {
    case 'docx':
      shen_text = await shen_extractDocx(shen_buffer);
      break;
    case 'doc':
      shen_text = await shen_extractDoc(shen_buffer);
      break;
    case 'pptx':
      shen_text = await shen_extractPptx(shen_buffer);
      break;
    case 'ppt':
      shen_text = shen_extractPpt(shen_buffer);
      break;
    case 'pdf':
      shen_text = await shen_extractPdf(shen_buffer);
      break;
    default:
      // txt / md 直接按 UTF-8 读取
      shen_text = shen_buffer.toString('utf8');
      break;
  }

  const shen_normalized = shen_normalizeText(shen_text);

  if (shen_normalized.length < 20) {
    throw new Error('未能从文件中解析到有效文本，请确认文件内容或另存为 .docx / .pptx 后重试');
  }

  return shen_normalized;
}

module.exports = {
  shen_allowedTypes,
  shen_extractText
};
