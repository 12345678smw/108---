/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 图文列表控制器（Controller 层）
 * 职责：调用 Model 层查询图文数据，并按统一 JSON 格式返回
 */
const { shen_findGalleryList } = require('../models/shen_gallery_model');

/**
 * 获取图文列表
 * 接口：GET /api/shen_gallery/list
 */
async function shen_getGalleryList(req, res) {
  try {
    const shen_list = await shen_findGalleryList();
    res.json({
      code: 0,
      msg: '图文列表获取成功',
      data: {
        shen_total: shen_list.length,
        shen_list
      }
    });
  } catch (shen_error) {
    console.error('[shen_gallery_controller] 图文查询失败：', shen_error.message);
    res.json({
      code: 1,
      msg: `图文列表获取失败：${shen_error.message}`,
      data: {
        shen_total: 0,
        shen_list: []
      }
    });
  }
}

module.exports = {
  shen_getGalleryList
};
