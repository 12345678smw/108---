/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 *
 * 大模型接口配置模块（硅基流动 SiliconFlow）
 * 作用：从 backend/.env 读取 API Key、接口地址与模型名称，并封装一次对话请求
 * 说明：API Key 只允许存放在 .env 中，前端不接触任何密钥
 */
const path = require('path');

// 加载 .env，保证任意启动目录下都能读取到密钥配置
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// 大模型调用配置
const shen_ai_config = {
  apiKey: process.env.SILICONFLOW_API_KEY || '',
  apiUrl: process.env.SILICONFLOW_API_URL || 'https://api.siliconflow.cn/v1/chat/completions',
  model: process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash',
  embeddingUrl: process.env.SILICONFLOW_EMBEDDING_URL || 'https://api.siliconflow.cn/v1/embeddings',
  embeddingModel: process.env.SILICONFLOW_EMBEDDING_MODEL || 'BAAI/bge-m3',
  // 语音识别（语音转文字）配置
  asrUrl: process.env.SILICONFLOW_ASR_URL || 'https://api.siliconflow.cn/v1/audio/transcriptions',
  asrModel: process.env.SILICONFLOW_ASR_MODEL || 'FunAudioLLM/SenseVoiceSmall',
  // 图像识别（视觉语言模型）配置
  visionModel: process.env.SILICONFLOW_VISION_MODEL || 'Qwen/Qwen3-VL-8B-Instruct',
  visionTimeout: 120000,
  timeout: 60000
};

/**
 * 请求大模型对话补全接口（非流式）
 * @param {Array} shen_messages 消息数组，格式 [{ role, content }]
 * @returns {Promise<Object>} 上游接口返回的 JSON 数据
 */
async function shen_requestChatCompletion(shen_messages) {
  const shen_response = await fetch(shen_ai_config.apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${shen_ai_config.apiKey}`
    },
    body: JSON.stringify({
      model: shen_ai_config.model,
      messages: shen_messages,
      stream: false
    }),
    // 超时保护，避免上游长时间无响应导致请求挂起
    signal: AbortSignal.timeout(shen_ai_config.timeout)
  });

  const shen_result = await shen_response.json().catch(() => ({}));

  // 上游返回非 2xx 时，抛出带业务错误信息的异常
  if (!shen_response.ok) {
    const shen_upstreamMessage = (shen_result && shen_result.message) ||
      (shen_result && shen_result.error && shen_result.error.message) ||
      `HTTP ${shen_response.status}`;
    throw new Error(`大模型接口调用失败：${shen_upstreamMessage}`);
  }

  return shen_result;
}

/**
 * 调用文本向量化接口（Embedding），用于知识库检索
 * @param {Array<string>} shen_texts 待向量化的文本数组
 * @returns {Promise<Array<Array<number>>>} 与输入顺序一致的向量数组
 */
async function shen_requestEmbedding(shen_texts) {
  const shen_response = await fetch(shen_ai_config.embeddingUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${shen_ai_config.apiKey}`
    },
    body: JSON.stringify({
      model: shen_ai_config.embeddingModel,
      input: shen_texts,
      encoding_format: 'float'
    }),
    signal: AbortSignal.timeout(shen_ai_config.timeout)
  });

  const shen_result = await shen_response.json().catch(() => ({}));

  if (!shen_response.ok) {
    const shen_upstreamMessage = (shen_result && shen_result.message) ||
      (shen_result && shen_result.error && shen_result.error.message) ||
      `HTTP ${shen_response.status}`;
    throw new Error(`向量化接口调用失败：${shen_upstreamMessage}`);
  }

  if (!shen_result.data || !Array.isArray(shen_result.data)) {
    throw new Error('向量化接口未返回有效向量');
  }

  // 上游按 index 返回，这里按 index 排序保证与输入顺序一致
  return shen_result.data
    .slice()
    .sort((shen_a, shen_b) => shen_a.index - shen_b.index)
    .map((shen_item) => shen_item.embedding);
}

/**
 * 调用语音识别接口（语音转文字）
 * @param {Buffer} shen_buffer 音频二进制数据
 * @param {string} shen_fileName 原始文件名
 * @param {string} shen_mimeType 音频 MIME 类型
 * @returns {Promise<Object>} 上游返回结果 { text, language, usage }
 */
async function shen_requestTranscription(shen_buffer, shen_fileName, shen_mimeType) {
  const shen_form = new FormData();
  shen_form.append('file', new Blob([shen_buffer], { type: shen_mimeType || 'application/octet-stream' }), shen_fileName);
  shen_form.append('model', shen_ai_config.asrModel);

  const shen_response = await fetch(shen_ai_config.asrUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${shen_ai_config.apiKey}`
    },
    body: shen_form,
    signal: AbortSignal.timeout(shen_ai_config.visionTimeout)
  });

  const shen_result = await shen_response.json().catch(() => ({}));

  if (!shen_response.ok) {
    const shen_upstreamMessage = (shen_result && shen_result.message) ||
      (shen_result && shen_result.error && shen_result.error.message) ||
      `HTTP ${shen_response.status}`;
    throw new Error(`语音识别接口调用失败：${shen_upstreamMessage}`);
  }

  return shen_result;
}

/**
 * 调用视觉语言模型（图像识别），消息中需携带 image_url
 * @param {Array} shen_messages 消息数组
 * @returns {Promise<Object>} 上游接口返回的 JSON 数据
 */
async function shen_requestVisionCompletion(shen_messages) {
  const shen_response = await fetch(shen_ai_config.apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${shen_ai_config.apiKey}`
    },
    body: JSON.stringify({
      model: shen_ai_config.visionModel,
      messages: shen_messages,
      stream: false
    }),
    signal: AbortSignal.timeout(shen_ai_config.visionTimeout)
  });

  const shen_result = await shen_response.json().catch(() => ({}));

  if (!shen_response.ok) {
    const shen_upstreamMessage = (shen_result && shen_result.message) ||
      (shen_result && shen_result.error && shen_result.error.message) ||
      `HTTP ${shen_response.status}`;
    throw new Error(`图像识别接口调用失败：${shen_upstreamMessage}`);
  }

  return shen_result;
}

module.exports = {
  shen_ai_config,
  shen_requestChatCompletion,
  shen_requestEmbedding,
  shen_requestTranscription,
  shen_requestVisionCompletion
};
