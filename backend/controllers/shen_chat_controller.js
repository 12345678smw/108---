/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 *
 * AI 聊天控制器（Controller 层）
 * 职责：接收前端的对话历史，补充系统提示词后调用硅基流动大模型接口并回传回复内容
 */
const { shen_ai_config, shen_requestChatCompletion } = require('../config/shen_ai');

// 系统提示词：限定助手的角色与回答风格
const shen_system_prompt = '你是一个专业、友好的中文 AI 助手，擅长解答科技资讯、编程开发与日常问题，回答力求简洁准确。';

// 单次请求允许携带的最大历史消息条数，避免上下文过长
const shen_maxHistory = 20;

/**
 * 与 AI 进行一轮对话
 * 请求体：{ shen_messages: [{ role: 'user' | 'assistant', content: '...' }] }
 * 接口：POST /api/shen_chat/completions
 */
async function shen_chat(req, res) {
  const shen_body = req.body || {};
  const shen_messages = Array.isArray(shen_body.shen_messages) ? shen_body.shen_messages : [];

  // 1. 过滤非法消息，只保留内容非空的 user / assistant 消息
  const shen_validMessages = shen_messages
    .filter((shen_item) => {
      return shen_item &&
        (shen_item.role === 'user' || shen_item.role === 'assistant') &&
        typeof shen_item.content === 'string' &&
        shen_item.content.trim().length > 0;
    })
    .slice(-shen_maxHistory)
    .map((shen_item) => ({
      role: shen_item.role,
      content: shen_item.content.trim()
    }));

  // 2. 参数校验：必须至少有一条用户消息
  if (shen_validMessages.length === 0) {
    return res.json({
      code: 1,
      msg: '消息内容不能为空，请先输入对话内容',
      data: null
    });
  }

  // 3. 校验密钥是否已配置
  if (!shen_ai_config.apiKey) {
    return res.json({
      code: 1,
      msg: '未配置大模型 API Key，请在 backend/.env 中设置 SILICONFLOW_API_KEY',
      data: null
    });
  }

  try {
    // 4. 拼接系统提示词后调用上游接口
    const shen_requestMessages = [{ role: 'system', content: shen_system_prompt }].concat(shen_validMessages);

    // 在服务端控制台输出真正发送给大模型的数据，便于调试
    console.log('[shen_chat_controller] 发送给大模型的数据：', JSON.stringify({
      model: shen_ai_config.model,
      messages: shen_requestMessages,
      stream: false
    }, null, 2));

    const shen_result = await shen_requestChatCompletion(shen_requestMessages);

    // 在服务端控制台输出大模型返回的原始数据
    console.log('[shen_chat_controller] 大模型返回的数据：', JSON.stringify(shen_result, null, 2));

    const shen_choice = (shen_result.choices && shen_result.choices[0]) || {};
    const shen_reply = (shen_choice.message && shen_choice.message.content) || '';

    if (!shen_reply) {
      throw new Error('大模型未返回有效内容');
    }

    res.json({
      code: 0,
      msg: 'AI 回复成功',
      data: {
        shen_reply: shen_reply,
        shen_model: shen_result.model || shen_ai_config.model,
        shen_finish_reason: shen_choice.finish_reason || 'stop',
        shen_usage: shen_result.usage || null,
        shen_create_time: new Date().toISOString()
      }
    });
  } catch (shen_error) {
    console.error('[shen_chat_controller] AI 对话失败：', shen_error.message);
    res.json({
      code: 1,
      msg: shen_error.message || 'AI 对话失败，请稍后重试',
      data: null
    });
  }
}

module.exports = {
  shen_chat
};
