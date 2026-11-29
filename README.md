# 啾啾的游戏 · JoJo's Games

啾啾做的网页小游戏，纯 HTML/Canvas，不需要构建，打开就能玩。

在线玩：<https://jojoo.cc/game/>

| 游戏 | 文件 |
| --- | --- |
| 啾啾的宇宙大爆炸 | [`big-bang.html`](big-bang.html) |
| 火龙果奇妙压缩机 | [`dragonfruit-compressor.html`](dragonfruit-compressor.html) |
| 废车撞击实验室 | [`crash-lab.html`](crash-lab.html) |
| 液压压车厂 | [`hydraulic-crusher.html`](hydraulic-crusher.html) |
| 啾啾奇想乐园 | [`playground.html`](playground.html) |
| 纸车车大冒险 | [`paper-car/index.html`](paper-car/index.html) |
| 小鼹鼠的汽车城 | [`mole-city/index.html`](mole-city/index.html) |
| 赛车总动员 | [`cars/index.html`](cars/index.html) |
| 汽车跳崖大赛 | [`cliff-jump/index.html`](cliff-jump/index.html) |
| 山谷拖吊队 | [`tow-truck/index.html`](tow-truck/index.html) |
| 海盗湾历险记 | [`pirate-story/index.html`](pirate-story/index.html) |
| 海盗湾玩具车队 | [`pirate-toy-cars/index.html`](pirate-toy-cars/index.html) |

## 目录

- `index.html`：游戏列表页（样式沿用 jojoo.cc 主站的 `/styles.css`），卡片内容从 `games.json` 读取。
- `games.json`：每个游戏的标题、简介、缩略图、开发日期、最近更新日期和所用模型。加游戏或改信息只改这个文件；查不到的模型写“待补充”。
- `assets/`：游戏用到的图片、脚本、旁白音频（`narration/`）和汽车宝藏图片（`cars-treasures/`）。各游戏用相对路径 `assets/...` 引用，不要单独移动。
- `thumbs/`：列表页缩略图，由 `assets/` 里的图片缩小而来；纸车车用的是游戏截图。
- `paper-car/`：纸车车大冒险是单文件游戏，`src/` 是生成它的源码（`build.py` 依赖另一个动画项目，在本仓库里不能直接重新构建）。
- `mole-city/`、`cars/`、`cliff-jump/`、`tow-truck/`、`pirate-story/`、`pirate-toy-cars/`：小鼹鼠的汽车城、赛车总动员、汽车跳崖大赛、山谷拖吊队、海盗湾历险记、海盗湾玩具车队，都是自带全部素材的单文件构建产物，缩略图是游戏截图。
- `scripts/`：生成旁白语音的脚本（edge-tts）。

## 本地运行

```sh
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

列表页引用的是主站的 `/styles.css`，本地打开时样式会简化；游戏本身不受影响。

## 版权

“啾啾奇想乐园”“小鼹鼠的汽车城”“赛车总动员”里的汽车角色来自《赛车总动员》© Disney/Pixar，仅作家庭非商业用途。奇想乐园的角色图片来源见 `assets/cars-treasures/sources.json`；赛车总动员的 3D 车模（Car Concept，CC BY 4.0）、天空贴图（Poly Haven，CC0）和 three.js（MIT）的署名见游戏内致谢。
