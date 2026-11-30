/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 *
 * 科技资讯评论情感分类控制器
 * 职责：接收 Excel 上传文件，调用分析服务并返回统一 JSON 结果
 */
const { shen_analyzeReviews } = require('../services/shen_review_service');

/**
 * 兼容 multer 对中文文件名的 latin1 解码问题
 * @param {string} shen_name 原始文件名
 * @returns {string} 修正后的文件名
 */
function shen_decodeFileName(shen_name) {
  if (/[\u4e00-\u9fa5]/.test(shen_name)) {
    return shen_name;
  }
  const shen_decoded = Buffer.from(shen_name, 'latin1').toString('utf8');
  return /[\u4e00-\u9fa5]/.test(shen_decoded) ? shen_decoded : shen_name;
}

/**
 * Excel 评论情感分析
 * 接口：POST /api/shen_review/analyze（multipart/form-data，字段名 shen_file）
 */
async function shen_analyze(req, res) {
  if (!req.file) {
    return res.json({ code: 1, msg: '未接收到上传文件，请选择 Excel 文件后重试', data: null });
  }

  const shen_fileName = shen_decodeFileName(req.file.originalname);

  try {
    const shen_data = await shen_analyzeReviews(req.file.buffer, shen_fileName);

    res.json({
      code: 0,
      msg: `分析完成，共处理 ${shen_data.shen_total} 条科技评论`,
      data: shen_data
    });
  } catch (shen_error) {
    console.error('[shen_review_controller] 评论分析失败：', shen_error.message);
    res.json({
      code: 1,
      msg: shen_error.message || '评论分析失败，请稍后重试',
      data: null
    });
  }
}

module.exports = {
  shen_analyze
};
