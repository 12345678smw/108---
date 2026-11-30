/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台管理路由
 * 挂载前缀：/api/shen_admin，全部接口经过鉴权中间件
 */
const express = require('express');
const shen_admin_auth = require('../middleware/shen_admin_auth');
const {
  shen_dashboard,
  shen_list,
  shen_detail,
  shen_add,
  shen_edit,
  shen_delete
} = require('../controllers/shen_admin_controller');

const shen_admin_router = express.Router();

// 所有管理接口均需登录
shen_admin_router.use(shen_admin_auth);

// 仪表盘统计
shen_admin_router.get('/stats', shen_dashboard);

// 列表（搜索 + 分页）
shen_admin_router.get('/:shen_entity', shen_list);

// 详情
shen_admin_router.get('/:shen_entity/:shen_id', shen_detail);

// 新增 / 修改 / 删除
shen_admin_router.post('/:shen_entity', shen_add);
shen_admin_router.put('/:shen_entity/:shen_id', shen_edit);
shen_admin_router.delete('/:shen_entity/:shen_id', shen_delete);

module.exports = shen_admin_router;
