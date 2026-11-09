/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 科技新闻数据模型（Model 层）
 * 职责：只负责与 shen_news 表交互，不含任何 HTTP 相关逻辑
 */
const { shen_pool } = require('../config/shen_db');

/**
 * 查询全部科技新闻，按发布时间倒序
 * @returns {Promise<Array>} 新闻记录数组
 */
async function shen_findNewsList() {
  const shen_sql = `
    SELECT
      shen_news_id,
      shen_news_title,
      shen_news_summary,
      shen_news_category,
      shen_news_source,
      shen_news_author,
      shen_news_url,
      shen_news_publish_time,
      shen_news_views
    FROM shen_news
    ORDER BY shen_news_publish_time DESC
  `;
  const [shen_rows] = await shen_pool.query(shen_sql);
  return shen_rows;
}

module.exports = {
  shen_findNewsList
};
