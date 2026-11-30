/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 *
 * 知识库控制器（Controller 层）
 * 职责：文件上传与解析入库、文档列表、文档删除、基于知识库的问答
 */
const fs = require('fs');
const path = require('path');
const shen_kb_model = require('../models/shen_kb_model');
const { shen_ingestFile, shen_askKnowledge } = require('../services/shen_kb_service');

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
 * 上传知识库文件并解析入库
 * 接口：POST /api/shen_kb/upload（multipart/form-data，字段名 shen_file）
 */
async function shen_uploadFile(req, res) {
  if (!req.file) {
    return res.json({ code: 1, msg: '未接收到上传文件，请选择文件后重试', data: null });
  }

  const shen_originalName = shen_decodeFileName(req.file.originalname);
  const shen_fileType = path.extname(shen_originalName).toLowerCase().replace('.', '');

  try {
    const shen_result = await shen_ingestFile({
      shen_filePath: req.file.path,
      shen_docName: shen_originalName,
      shen_docType: shen_fileType,
      shen_docSize: req.file.size,
      shen_docSource: `backend/uploads/${req.file.filename}`
    });

    console.log('[shen_kb_controller] 上传成功：', {
      shen_doc_name: shen_originalName,
      shen_chunk_count: shen_result.shen_chunkCount
    });

    res.json({
      code: 0,
      msg: `文件《${shen_originalName}》已成功加入知识库，共生成 ${shen_result.shen_chunkCount} 个知识片段`,
      data: {
        shen_doc_id: shen_result.shen_docId,
        shen_doc_name: shen_originalName,
        shen_doc_type: shen_fileType,
        shen_chunk_count: shen_result.shen_chunkCount
      }
    });
  } catch (shen_error) {
    // 解析失败时清理已落盘的文件，避免产生无效残留
    fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[shen_kb_controller] 文件解析失败：', shen_error.message);
    res.json({
      code: 1,
      msg: `文件解析失败：${shen_error.message}`,
      data: null
    });
  }
}

/**
 * 查询知识库文档列表
 * 接口：GET /api/shen_kb/documents
 */
async function shen_getDocuments(req, res) {
  try {
    const shen_list = await shen_kb_model.shen_findDocuments();
    const shen_chunkTotal = await shen_kb_model.shen_countChunks();

    res.json({
      code: 0,
      msg: '知识库文档列表获取成功',
      data: {
        shen_total: shen_list.length,
        shen_ready_total: shen_list.filter((shen_item) => shen_item.shen_doc_status === 'ready').length,
        shen_chunk_total: shen_chunkTotal,
        shen_list
      }
    });
  } catch (shen_error) {
    console.error('[shen_kb_controller] 文档列表查询失败：', shen_error.message);
    res.json({
      code: 1,
      msg: `知识库文档列表获取失败：${shen_error.message}`,
      data: null
    });
  }
}

/**
 * 删除知识库文档（分块级联删除）
 * 接口：DELETE /api/shen_kb/documents/:id
 */
async function shen_removeDocument(req, res) {
  const shen_docId = Number(req.params.id);

  if (!shen_docId) {
    return res.json({ code: 1, msg: '文档 ID 不合法', data: null });
  }

  try {
    const shen_list = await shen_kb_model.shen_findDocuments();
    const shen_target = shen_list.find((shen_item) => shen_item.shen_doc_id === shen_docId);

    if (!shen_target) {
      return res.json({ code: 1, msg: '文档不存在或已被删除', data: null });
    }

    const shen_affected = await shen_kb_model.shen_deleteDocument(shen_docId);

    // 仅清理上传目录中的文件，内置知识库文件保留在 knowledge 目录
    if (shen_target.shen_doc_source && shen_target.shen_doc_source.includes('uploads/')) {
      const shen_filePath = path.join(__dirname, '..', 'uploads', path.basename(shen_target.shen_doc_source));
      fs.promises.unlink(shen_filePath).catch(() => {});
    }

    console.log('[shen_kb_controller] 已删除文档：', shen_target.shen_doc_name);

    res.json({
      code: 0,
      msg: `文档《${shen_target.shen_doc_name}》已删除`,
      data: {
        shen_doc_id: shen_docId,
        shen_affected: shen_affected
      }
    });
  } catch (shen_error) {
    console.error('[shen_kb_controller] 文档删除失败：', shen_error.message);
    res.json({
      code: 1,
      msg: `文档删除失败：${shen_error.message}`,
      data: null
    });
  }
}

/**
 * 基于知识库的问答
 * 接口：POST /api/shen_kb/ask
 */
async function shen_ask(req, res) {
  const shen_question = (req.body && typeof req.body.shen_question === 'string')
    ? req.body.shen_question.trim()
    : '';

  if (!shen_question) {
    return res.json({ code: 1, msg: '问题内容不能为空', data: null });
  }

  try {
    const shen_result = await shen_askKnowledge(shen_question);

    res.json({
      code: 0,
      msg: '知识库问答成功',
      data: {
        shen_question,
        shen_answer: shen_result.shen_answer,
        shen_references: shen_result.shen_references,
        shen_model: shen_result.shen_model,
        shen_usage: shen_result.shen_usage
      }
    });
  } catch (shen_error) {
    console.error('[shen_kb_controller] 知识库问答失败：', shen_error.message);
    res.json({
      code: 1,
      msg: shen_error.message || '知识库问答失败，请稍后重试',
      data: null
    });
  }
}

module.exports = {
  shen_uploadFile,
  shen_getDocuments,
  shen_removeDocument,
  shen_ask
};
