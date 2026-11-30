/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 *
 * 科技资讯评论情感分类服务
 * 职责：解析 Excel 评论数据 -> 分批调用大模型分类（好评 / 中评 / 差评）-> 汇总分布与精选评论
 */
const XLSX = require('xlsx');
const { shen_ai_config, shen_requestChatCompletion } = require('../config/shen_ai');

// 单次请求携带的评论条数（控制上下文长度与解析稳定性）
const SHEN_BATCH_SIZE = 10;
// 单文件最多处理的评论条数
const SHEN_MAX_REVIEWS = 200;
// 三类情感标签
const SHEN_SENTIMENTS = ['好评', '中评', '差评'];

/**
 * 从表头中查找匹配的列名
 * @param {Array<string>} shen_keys 表头字段
 * @param {Array<string>} shen_keywords 匹配关键词
 * @returns {string|null} 命中的列名
 */
function shen_findColumn(shen_keys, shen_keywords) {
  for (let shen_i = 0; shen_i < shen_keys.length; shen_i++) {
    const shen_key = String(shen_keys[shen_i]).trim();
    for (let shen_j = 0; shen_j < shen_keywords.length; shen_j++) {
      if (shen_key.indexOf(shen_keywords[shen_j]) !== -1) {
        return shen_keys[shen_i];
      }
    }
  }
  return null;
}

/**
 * 解析 Excel 文件中的评论数据
 * @param {Buffer} shen_buffer 文件内容
 * @returns {Array<Object>} 评论数组 { shen_index, shen_nickname, shen_rating, shen_content }
 */
function shen_parseExcel(shen_buffer) {
  const shen_book = XLSX.read(shen_buffer, { type: 'buffer' });
  const shen_sheetName = shen_book.SheetNames[0];
  if (!shen_sheetName) {
    throw new Error('Excel 中没有可读取的工作表');
  }

  const shen_sheet = shen_book.Sheets[shen_sheetName];
  const shen_rows = XLSX.utils.sheet_to_json(shen_sheet, { defval: '' });

  if (shen_rows.length === 0) {
    throw new Error('Excel 中没有数据行');
  }

  const shen_keys = Object.keys(shen_rows[0]);
  const shen_contentKey = shen_findColumn(shen_keys, ['评论内容', '评论', '内容', '评价']);
  const shen_nicknameKey = shen_findColumn(shen_keys, ['昵称', '用户', '会员']);
  const shen_ratingKey = shen_findColumn(shen_keys, ['评分', '星级', '分数']);

  if (!shen_contentKey) {
    throw new Error('未识别到评论内容列，请确保表头包含“评论内容”或“评论”列');
  }

  const shen_reviews = [];
  shen_rows.forEach((shen_row) => {
    const shen_content = String(shen_row[shen_contentKey] || '').trim();
    if (!shen_content) {
      return;
    }
    shen_reviews.push({
      shen_index: shen_reviews.length + 1,
      shen_nickname: shen_nicknameKey ? String(shen_row[shen_nicknameKey] || '').trim() : '',
      shen_rating: shen_ratingKey ? Number(shen_row[shen_ratingKey]) || null : null,
      shen_content
    });
  });

  if (shen_reviews.length === 0) {
    throw new Error('未读取到有效评论内容，请检查 Excel 数据是否为空');
  }

  if (shen_reviews.length > SHEN_MAX_REVIEWS) {
    throw new Error(`单个文件最多支持 ${SHEN_MAX_REVIEWS} 条评论，当前 ${shen_reviews.length} 条，请拆分后上传`);
  }

  return shen_reviews;
}

/**
 * 将模型返回文本中的 JSON 数组解析出来
 * @param {string} shen_text 模型输出
 * @returns {Array|null} 解析结果
 */
function shen_parseJsonArray(shen_text) {
  const shen_start = shen_text.indexOf('[');
  const shen_end = shen_text.lastIndexOf(']');
  if (shen_start === -1 || shen_end === -1 || shen_end <= shen_start) {
    return null;
  }
  try {
    const shen_parsed = JSON.parse(shen_text.slice(shen_start, shen_end + 1));
    return Array.isArray(shen_parsed) ? shen_parsed : null;
  } catch (shen_error) {
    return null;
  }
}

/**
 * 归一化情感标签，避免模型输出“正面/负面”等近似表达
 * @param {string} shen_value 原始标签
 * @returns {string} 好评 / 中评 / 差评
 */
function shen_normalizeSentiment(shen_value) {
  const shen_text = String(shen_value || '').trim();
  if (shen_text.indexOf('好评') !== -1 || shen_text.indexOf('正面') !== -1 || shen_text.indexOf('积极') !== -1) {
    return '好评';
  }
  if (shen_text.indexOf('差评') !== -1 || shen_text.indexOf('负面') !== -1 || shen_text.indexOf('消极') !== -1) {
    return '差评';
  }
  return '中评';
}

/**
 * 调用大模型对一批评论进行分类
 * @param {Array<Object>} shen_batch 本批评论
 * @param {number} shen_batchNo 批次序号（仅用于日志）
 * @returns {Promise<Array<Object>>} 分类结果
 */
async function shen_classifyBatch(shen_batch, shen_batchNo) {
  const shen_messages = [
    {
      role: 'system',
      content: '你是科技资讯与科技产品评论情感分析专家。请把每条评论分为“好评”“中评”“差评”三类：好评表示明确满意或推荐；中评表示褒贬参半、态度中性或仅提出小问题；差评表示明确不满、投诉或强烈负面体验。只输出 JSON 数组，不要输出任何解释、Markdown 代码块或多余文字。数组元素格式：{"index": 评论编号, "sentiment": "好评|中评|差评", "reason": "不超过20字的中文判断依据"}'
    },
    {
      role: 'user',
      content: '请分析以下评论：\n' + shen_batch
        .map((shen_item) => `${shen_item.shen_index}. ${shen_item.shen_content}`)
        .join('\n')
    }
  ];

  console.log(`[shen_review_service] 第 ${shen_batchNo} 批发送给大模型的数据：`, JSON.stringify({
    model: shen_ai_config.model,
    messages: shen_messages,
    stream: false
  }, null, 2));

  const shen_result = await shen_requestChatCompletion(shen_messages);

  console.log(`[shen_review_service] 第 ${shen_batchNo} 批大模型返回的数据：`, JSON.stringify(shen_result, null, 2));

  const shen_choice = (shen_result.choices && shen_result.choices[0]) || {};
  const shen_content = (shen_choice.message && shen_choice.message.content) || '';
  let shen_parsed = shen_parseJsonArray(shen_content);

  // 首次解析失败时重试一次，进一步强调只输出 JSON
  if (!shen_parsed) {
    console.warn('[shen_review_service] 模型返回格式异常，正在重试该批次');
    const shen_retryMessages = shen_messages.concat([
      { role: 'assistant', content: shen_content },
      { role: 'user', content: '请只输出 JSON 数组，不要包含任何解释文字或代码块标记。' }
    ]);
    const shen_retryResult = await shen_requestChatCompletion(shen_retryMessages);
    console.log(`[shen_review_service] 第 ${shen_batchNo} 批重试返回的数据：`, JSON.stringify(shen_retryResult, null, 2));
    const shen_retryChoice = (shen_retryResult.choices && shen_retryResult.choices[0]) || {};
    shen_parsed = shen_parseJsonArray((shen_retryChoice.message && shen_retryChoice.message.content) || '');
  }

  if (!shen_parsed) {
    throw new Error('大模型分类结果解析失败，请稍后重试');
  }

  // 以编号映射结果，保证批次内顺序与内容对应
  const shen_map = {};
  shen_parsed.forEach((shen_item) => {
    const shen_id = Number(shen_item.index);
    if (shen_id) {
      shen_map[shen_id] = {
        shen_sentiment: shen_normalizeSentiment(shen_item.sentiment),
        shen_reason: String(shen_item.reason || '').trim().slice(0, 40)
      };
    }
  });

  return shen_batch.map((shen_item) => {
    const shen_hit = shen_map[shen_item.shen_index] || {};
    return Object.assign({}, shen_item, {
      shen_sentiment: shen_hit.shen_sentiment || '中评',
      shen_reason: shen_hit.shen_reason || '模型未给出判断依据'
    });
  });
}

/**
 * 统计三类情感的数量与占比
 * @param {Array<Object>} shen_reviews 已分类评论
 * @returns {Array<Object>} 分布数组
 */
function shen_buildDistribution(shen_reviews) {
  const shen_total = shen_reviews.length;
  return SHEN_SENTIMENTS.map((shen_sentiment) => {
    const shen_count = shen_reviews.filter((shen_item) => shen_item.shen_sentiment === shen_sentiment).length;
    return {
      shen_sentiment,
      shen_count,
      shen_percent: shen_total === 0 ? 0 : Number(((shen_count / shen_total) * 100).toFixed(1))
    };
  });
}

/**
 * 挑选精选评论：每类取内容最完整（长度最长）的前 2 条
 * @param {Array<Object>} shen_reviews 已分类评论
 * @returns {Array<Object>} 精选评论数组
 */
function shen_pickFeatured(shen_reviews) {
  const shen_featured = [];
  SHEN_SENTIMENTS.forEach((shen_sentiment) => {
    const shen_group = shen_reviews
      .filter((shen_item) => shen_item.shen_sentiment === shen_sentiment)
      .sort((shen_a, shen_b) => shen_b.shen_content.length - shen_a.shen_content.length)
      .slice(0, 2);
    shen_featured.push.apply(shen_featured, shen_group);
  });
  return shen_featured;
}

/**
 * 商业评论情感分析主流程
 * @param {Buffer} shen_buffer Excel 文件内容
 * @param {string} shen_fileName 文件名
 * @returns {Promise<Object>} 分析结果
 */
async function shen_analyzeReviews(shen_buffer, shen_fileName) {
  // 1. 解析 Excel
  const shen_reviews = shen_parseExcel(shen_buffer);
  console.log(`[shen_review_service] 文件《${shen_fileName}》解析出 ${shen_reviews.length} 条评论`);

  // 2. 分批调用大模型分类
  const shen_classified = [];
  let shen_batchNo = 1;
  for (let shen_i = 0; shen_i < shen_reviews.length; shen_i += SHEN_BATCH_SIZE) {
    const shen_batch = shen_reviews.slice(shen_i, shen_i + SHEN_BATCH_SIZE);
    const shen_batchResult = await shen_classifyBatch(shen_batch, shen_batchNo);
    shen_batchResult.forEach((shen_item) => shen_classified.push(shen_item));
    shen_batchNo += 1;
  }

  // 3. 汇总分布与精选评论
  return {
    shen_file_name: shen_fileName,
    shen_model: shen_ai_config.model,
    shen_total: shen_classified.length,
    shen_distribution: shen_buildDistribution(shen_classified),
    shen_reviews: shen_classified,
    shen_featured: shen_pickFeatured(shen_classified)
  };
}

module.exports = {
  shen_analyzeReviews
};
