/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 图文列表数据模型（Model 层）
 * 职责：只负责与 shen_gallery 表交互，不含任何 HTTP 相关逻辑
 */
const { shen_pool } = require('../config/shen_db');

/**
 * 查询全部图文数据，按发布日期倒序
 * @returns {Promise<Array>} 图文记录数组
 */
async function shen_findGalleryList() {
  const shen_sql = `
    SELECT
      shen_gallery_id,
      shen_gallery_title,
      shen_gallery_desc,
      shen_gallery_image,
      shen_gallery_tag,
      shen_gallery_author,
      shen_gallery_publish_date,
      shen_gallery_likes
    FROM shen_gallery
    ORDER BY shen_gallery_publish_date DESC
  `;
  const [shen_rows] = await shen_pool.query(shen_sql);
  return shen_rows;
}

module.exports = {
  shen_findGalleryList
};
