/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 *
 * 科技资讯评论情感分类示例数据生成脚本
 * 作用：生成 3 个 Excel 模拟数据文件（每个 20 条科技产品 / 资讯评论），输出到 frontend/samples
 * 用法：node backend/scripts/shen_review_seed.js
 */
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

// 示例文件输出目录（由 express.static 直接对外提供下载）
const shen_sampleDir = path.join(__dirname, '..', '..', 'frontend', 'samples');

// 表头统一定义
const shen_header = ['序号', '用户昵称', '评分', '评论内容', '评论时间'];

// 三组科技主题评论模拟数据（评分与情感倾向一致）
const shen_datasets = [
  {
    shen_fileName: 'shen_sample_phone_reviews.xlsx',
    shen_rows: [
      ['wangzhe', 5, '屏幕显示细腻，拍照夜景表现很好，续航一天没问题。', '2026-09-04'],
      ['xiaonan', 5, '系统流畅，用了半年没有明显卡顿。', '2026-09-07'],
      ['yichen', 5, '手感轻薄，做工扎实，性价比很高。', '2026-09-10'],
      ['zhixuan', 5, '充电速度快，半小时能到八成。', '2026-09-13'],
      ['anjing', 5, '售后网点服务专业，换屏当天就完成。', '2026-09-17'],
      ['bobo', 4, '音质不错，外放看电影有立体感。', '2026-09-20'],
      ['cancan', 3, '手机整体可以，就是有点重，长时间单手操作累。', '2026-09-23'],
      ['dingding', 3, '拍照在强光下会过曝，其他场景正常。', '2026-09-26'],
      ['enxi', 3, '系统广告偏多，需要手动关闭，体验一般。', '2026-09-29'],
      ['fangfang', 3, '价格偏高，同配置有其他选择。', '2026-10-02'],
      ['guoguo', 3, '指纹识别偶尔失灵，重启后恢复。', '2026-10-05'],
      ['haohao', 3, '信号在电梯和地下车库偏弱，日常使用还行。', '2026-10-08'],
      ['jiani', 1, '新机到手就有划痕，客服坚持说是运输正常磨损。', '2026-10-11'],
      ['keke', 1, '更新系统后频繁死机，售后检测三次没解决。', '2026-10-14'],
      ['linlin', 1, '电池鼓包，存在安全隐患，处理进度拖了一个月。', '2026-10-17'],
      ['mingming', 2, '保修期内被判定人为损坏，收费不合理。', '2026-10-20'],
      ['nana', 2, '发热严重，玩游戏十分钟就烫手。', '2026-10-23'],
      ['ouou', 1, '客服电话长期占线，在线客服只会复制话术。', '2026-10-26'],
      ['pingping', 2, '屏幕出现绿线，官方承认批次问题但不给免费换。', '2026-10-29'],
      ['qiangqiang', 2, '预装软件无法卸载，占用大量存储。', '2026-11-01']
    ]
  },
  {
    shen_fileName: 'shen_sample_watch_reviews.xlsx',
    shen_rows: [
      ['ruoxi', 5, '屏幕在强光下依然清晰，运动时抬腕亮屏很灵敏。', '2026-09-05'],
      ['shuaiqi', 5, '心率监测和睡眠数据比较准，续航能撑五天。', '2026-09-08'],
      ['tingting', 5, '表带亲肤，长时间佩戴没有不适感。', '2026-09-11'],
      ['weijie', 5, '与手机配对很快，消息提醒几乎无延迟。', '2026-09-14'],
      ['xinyi', 4, '运动模式丰富，跑步轨迹记录准确。', '2026-09-18'],
      ['yangyang', 5, '客服响应及时，表带尺寸不合适免费换新。', '2026-09-21'],
      ['zihan', 3, '功能够用，但应用生态偏少，可玩性一般。', '2026-09-24'],
      ['aoran', 3, '续航标称七天，实际使用四天左右。', '2026-09-27'],
      ['binyu', 3, '表盘商店收费项目较多，免费样式偏少。', '2026-09-30'],
      ['chenxi', 3, '睡眠监测偶尔把午休算成夜间睡眠。', '2026-10-03'],
      ['dawei', 3, '游泳模式数据记录正常，但触屏在水下不灵敏。', '2026-10-06'],
      ['enran', 3, '外观不错，就是表体略厚，穿衬衫袖口有点卡。', '2026-10-09'],
      ['feiyu', 1, '用了两个月屏幕出现坏点，售后推说是人为损坏。', '2026-10-12'],
      ['guanyu', 1, '更新固件后经常自动重启，恢复出厂也没解决。', '2026-10-15'],
      ['haoran', 1, '心率数据明显偏高，静坐时显示一百二十多。', '2026-10-18'],
      ['jinjin', 2, '防水宣称五十米，洗手进水后直接黑屏。', '2026-10-21'],
      ['kaikai', 2, '充电触点氧化，充一晚上只到百分之六十。', '2026-10-24'],
      ['leilei', 1, '客服电话一直无人接听，在线客服反复发同一段话术。', '2026-10-27'],
      ['mengqi', 2, '表带卡扣松动，运动时手表差点脱落。', '2026-10-30'],
      ['ningbo', 2, '运动轨迹漂移严重，跑五公里记录成六点八公里。', '2026-11-02']
    ]
  },
  {
    shen_fileName: 'shen_sample_ai_news_reviews.xlsx',
    shen_rows: [
      ['qiqi', 5, '新闻推送很及时，重大科技发布会几分钟内就能看到。', '2026-09-06'],
      ['ruilin', 5, 'AI 摘要功能好用，长文几秒就能读懂重点。', '2026-09-09'],
      ['sensen', 5, '界面干净没有多余广告，阅读体验舒服。', '2026-09-12'],
      ['taotao', 5, '图文专题质量高，配图专业。', '2026-09-15'],
      ['uuxi', 4, '收藏与稍后读同步稳定，多设备切换无压力。', '2026-09-19'],
      ['vivi', 5, '夜间模式护眼，排版可以自由调整。', '2026-09-22'],
      ['wenwen', 3, '内容不错，但部分文章需要会员才能看全文。', '2026-09-25'],
      ['xiaoxiao', 3, '搜索功能一般，按关键词找旧文章不太准。', '2026-09-28'],
      ['yiyi', 3, '推送频率偏高，一天十条有点打扰。', '2026-10-01'],
      ['zizi', 3, 'APP 体积偏大，占用存储较多。', '2026-10-04'],
      ['anan', 3, 'AI 问答有时答非所问，需要重新组织提问。', '2026-10-07'],
      ['beibei', 3, '加载速度在弱网下较慢，图片经常加载失败。', '2026-10-10'],
      ['congcong', 1, '会员自动续费没有提前提醒，扣费后才看到通知。', '2026-10-13'],
      ['dandan', 1, '评论区审核混乱，广告和谩骂内容无人处理。', '2026-10-16'],
      ['erkang', 1, '更新后频繁闪退，无法正常浏览文章。', '2026-10-19'],
      ['feifei2', 2, '文章标题党严重，点进去内容与标题无关。', '2026-10-22'],
      ['gengen', 2, '个人阅读记录丢失，客服无法找回。', '2026-10-25'],
      ['hengheng', 1, '隐私协议强制同意，不给用户选择空间。', '2026-10-28'],
      ['jiujiu', 2, 'AI 摘要出现明显事实错误，把厂商名字写错。', '2026-10-31'],
      ['kunkun', 2, '客服只提供机器人回复，人工入口藏得很深。', '2026-11-03']
    ]
  }
];

/**
 * 生成单个 Excel 文件
 * @param {string} shen_fileName 文件名
 * @param {Array<Array>} shen_rows 评论数据（不含序号）
 */
function shen_createFile(shen_fileName, shen_rows) {
  // 组装二维数组：表头 + 数据（序号从 1 开始）
  const shen_aoa = [shen_header].concat(
    shen_rows.map((shen_row, shen_index) => [
      shen_index + 1,
      shen_row[0],
      shen_row[1],
      shen_row[2],
      shen_row[3]
    ])
  );

  const shen_sheet = XLSX.utils.aoa_to_sheet(shen_aoa);
  // 设置列宽，保证打开时阅读舒适
  shen_sheet['!cols'] = [{ wch: 6 }, { wch: 14 }, { wch: 8 }, { wch: 62 }, { wch: 14 }];

  const shen_book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(shen_book, shen_sheet, '评论数据');

  const shen_filePath = path.join(shen_sampleDir, shen_fileName);
  XLSX.writeFile(shen_book, shen_filePath);
  console.log(`[shen_review_seed] 已生成：${shen_filePath}（${shen_rows.length} 条评论）`);
}

/**
 * 脚本入口
 */
function shen_main() {
  fs.mkdirSync(shen_sampleDir, { recursive: true });
  shen_datasets.forEach((shen_dataset) => {
    shen_createFile(shen_dataset.shen_fileName, shen_dataset.shen_rows);
  });
  console.log('[shen_review_seed] 3 个科技主题示例 Excel 文件生成完成');
}

shen_main();
