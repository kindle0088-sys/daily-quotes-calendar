# 每日一句 · 向阳生长

一个陪伴初中生的每日正能量语录日历。每天清晨自动更新一条语录，鼓励孩子好好学习、学会管理时间、远离手机沉迷。托管在 GitHub Pages。

## 在线访问

<https://kindle0088-sys.github.io/daily-quotes-calendar/>

## 设计原则

- **有出处、不瞎编**：语录来自经典古籍、名人名言、权威媒体评论与网络热门励志语（《人民日报》《论语》《周易》等），每条标注真实出处。
- **页面清爽**：只显示主题标签、语录正文与出处，不显示语气类型，无多余落款。
- **一年不重复**：语录库 400+ 条，按日期索引顺序取用，任意连续 366 天内绝不重复。
- **主题覆盖**：勤学、惜时、自律、坚韧、善良五大主题。

## 文件结构

```
index.html          页面结构
css/style.css       样式（温暖明亮配色，响应式）
js/app.js           日历渲染与语录展示逻辑
data/quotes.json    语录库（400+ 条，唯一数据源）
data/daily.json     每日语录记录（按日期索引）
data/quotes.js      由构建脚本生成的前端数据
data/daily.js       由构建脚本生成的前端数据
data/parts/*.txt    语录种子素材（每行：主题|语气|文本|出处）
scripts/gen-quotes.js    从种子素材生成 quotes.json（去重）
scripts/build.js         从 JSON 生成前端 JS 数据
scripts/daily-update.js  每日按索引生成语录并写入
```

## 一年不重复原理

`index = (当天 - 基准日 2026-12-15) mod 400`。库容量 400+ 大于闰年天数 366，因此任意连续一年内索引不会重复。该算法确定性、无状态：即便某天自动化漏跑，网页端用同样公式兜底，同一天看到的仍是同一条，且不会与他人重复。

## 日常维护

- 想增删语录：编辑 `data/parts/*.txt` 后运行 `node scripts/gen-quotes.js && node scripts/build.js`（生成时自动按文本去重，需保证 400 条以上）。
- 手动生成今日语录：`node scripts/daily-update.js`。
- 本地预览：直接双击 `index.html` 即可打开（数据已打包为 JS，无需服务器）。
