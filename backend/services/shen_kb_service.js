/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 *
 * 知识库服务层（RAG 核心）
 * 职责：文本分块、批量向量化、向量检索、拼接上下文并调用大模型作答
 */
const { shen_ai_config, shen_requestChatCompletion, shen_requestEmbedding } = require('../config/shen_ai');
const { shen_extractText } = require('./shen_kb_parser');
const shen_kb_model = require('../models/shen_kb_model');

// 分块参数：单块目标长度与相邻块重叠长度（字符数）
const SHEN_CHUNK_SIZE = 300;
const SHEN_CHUNK_OVERLAP = 40;
// 每次向量化请求携带的文本条数
const SHEN_EMBED_BATCH = 16;
// 问答时召回的知识片段数量
const SHEN_TOP_K = 4;

/**
 * 将超长段落按句末标点二次切分
 * @param {string} shen_paragraph 段落文本
 * @param {number} shen_chunkSize 单块最大长度
 * @returns {Array<string>} 切分后的文本片段
 */
function shen_splitLongParagraph(shen_paragraph, shen_chunkSize) {
  const shen_sentences = shen_paragraph.split(/(?<=[。！？；.!?;])/);
  const shen_pieces = [];
  let shen_buffer = '';

  shen_sentences.forEach((shen_sentence) => {
    if (!shen_sentence) {
      return;
    }
    if (shen_buffer.length + shen_sentence.length > shen_chunkSize) {
      if (shen_buffer) {
        shen_pieces.push(shen_buffer);
      }
      shen_buffer = shen_sentence;
    } else {
      shen_buffer += shen_sentence;
    }
  });

  if (shen_buffer) {
    shen_pieces.push(shen_buffer);
  }
  return shen_pieces;
}

/**
 * 将整篇文本切分为带重叠的分块
 * @param {string} shen_text 整篇文本
 * @returns {Array<string>} 分块数组
 */
function shen_splitText(shen_text) {
  const shen_paragraphs = shen_text.split('\n').map((shen_item) => shen_item.trim()).filter(Boolean);
  const shen_chunks = [];
  let shen_current = '';

  const shen_flush = () => {
    const shen_value = shen_current.trim();
    if (shen_value) {
      shen_chunks.push(shen_value);
    }
  };

  shen_paragraphs.forEach((shen_paragraph) => {
    const shen_pieces = shen_paragraph.length > SHEN_CHUNK_SIZE
      ? shen_splitLongParagraph(shen_paragraph, SHEN_CHUNK_SIZE)
      : [shen_paragraph];

    shen_pieces.forEach((shen_piece) => {
      if (!shen_current) {
        shen_current = shen_piece;
        return;
      }
      if (shen_current.length + shen_piece.length + 1 > SHEN_CHUNK_SIZE) {
        shen_flush();
        // 保留上一块尾部内容，提升相邻语境连贯性
        const shen_tail = shen_current.slice(-SHEN_CHUNK_OVERLAP);
        shen_current = shen_tail ? shen_tail + '\n' + shen_piece : shen_piece;
      } else {
        shen_current += '\n' + shen_piece;
      }
    });
  });

  shen_flush();
  return shen_chunks;
}

/**
 * 分批调用向量化接口
 * @param {Array<string>} shen_texts 文本数组
 * @returns {Promise<Array<Array<number>>>} 向量数组
 */
async function shen_embedTexts(shen_texts) {
  const shen_vectors = [];
  for (let shen_i = 0; shen_i < shen_texts.length; shen_i += SHEN_EMBED_BATCH) {
    const shen_batch = shen_texts.slice(shen_i, shen_i + SHEN_EMBED_BATCH);
    const shen_batchVectors = await shen_requestEmbedding(shen_batch);
    shen_batchVectors.forEach((shen_vector) => shen_vectors.push(shen_vector));
  }
  return shen_vectors;
}

/**
 * 导入单个文件到知识库：解析 -> 分块 -> 向量化 -> 入库
 * @param {Object} shen_file 文件信息 { shen_filePath, shen_docName, shen_docType, shen_docSize, shen_docSource }
 * @returns {Promise<Object>} { shen_docId, shen_chunkCount }
 */
async function shen_ingestFile(shen_file) {
  // 1. 解析文本
  const shen_text = await shen_extractText(shen_file.shen_filePath, shen_file.shen_docType);

  // 2. 文本分块
  const shen_chunks = shen_splitText(shen_text);
  if (shen_chunks.length === 0) {
    throw new Error('文件内容为空，无法构建知识库');
  }

  console.log(`[shen_kb_service] 文件《${shen_file.shen_docName}》解析完成，共 ${shen_chunks.length} 个分块，开始向量化`);

  // 3. 批量向量化
  const shen_vectors = await shen_embedTexts(shen_chunks);

  // 4. 写入文档与分块
  const shen_docId = await shen_kb_model.shen_insertDocument({
    shen_doc_name: shen_file.shen_docName,
    shen_doc_type: shen_file.shen_docType,
    shen_doc_size: shen_file.shen_docSize,
    shen_doc_chunk_count: shen_chunks.length,
    shen_doc_status: 'ready',
    shen_doc_source: shen_file.shen_docSource
  });
  await shen_kb_model.shen_insertChunks(shen_docId, shen_chunks, shen_vectors);
  await shen_kb_model.shen_updateDocumentStats(shen_docId, shen_chunks.length, shen_file.shen_docSize);

  console.log(`[shen_kb_service] 文件《${shen_file.shen_docName}》入库完成，文档 ID：${shen_docId}`);

  return {
    shen_docId,
    shen_chunkCount: shen_chunks.length
  };
}

/**
 * 计算两个向量的余弦相似度
 * @param {Array<number>} shen_a 向量 A
 * @param {Array<number>} shen_b 向量 B
 * @returns {number} 相似度（-1 ~ 1）
 */
function shen_cosineSimilarity(shen_a, shen_b) {
  let shen_dot = 0;
  let shen_normA = 0;
  let shen_normB = 0;
  const shen_length = Math.min(shen_a.length, shen_b.length);

  for (let shen_i = 0; shen_i < shen_length; shen_i++) {
    shen_dot += shen_a[shen_i] * shen_b[shen_i];
    shen_normA += shen_a[shen_i] * shen_a[shen_i];
    shen_normB += shen_b[shen_i] * shen_b[shen_i];
  }

  if (shen_normA === 0 || shen_normB === 0) {
    return 0;
  }
  return shen_dot / (Math.sqrt(shen_normA) * Math.sqrt(shen_normB));
}

/**
 * 向量检索：返回与问题最相关的知识片段
 * @param {string} shen_question 用户问题
 * @returns {Promise<Array>} 片段数组（含相似度分数）
 */
async function shen_searchKnowledge(shen_question) {
  const shen_rows = await shen_kb_model.shen_findReadyChunks();
  if (shen_rows.length === 0) {
    return [];
  }

  // 问题向量化
  const [shen_questionVector] = await shen_requestEmbedding([shen_question]);

  const shen_scored = shen_rows.map((shen_row) => {
    let shen_vector = [];
    try {
      shen_vector = JSON.parse(shen_row.shen_chunk_embedding || '[]');
    } catch (shen_error) {
      shen_vector = [];
    }
    return {
      shen_doc_name: shen_row.shen_doc_name,
      shen_chunk_index: shen_row.shen_chunk_index,
      shen_chunk_content: shen_row.shen_chunk_content,
      shen_score: shen_cosineSimilarity(shen_questionVector, shen_vector)
    };
  });

  return shen_scored
    .sort((shen_a, shen_b) => shen_b.shen_score - shen_a.shen_score)
    .slice(0, SHEN_TOP_K);
}

/**
 * 基于知识库回答问题（RAG）
 * @param {string} shen_question 用户问题
 * @returns {Promise<Object>} { shen_answer, shen_references, shen_model, shen_usage }
 */
async function shen_askKnowledge(shen_question) {
  // 1. 检索知识片段
  const shen_references = await shen_searchKnowledge(shen_question);
  if (shen_references.length === 0) {
    throw new Error('知识库为空，请先在页面上传知识库文件（支持 docx / doc / pptx / ppt / pdf / txt / md）');
  }

  console.log('[shen_kb_service] 检索到的知识片段：', shen_references.map((shen_item) => ({
    shen_doc_name: shen_item.shen_doc_name,
    shen_chunk_index: shen_item.shen_chunk_index,
    shen_score: Number(shen_item.shen_score.toFixed(4))
  })));

  // 2. 拼接参考资料上下文
  const shen_context = shen_references.map((shen_item, shen_index) => {
    return `【资料 ${shen_index + 1}】来源：《${shen_item.shen_doc_name}》第 ${shen_item.shen_chunk_index} 段\n${shen_item.shen_chunk_content}`;
  }).join('\n\n');

  // 3. 组织发送给大模型的消息
  const shen_messages = [
    {
      role: 'system',
      content: '你是科技资讯平台的知识库助手。只能依据用户提供的参考资料回答平台功能与科技领域问题，回答要简明准确、条理清晰；如果参考资料中没有相关信息，请明确回答“知识库中暂无相关信息”，不要编造内容。'
    },
    {
      role: 'user',
      content: `以下是知识库中的参考资料：\n\n${shen_context}\n\n用户问题：${shen_question}`
    }
  ];

  // 在服务端控制台输出发送给大模型的完整数据
  console.log('[shen_kb_service] 发送给大模型的数据：', JSON.stringify({
    model: shen_ai_config.model,
    messages: shen_messages,
    stream: false
  }, null, 2));

  // 4. 调用大模型
  const shen_result = await shen_requestChatCompletion(shen_messages);

  // 在服务端控制台输出大模型返回的原始数据
  console.log('[shen_kb_service] 大模型返回的数据：', JSON.stringify(shen_result, null, 2));

  const shen_choice = (shen_result.choices && shen_result.choices[0]) || {};
  const shen_answer = (shen_choice.message && shen_choice.message.content) || '';

  if (!shen_answer) {
    throw new Error('大模型未返回有效回答');
  }

  return {
    shen_answer,
    shen_references: shen_references.map((shen_item) => ({
      shen_doc_name: shen_item.shen_doc_name,
      shen_chunk_index: shen_item.shen_chunk_index,
      shen_score: Number(shen_item.shen_score.toFixed(4)),
      shen_content: shen_item.shen_chunk_content
    })),
    shen_model: shen_result.model || shen_ai_config.model,
    shen_usage: shen_result.usage || null
  };
}

module.exports = {
  shen_splitText,
  shen_ingestFile,
  shen_searchKnowledge,
  shen_askKnowledge
};
