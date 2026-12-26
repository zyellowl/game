# 啾啾游戏厅

[打开游戏厅](https://jojoo.cc/game/) · [旧版游戏](https://jojoo.cc/game/classic/)

爸爸和啾啾一起设计的网页游戏。首页可以按竞速、冒险、探索和实验室筛选，点击卡片里的爱心可以收藏。最近玩过、收藏和成绩保存在本机浏览器。页面底部的「玩法与开发记录」保留初版日期和已知的原作模型。

| 游戏 | 操作 |
| --- | --- |
| [海崖狂飙](coast-run/) | 飞越峡谷、追缉逃车、躲开巨锤、冲撞对手。可单独选关或参加[四关连赛](coast-run/#tour)，也可在海崖公路超车、自由驾驶或[比较三辆车的维修费](coast-run/#compare)。支持触屏、方向键和 WASD，按空格使用技能。需要 WebGL 2。 |
| [巴士飞踹赛](bus/) · [Android TV 安装包](bus/bus.apk) | 3.1 版共 3 组 15 辆车，每场 9 辆。上键换组，左右选车，下键选圈数，确定发车。赛中左右变道，确定加速或飞踹，上键切换镜头，下键暂停。三维赛道需要 WebGL 2，电视版支持离线运行。 |
| [啾啾大奖赛](cars/) | 选车和赛道，按住空格加速，左右变道，C 切换镜头。也有[轻量版](cars/lite.html) |
| [星球比大小 · 宇宙漫游](planets/) | 拖动星空或点「开始漫游」，点天体听中文讲解，也能自由比较和猜大小 |
| [单车跳崖 3D](solo-cliff/) | 点选或按左右键换车，空格发车或重玩，长按蓄力。空中左右键翻滚，落地可慢放回看 |
| [汽车跳崖大赛](cliff-jump/) | 蓄力后松开，冲出跳台，可切换实景与绘本 |
| [山谷拖吊队](tow-truck/) | 放钩、起吊、行驶，选择修理厂或断崖 |
| [海盗湾历险记](pirate-story/) | 按步骤寻宝、跳到指定章节或自动播放 |
| [海盗湾玩具车队](pirate-toy-cars/) | 点选玩具车或用数字键切换，空格发车 |
| [啾啾奇想乐园](playground.html) | 切换拖车、车队、压扁、挖宝和魔法树五种玩法 |
| [纸车车大冒险](paper-car/) | 换车道，接住五只小鸭 |
| [小鼹鼠的汽车城](mole-city/) | 横屏看整幅跨页，点小鼹鼠或按空格推木塞。另有[上一版街景](mole-city/street.html)和[自由玩](mole-city/city.html) |
| [火龙果奇妙压缩机](dragonfruit-compressor.html) | 在六种场景里选择物件，按住启动 |
| [液压压车厂](hydraulic-crusher.html) | 按住压车，松手暂停，试完七种车辆 |
| [废车撞击实验室](crash-lab.html) | 调整油门和刹车，按目标时速闯 17 关 |
| [啾啾的宇宙大爆炸](big-bang.html) | 切换时代，点目标积攒能量 |
| [飞吧，小赛车！](flying-racer/) | 点按起跳或向上甩车 |
| [河岸动物探险](river-animals/) | 按住一起走，松开观察动物 |

## 运行和更新

仓库为静态站点，直接从根目录启动本地服务器即可。游戏页面自带绘制逻辑和所需素材，语音合成受设备语言包影响。3D 版需要 WebGL 2，无法启用图形加速时可以进入轻量版。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

编辑游戏信息时，更新 games.json 和 art 目录中的缩略图，然后执行以下命令。首页生成器将游戏卡片写进 HTML，首屏无须再请求目录数据。

```sh
node scripts/build-arcade.mjs
node scripts/check-arcade.mjs
```

## 素材与版本

《海崖狂飙》采用原创三维车辆、程序化海岸公路和游戏实机封面。天空来自 [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)，地表来自 [Asphalt 02](https://polyhaven.com/a/asphalt_02)、[Aerial Asphalt 01](https://polyhaven.com/a/aerial_asphalt_01)、[Gravelly Sand](https://polyhaven.com/a/gravelly_sand) 和 [Cliff Side](https://polyhaven.com/a/cliff_side)，按 [CC0](https://polyhaven.com/license) 使用。声音由 Sound 生成。three.js 和 Barlow 许可见游戏内的玩法说明。维修费为游戏计分。

《星球比大小》的封面和游戏中使用了 [Solar System Scope / INOVE](https://www.solarsystemscope.com/textures/) 的球面贴图，经投影、调色、光照和合成处理，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可使用。天体数据来源和更多说明见游戏中的「同比例显示」。

新版使用原创车队和游戏实机画面缩略图。三张精选插画为图像工具生成的封面美术。赛车中 Car Concept（Eric Chadwick，Darmstadt Graphics Group GmbH，CC BY 4.0）经过减面、比例调整、部件重组及重新涂装，天空采用 Greg Zaal 的 Kloppenheim 06（Poly Haven，CC0）。完整来源和 three.js、fflate 许可见比赛玩法的「素材署名」。

旧版入口 classic/ 保留改版前的 12 款游戏，共用原有 assets 和 thumbs 目录。拖吊、跳崖、赛车和撞击实验室第一次进入旧版时，会复制当前浏览器中已有的相应进度，此后独立保存。可在有完整 Git 历史的仓库执行 `node scripts/build-classic.mjs`，从 01558ed 重新生成旧版目录。历史版本中涉及的电影角色及原图权利归原作者所有。请勿把历史素材作为新版资源打包分发。
