/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 科技新闻控制器（Controller 层）
 * 职责：调用 Model 层查询新闻数据，并按统一 JSON 格式返回
 */
const { shen_findNewsList } = require('../models/shen_news_model');

/**
 * 获取科技新闻列表
 * 接口：GET /api/shen_news/list
 */
async function shen_getNewsList(req, res) {
  try {
    const shen_list = await shen_findNewsList();
    res.json({
      code: 0,
      msg: '科技新闻列表获取成功',
      data: {
        shen_total: shen_list.length,
        shen_list
      }
    });
  } catch (shen_error) {
    console.error('[shen_news_controller] 新闻查询失败：', shen_error.message);
    res.json({
      code: 1,
      msg: `科技新闻列表获取失败：${shen_error.message}`,
      data: {
        shen_total: 0,
        shen_list: []
      }
    });
  }
}

module.exports = {
  shen_getNewsList
};
