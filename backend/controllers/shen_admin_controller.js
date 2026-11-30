/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台管理控制器
 * 职责：参数校验、调用数据模型、统一 JSON 响应；用户实体的密码加密在此处理
 */
const {
  shen_getEntity,
  shen_findPage,
  shen_findById,
  shen_create,
  shen_update,
  shen_remove,
  shen_getStats
} = require('../models/shen_admin_model');
const { shen_findUserByUsername } = require('../models/shen_user_model');
const { shen_hashPassword } = require('../services/shen_auth_service');

/**
 * 校验实体名称
 * @returns {Object|null} 实体配置
 */
function shen_checkEntity(shen_req, shen_res) {
  const shen_config = shen_getEntity(shen_req.params.shen_entity);
  if (!shen_config) {
    shen_res.json({ code: 404, msg: '不存在的管理实体', data: null });
    return null;
  }
  return shen_config;
}

/**
 * 仪表盘统计
 * 接口：GET /api/shen_admin/stats
 */
async function shen_dashboard(shen_req, shen_res) {
  try {
    const shen_data = await shen_getStats();
    shen_res.json({ code: 0, msg: '统计数据获取成功', data: shen_data });
  } catch (shen_error) {
    console.error('[shen_admin_controller] 统计失败：', shen_error.message);
    shen_res.json({ code: 1, msg: '统计数据获取失败：' + shen_error.message, data: null });
  }
}

/**
 * 列表查询（支持关键字搜索与分页）
 * 接口：GET /api/shen_admin/:entity?keyword=&page=&pageSize=
 */
async function shen_list(shen_req, shen_res) {
  const shen_config = shen_checkEntity(shen_req, shen_res);
  if (!shen_config) {
    return;
  }
  try {
    const shen_result = await shen_findPage(shen_req.params.shen_entity, shen_req.query);
    // 用户列表不返回密码哈希
    if (shen_req.params.shen_entity === 'users') {
      shen_result.list = shen_result.list.map((shen_item) => {
        const shen_copy = Object.assign({}, shen_item);
        delete shen_copy.shen_password;
        return shen_copy;
      });
    }
    console.log('[shen_admin_controller] 列表查询：', shen_req.params.shen_entity, JSON.stringify({
      shen_keyword: shen_req.query.keyword || '',
      shen_page: shen_result.page,
      shen_total: shen_result.total
    }));
    shen_res.json({
      code: 0,
      msg: '列表获取成功',
      data: {
        shen_list: shen_result.list,
        shen_total: shen_result.total,
        shen_page: shen_result.page,
        shen_page_size: shen_result.pageSize,
        shen_pages: shen_result.pages
      }
    });
  } catch (shen_error) {
    console.error('[shen_admin_controller] 列表失败：', shen_error.message);
    shen_res.json({ code: 1, msg: '列表获取失败：' + shen_error.message, data: null });
  }
}

/**
 * 详情查询
 * 接口：GET /api/shen_admin/:entity/:id
 */
async function shen_detail(shen_req, shen_res) {
  const shen_config = shen_checkEntity(shen_req, shen_res);
  if (!shen_config) {
    return;
  }
  try {
    const shen_item = await shen_findById(shen_req.params.shen_entity, shen_req.params.shen_id);
    if (!shen_item) {
      shen_res.json({ code: 404, msg: '记录不存在或已被删除', data: null });
      return;
    }
    delete shen_item.shen_password;
    shen_res.json({ code: 0, msg: '详情获取成功', data: { shen_item } });
  } catch (shen_error) {
    console.error('[shen_admin_controller] 详情失败：', shen_error.message);
    shen_res.json({ code: 1, msg: '详情获取失败：' + shen_error.message, data: null });
  }
}

/**
 * 新增
 * 接口：POST /api/shen_admin/:entity
 */
async function shen_add(shen_req, shen_res) {
  const shen_config = shen_checkEntity(shen_req, shen_res);
  if (!shen_config) {
    return;
  }
  const shen_entity = shen_req.params.shen_entity;
  const shen_body = shen_req.body || {};

  try {
    if (shen_entity === 'news') {
      if (!String(shen_body.shen_news_title || '').trim() || !String(shen_body.shen_news_category || '').trim()) {
        shen_res.json({ code: 2, msg: '标题与分类为必填项', data: null });
        return;
      }
      shen_body.shen_news_views = parseInt(shen_body.shen_news_views, 10) || 0;
    } else if (shen_entity === 'gallery') {
      if (!String(shen_body.shen_gallery_title || '').trim() || !String(shen_body.shen_gallery_image || '').trim()) {
        shen_res.json({ code: 2, msg: '标题与图片地址为必填项', data: null });
        return;
      }
      shen_body.shen_gallery_likes = parseInt(shen_body.shen_gallery_likes, 10) || 0;
    } else if (shen_entity === 'users') {
      const shen_username = String(shen_body.shen_username || '').trim();
      const shen_password = String(shen_body.shen_password || '');
      if (!/^[A-Za-z0-9_]{4,20}$/.test(shen_username)) {
        shen_res.json({ code: 2, msg: '用户名需为 4—20 位字母、数字或下划线', data: null });
        return;
      }
      if (shen_password.length < 6 || shen_password.length > 20) {
        shen_res.json({ code: 2, msg: '密码长度需为 6—20 位', data: null });
        return;
      }
      if (await shen_findUserByUsername(shen_username)) {
        shen_res.json({ code: 2, msg: '该用户名已存在', data: null });
        return;
      }
      shen_body.shen_username = shen_username;
      shen_body.shen_password = shen_hashPassword(shen_password);
      shen_body.shen_nickname = String(shen_body.shen_nickname || '').trim() || shen_username;
    }

    const shen_newId = await shen_create(shen_entity, shen_body);
    console.log('[shen_admin_controller] 新增成功：', shen_entity, shen_newId);
    shen_res.json({ code: 0, msg: '新增成功', data: { shen_id: shen_newId } });
  } catch (shen_error) {
    console.error('[shen_admin_controller] 新增失败：', shen_error.message);
    shen_res.json({ code: 1, msg: '新增失败：' + shen_error.message, data: null });
  }
}

/**
 * 修改
 * 接口：PUT /api/shen_admin/:entity/:id
 */
async function shen_edit(shen_req, shen_res) {
  const shen_config = shen_checkEntity(shen_req, shen_res);
  if (!shen_config) {
    return;
  }
  const shen_entity = shen_req.params.shen_entity;
  const shen_body = shen_req.body || {};

  try {
    if (shen_entity === 'users') {
      if (!String(shen_body.shen_nickname || '').trim()) {
        shen_res.json({ code: 2, msg: '昵称为必填项', data: null });
        return;
      }
      if (shen_body.shen_password) {
        const shen_password = String(shen_body.shen_password);
        if (shen_password.length < 6 || shen_password.length > 20) {
          shen_res.json({ code: 2, msg: '密码长度需为 6—20 位', data: null });
          return;
        }
        shen_body.shen_password = shen_hashPassword(shen_password);
      } else {
        delete shen_body.shen_password;
      }
      delete shen_body.shen_username;
    }
    if (shen_body.shen_news_views !== undefined) {
      shen_body.shen_news_views = parseInt(shen_body.shen_news_views, 10) || 0;
    }
    if (shen_body.shen_gallery_likes !== undefined) {
      shen_body.shen_gallery_likes = parseInt(shen_body.shen_gallery_likes, 10) || 0;
    }

    const shen_rows = await shen_update(shen_entity, shen_req.params.shen_id, shen_body);
    console.log('[shen_admin_controller] 修改完成：', shen_entity, shen_req.params.shen_id, shen_rows);
    shen_res.json({ code: 0, msg: '修改成功', data: { shen_affected: shen_rows } });
  } catch (shen_error) {
    console.error('[shen_admin_controller] 修改失败：', shen_error.message);
    shen_res.json({ code: 1, msg: '修改失败：' + shen_error.message, data: null });
  }
}

/**
 * 删除
 * 接口：DELETE /api/shen_admin/:entity/:id
 */
async function shen_delete(shen_req, shen_res) {
  const shen_config = shen_checkEntity(shen_req, shen_res);
  if (!shen_config) {
    return;
  }
  try {
    const shen_rows = await shen_remove(shen_req.params.shen_entity, shen_req.params.shen_id);
    console.log('[shen_admin_controller] 删除完成：', shen_req.params.shen_entity, shen_req.params.shen_id, shen_rows);
    shen_res.json({ code: 0, msg: shen_rows > 0 ? '删除成功' : '记录不存在', data: { shen_affected: shen_rows } });
  } catch (shen_error) {
    console.error('[shen_admin_controller] 删除失败：', shen_error.message);
    shen_res.json({ code: 1, msg: '删除失败：' + shen_error.message, data: null });
  }
}

module.exports = {
  shen_dashboard,
  shen_list,
  shen_detail,
  shen_add,
  shen_edit,
  shen_delete
};
