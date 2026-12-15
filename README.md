# 每日一句 · 向阳生长

一个陪伴初中生的每日正能量语录日历。每天清晨自动更新一条语录，鼓励孩子好好学习、学会管理时间、远离手机沉迷。托管在 GitHub Pages。

## 在线访问

<https://kindle0088-sys.github.io/daily-quotes-calendar/>

## 设计原则

- **有出处、不瞎编**：语录来自经典古籍、名人名言与权威媒体评论（《人民日报》《论语》《周易》等），每条标注真实出处；原创鼓励语标注"巴迪寄语"。
- **不说教**：三种语气轮换——温暖鼓励 / 简洁有力 / 轻松幽默，让道理走进孩子心里。
- **主题轮换**：勤学、惜时、自律、坚韧、善良，五大主题每日轮换，避免单调重复。

## 文件结构

```
index.html          页面结构
css/style.css       样式（温暖明亮配色，响应式）
js/app.js           日历渲染与语录展示逻辑
data/quotes.json    语录库（75 条，唯一数据源）
data/daily.json     每日语录记录（按日期索引）
data/quotes.js      由构建脚本生成的前端数据
data/daily.js       由构建脚本生成的前端数据
scripts/build.js    从 JSON 生成前端 JS 数据
scripts/daily-update.js  每日自动选取语录并写入
```

## 工作原理

1. `data/quotes.json` 是语录库（五大主题 × 三种语气）。
2. 每天早上 3 点，`scripts/daily-update.js` 按"主题每日轮换 × 语气周期轮换"选一条未近期使用的语录，写入 `data/daily.json`，并重新生成前端数据文件。
3. 改动自动提交推送到 GitHub，GitHub Pages 随之更新。
4. 网页优先展示 `daily.json` 中当天的语录；若某天未生成，则按日期从语录库确定性地选取一条兜底，保证每天都有内容。

## 日常维护

- 想增删语录：编辑 `data/quotes.json`，然后运行 `node scripts/build.js`。
- 手动生成今日语录：`node scripts/daily-update.js`。
- 本地预览：直接双击 `index.html` 即可打开（数据已打包为 JS，无需服务器）。
