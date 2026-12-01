# 二十四节气立体书

一本纸艺立体书网页：同一个江南小村，四个节气（立春、夏至、秋分、冬至）。每一页的纸片沿折痕弹起，翻页时整页折平，伴有纸张声。打开时自动跳到离今天最近的节气。

用 [papercraft 技能](../.agents/skills/papercraft) 的 three.js 模板搭建：`harness.js` 和 `lib/` 是技能自带的工具包，`scene.js`（四季场景）、`terms.js`（节气文字和日期）、`index.html`（标题卡、翻页）是本项目写的。

## 本地运行

需要用 HTTP 服务打开（ES 模块不能直接双击 html），three.js 从 jsDelivr CDN 加载：

```bash
cd solar-terms
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000/
```

- `?term=lichun|xiazhi|qiufen|dongzhi` 直接打开某一页
- 底部标签或键盘 ← → 翻页；拖动可以稍微转动视角
- 第一次打开要点一下封面，浏览器才允许播放纸张声
