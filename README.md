# 晚风过桥｜AI 实现的日系治愈风 3D 漫游游戏

一个离线运行的日系河岸第一人称散步 Demo。画面为实时 3D 渲染。没有任务箭头或计时要求，站在桥边等下一班电车即可。

## 游戏截图

[![岚川二丁目，晚霞下的便利店与河岸街道](docs/screenshots/arrival.jpg)](docs/screenshots/arrival.jpg)

<p align="center">
  <a href="docs/screenshots/bridge.jpg"><img src="docs/screenshots/bridge.jpg" width="49%" alt="亮着车灯的电车驶过岚川铁路桥" /></a>
  <a href="docs/screenshots/water.jpg"><img src="docs/screenshots/water.jpg" width="49%" alt="河面倒映着晚霞和对岸的灯光" /></a>
  <br />
  <a href="docs/screenshots/coffee.jpg"><img src="docs/screenshots/coffee.jpg" width="49%" alt="街边亮着暖灯的咖啡馆" /></a>
  <a href="docs/screenshots/books.jpg"><img src="docs/screenshots/books.jpg" width="49%" alt="路口的书店与自动售货机" /></a>
</p>

## 打开

在 Windows 上双击 index.html，或把它拖到 Chrome / Edge 窗口。只带走这个文件也能运行；无需安装、联网、登录或本地服务器。需要浏览器支持 WebGL。首次按键或点击场景后才会有声音。若帧率不稳，按 Esc 切换至「流畅」。

## 操作

- WASD 或方向键行走。按住 Shift 快走，直接移动鼠标即可环视，不需要按住按键。单击画面可锁定鼠标，连续转身不受屏幕边缘限制；按 Esc 释放鼠标并暂停。若内嵌窗口不支持锁定，仍可直接移动鼠标环视。触屏可使用左下角摇杆和右侧滑动。
- P 或右上角相机：下载当前画面的 PNG，不带界面。H：隐藏或恢复操作界面。
- Esc：暂停或继续。在暂停页面可回到起点、改变画质、查看按键。
- M：切换环境音。F：全屏或退出全屏。首次操作前浏览器可能限制声音。
- 从便利店顺着路走，经过咖啡馆和斑马线，在书店右边看河面。电车约每 27 秒经过一次。桥下可折返。本版仅供室外漫游；店内是可透过玻璃观察的陈列景，不能进店。

## 文件和构建

- index.html：已构建的独立游戏，包含天空纹理、全部代码与 Three.js 的 MIT 许可。
- src/main.js：相机、碰撞、键鼠触控、暂停与截屏；src/core.js：材质、静态合批、天空与河面着色器。
- src/shops.js、street.js、town.js、world.js：店铺、街道设施、建筑、植被、列车及路面。src/sound.js：浏览器实时合成音效。
- assets/evening.jpg：自制天空全景贴图。tools/paint-sky.py 为可选的再生成脚本，需 Python、NumPy 与 Pillow。正常开发不必再次运行它。
- 从源码重新构建：在项目目录用 Node.js 18+ 依次执行 npm ci 和 npm run build。仅首次安装构建依赖可能需要联网，玩家不用执行这两步。

## 成本与素材

外部新增支出 0 元（预算上限 10 元），未购买素材、API 或托管服务，不含已有订阅、模型使用和开发工时。按用户提供的参考视频提取构图和配色，游戏内没有嵌入参考视频、截图或原音；图像、几何与音效均在本项目中生成。Three.js 0.160.1 许可见 THREE-LICENSE.txt，esbuild 只用于打包。
