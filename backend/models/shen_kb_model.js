/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 *
 * 知识库数据模型（Model 层）
 * 职责：沉淀 shen_kb_document 与 shen_kb_chunk 两张表的全部 SQL 访问
 */
const { shen_pool } = require('../config/shen_db');

/**
 * 新增一条知识库文档记录
 * @param {Object} shen_doc 文档信息
 * @returns {Promise<number>} 新增文档 ID
 */
async function shen_insertDocument(shen_doc) {
  const shen_sql = `
    INSERT INTO shen_kb_document
      (shen_doc_name, shen_doc_type, shen_doc_size, shen_doc_chunk_count, shen_doc_status, shen_doc_source)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  const [shen_result] = await shen_pool.query(shen_sql, [
    shen_doc.shen_doc_name,
    shen_doc.shen_doc_type,
    shen_doc.shen_doc_size,
    shen_doc.shen_doc_chunk_count || 0,
    shen_doc.shen_doc_status || 'ready',
    shen_doc.shen_doc_source || ''
  ]);
  return shen_result.insertId;
}

/**
 * 更新文档的分块数量与文件大小
 * @param {number} shen_docId 文档 ID
 * @param {number} shen_chunkCount 分块数量
 * @param {number} shen_docSize 文件大小
 */
async function shen_updateDocumentStats(shen_docId, shen_chunkCount, shen_docSize) {
  const shen_sql = `
    UPDATE shen_kb_document
       SET shen_doc_chunk_count = ?, shen_doc_size = ?, shen_doc_status = 'ready'
     WHERE shen_doc_id = ?
  `;
  await shen_pool.query(shen_sql, [shen_chunkCount, shen_docSize, shen_docId]);
}

/**
 * 批量写入文档分块及其向量
 * @param {number} shen_docId 文档 ID
 * @param {Array<string>} shen_chunks 分块文本
 * @param {Array<Array<number>>} shen_vectors 对应向量
 */
async function shen_insertChunks(shen_docId, shen_chunks, shen_vectors) {
  if (shen_chunks.length === 0) {
    return;
  }
  // 组装批量 VALUES，减少数据库往返次数
  const shen_values = shen_chunks.map((shen_content, shen_index) => [
    shen_docId,
    shen_index + 1,
    shen_content,
    JSON.stringify(shen_vectors[shen_index] || [])
  ]);
  const shen_sql = `
    INSERT INTO shen_kb_chunk
      (shen_doc_id, shen_chunk_index, shen_chunk_content, shen_chunk_embedding)
    VALUES ?
  `;
  await shen_pool.query(shen_sql, [shen_values]);
}

/**
 * 查询知识库文档列表（按创建时间倒序）
 * @returns {Promise<Array>} 文档数组
 */
async function shen_findDocuments() {
  const shen_sql = `
    SELECT
      shen_doc_id,
      shen_doc_name,
      shen_doc_type,
      shen_doc_size,
      shen_doc_chunk_count,
      shen_doc_status,
      shen_doc_source,
      shen_doc_create_time
    FROM shen_kb_document
    ORDER BY shen_doc_create_time DESC, shen_doc_id DESC
  `;
  const [shen_rows] = await shen_pool.query(shen_sql);
  return shen_rows;
}

/**
 * 按名称查询文档（用于避免重复导入）
 * @param {string} shen_docName 文档名称
 * @returns {Promise<Object|null>} 文档记录
 */
async function shen_findDocumentByName(shen_docName) {
  const [shen_rows] = await shen_pool.query(
    'SELECT shen_doc_id, shen_doc_name, shen_doc_chunk_count FROM shen_kb_document WHERE shen_doc_name = ? LIMIT 1',
    [shen_docName]
  );
  return shen_rows.length ? shen_rows[0] : null;
}

/**
 * 删除文档（分块由外键级联删除）
 * @param {number} shen_docId 文档 ID
 * @returns {Promise<number>} 受影响行数
 */
async function shen_deleteDocument(shen_docId) {
  const [shen_result] = await shen_pool.query(
    'DELETE FROM shen_kb_document WHERE shen_doc_id = ?',
    [shen_docId]
  );
  return shen_result.affectedRows;
}

/**
 * 查询全部可用文档的分块及其向量
 * @returns {Promise<Array>} 分块数组（含所属文档名称）
 */
async function shen_findReadyChunks() {
  const shen_sql = `
    SELECT
      c.shen_chunk_id,
      c.shen_doc_id,
      c.shen_chunk_index,
      c.shen_chunk_content,
      c.shen_chunk_embedding,
      d.shen_doc_name
    FROM shen_kb_chunk c
    INNER JOIN shen_kb_document d ON d.shen_doc_id = c.shen_doc_id
    WHERE d.shen_doc_status = 'ready'
    ORDER BY c.shen_doc_id, c.shen_chunk_index
  `;
  const [shen_rows] = await shen_pool.query(shen_sql);
  return shen_rows;
}

/**
 * 统计知识库分块总数
 * @returns {Promise<number>} 分块数量
 */
async function shen_countChunks() {
  const [shen_rows] = await shen_pool.query('SELECT COUNT(*) AS shen_total FROM shen_kb_chunk');
  return shen_rows[0].shen_total;
}

module.exports = {
  shen_insertDocument,
  shen_updateDocumentStats,
  shen_insertChunks,
  shen_findDocuments,
  shen_findDocumentByName,
  shen_deleteDocument,
  shen_findReadyChunks,
  shen_countChunks
};
