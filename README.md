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

## 目录

- `index.html`：游戏列表页（样式沿用 jojoo.cc 主站的 `/styles.css`）。
- `assets/`：游戏用到的图片、脚本、旁白音频（`narration/`）和汽车宝藏图片（`cars-treasures/`）。各游戏用相对路径 `assets/...` 引用，不要单独移动。
- `thumbs/`：列表页缩略图，由 `assets/` 里的图片缩小而来；纸车车用的是游戏截图。
- `paper-car/`：纸车车大冒险是单文件游戏，`src/` 是生成它的源码（`build.py` 依赖另一个动画项目，在本仓库里不能直接重新构建）。
- `scripts/`：生成旁白语音的脚本（edge-tts）。

## 本地运行

```sh
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

列表页引用的是主站的 `/styles.css`，本地打开时样式会简化；游戏本身不受影响。

## 版权

“啾啾奇想乐园”里的汽车角色图片 © Disney/Pixar，来源见 `assets/cars-treasures/sources.json`，仅作家庭非商业用途。
