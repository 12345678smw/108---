/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台管理数据模型
 * 职责：三类实体（新闻 / 图文 / 用户）的分页查询、详情、新增、修改、删除，
 *      以及仪表盘统计数据；字段使用白名单映射，避免 SQL 注入
 */
const { shen_pool } = require('../config/shen_db');

// 实体配置：主键、表名、字段映射、搜索条件
const SHEN_ENTITIES = {
  news: {
    table: 'shen_news',
    id: 'shen_news_id',
    order: 'shen_news_publish_time DESC, shen_news_id DESC',
    fields: [
      'shen_news_title', 'shen_news_summary', 'shen_news_category', 'shen_news_source',
      'shen_news_author', 'shen_news_url', 'shen_news_publish_time', 'shen_news_views'
    ],
    search: ['shen_news_title', 'shen_news_summary', 'shen_news_category', 'shen_news_source']
  },
  gallery: {
    table: 'shen_gallery',
    id: 'shen_gallery_id',
    order: 'shen_gallery_publish_date DESC, shen_gallery_id DESC',
    fields: [
      'shen_gallery_title', 'shen_gallery_desc', 'shen_gallery_image',
      'shen_gallery_tag', 'shen_gallery_author', 'shen_gallery_publish_date', 'shen_gallery_likes'
    ],
    search: ['shen_gallery_title', 'shen_gallery_desc', 'shen_gallery_tag', 'shen_gallery_author']
  },
  users: {
    table: 'shen_user',
    id: 'shen_user_id',
    order: 'shen_user_id DESC',
    fields: ['shen_username', 'shen_nickname', 'shen_password'],
    search: ['shen_username', 'shen_nickname']
  }
};

/**
 * 获取实体配置
 * @param {string} shen_entity 实体名称
 * @returns {Object|null} 配置
 */
function shen_getEntity(shen_entity) {
  return SHEN_ENTITIES[shen_entity] || null;
}

/**
 * 分页查询列表
 * @param {string} shen_entity 实体名称
 * @param {Object} shen_query { keyword, page, pageSize }
 * @returns {Promise<Object>} { list, total, page, pageSize }
 */
async function shen_findPage(shen_entity, shen_query) {
  const shen_config = shen_getEntity(shen_entity);
  const shen_keyword = String(shen_query.keyword || '').trim();
  const shen_page = Math.max(1, parseInt(shen_query.page, 10) || 1);
  const shen_pageSize = Math.min(50, Math.max(5, parseInt(shen_query.pageSize, 10) || 10));

  let shen_where = '';
  const shen_params = [];
  if (shen_keyword) {
    shen_where = ' WHERE ' + shen_config.search.map((shen_field) => `${shen_field} LIKE ?`).join(' OR ');
    shen_config.search.forEach(() => shen_params.push(`%${shen_keyword}%`));
  }

  const [shen_countRows] = await shen_pool.query(
    `SELECT COUNT(*) AS shen_total FROM ${shen_config.table}${shen_where}`,
    shen_params
  );
  const shen_total = shen_countRows[0].shen_total;

  const shen_offset = (shen_page - 1) * shen_pageSize;
  const [shen_rows] = await shen_pool.query(
    `SELECT * FROM ${shen_config.table}${shen_where} ORDER BY ${shen_config.order} LIMIT ? OFFSET ?`,
    [...shen_params, shen_pageSize, shen_offset]
  );

  return {
    list: shen_rows,
    total: shen_total,
    page: shen_page,
    pageSize: shen_pageSize,
    pages: Math.max(1, Math.ceil(shen_total / shen_pageSize))
  };
}

/**
 * 按主键查询详情
 */
async function shen_findById(shen_entity, shen_id) {
  const shen_config = shen_getEntity(shen_entity);
  const [shen_rows] = await shen_pool.query(
    `SELECT * FROM ${shen_config.table} WHERE ${shen_config.id} = ? LIMIT 1`,
    [shen_id]
  );
  return shen_rows.length > 0 ? shen_rows[0] : null;
}

/**
 * 新增记录
 * @param {string} shen_entity 实体名
 * @param {Object} shen_data 字段数据
 * @returns {Promise<number>} 新主键
 */
async function shen_create(shen_entity, shen_data) {
  const shen_config = shen_getEntity(shen_entity);
  const shen_fields = shen_config.fields.filter((shen_field) => shen_data[shen_field] !== undefined);
  const shen_placeholders = shen_fields.map(() => '?').join(', ');
  const [shen_result] = await shen_pool.query(
    `INSERT INTO ${shen_config.table} (${shen_fields.join(', ')}) VALUES (${shen_placeholders})`,
    shen_fields.map((shen_field) => shen_data[shen_field])
  );
  return shen_result.insertId;
}

/**
 * 修改记录
 * @returns {Promise<number>} 受影响行数
 */
async function shen_update(shen_entity, shen_id, shen_data) {
  const shen_config = shen_getEntity(shen_entity);
  const shen_fields = shen_config.fields.filter((shen_field) => shen_data[shen_field] !== undefined);
  if (shen_fields.length === 0) {
    return 0;
  }
  const shen_set = shen_fields.map((shen_field) => `${shen_field} = ?`).join(', ');
  const [shen_result] = await shen_pool.query(
    `UPDATE ${shen_config.table} SET ${shen_set} WHERE ${shen_config.id} = ?`,
    [...shen_fields.map((shen_field) => shen_data[shen_field]), shen_id]
  );
  return shen_result.affectedRows;
}

/**
 * 删除记录
 * @returns {Promise<number>} 受影响行数
 */
async function shen_remove(shen_entity, shen_id) {
  const shen_config = shen_getEntity(shen_entity);
  const [shen_result] = await shen_pool.query(
    `DELETE FROM ${shen_config.table} WHERE ${shen_config.id} = ?`,
    [shen_id]
  );
  return shen_result.affectedRows;
}

/**
 * 仪表盘统计数据（全部来自数据库真实数据）
 * @returns {Promise<Object>} 统计结果
 */
async function shen_getStats() {
  const [[shen_newsCount]] = await shen_pool.query('SELECT COUNT(*) AS shen_total FROM shen_news');
  const [[shen_galleryCount]] = await shen_pool.query('SELECT COUNT(*) AS shen_total FROM shen_gallery');
  const [[shen_userCount]] = await shen_pool.query('SELECT COUNT(*) AS shen_total FROM shen_user');
  const [[shen_docCount]] = await shen_pool.query('SELECT COUNT(*) AS shen_total FROM shen_kb_document');
  const [[shen_chunkCount]] = await shen_pool.query('SELECT COUNT(*) AS shen_total FROM shen_kb_chunk');

  const [shenCategories] = await shen_pool.query(
    'SELECT shen_news_category AS shen_label, COUNT(*) AS shen_value FROM shen_news GROUP BY shen_news_category ORDER BY shen_value DESC'
  );

  const [shenViews] = await shen_pool.query(
    'SELECT shen_news_title AS shen_label, shen_news_views AS shen_value FROM shen_news ORDER BY shen_news_views DESC LIMIT 5'
  );

  const [shenFormats] = await shen_pool.query(
    'SELECT shen_doc_type AS shen_label, COUNT(*) AS shen_value FROM shen_kb_document GROUP BY shen_doc_type'
  );

  const [shenTrend] = await shen_pool.query(
    `SELECT DATE_FORMAT(shen_created_at, '%m-%d') AS shen_label, COUNT(*) AS shen_value
     FROM shen_user
     WHERE shen_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE_FORMAT(shen_created_at, '%m-%d')
     ORDER BY shen_label`
  );

  return {
    shen_cards: {
      shen_news: shen_newsCount.shen_total,
      shen_gallery: shen_galleryCount.shen_total,
      shen_users: shen_userCount.shen_total,
      shen_documents: shen_docCount.shen_total,
      shen_chunks: shen_chunkCount.shen_total
    },
    shen_news_categories: shenCategories,
    shen_news_views: shenViews,
    shen_kb_formats: shenFormats,
    shen_user_trend: shenTrend
  };
}

module.exports = {
  shen_getEntity,
  shen_findPage,
  shen_findById,
  shen_create,
  shen_update,
  shen_remove,
  shen_getStats
};
