# 周正昌 Jason Zhou

**AI 应用开发 · 开发者工具 · 嵌入式交互**

[github.com/Jasonbroker](https://github.com/Jasonbroker) · [jasonbroker.github.io/tokenhubnow](https://jasonbroker.github.io/tokenhubnow/?lang=zh) · [TokenParty](https://github.com/tokenpartyhub)

我在做跨模型、跨设备的 AI 开发工具。用网关追查每一次模型调用的费用，用手持设备把现场照片和语音交给 AI，再让人从平板或桌面终端接住需要判断的问题。

## 代表项目

### [TokenParty 模型网关](https://github.com/tokenpartyhub/TokenParty) · TypeScript / Hono / React / SQLite

- 将自托管网关打包为 npm 命令行工具，配套 Web 管理台，集中管理多家模型服务、月预算和请求记录。
- 按协议、优先级和价格选路，区分同样返回 HTTP 429 的上游限流和本地预算拦截，保留重试轨迹。[请求时序](https://jasonbroker.github.io/tokenhubnow/?lang=zh#gateway-trace-budget) · [路由测试](https://github.com/tokenpartyhub/TokenParty/tree/main/packages/proxy/test)

### [双机平板工作台](https://jasonbroker.github.io/tokenhubnow/?lang=zh#workbench) · Android / React Native

- 基于 T3 Code 开发非官方工作台，在 vivo Pad 上验证两台 Mac 同时在线、前台常亮和示例任务朗读。
- 将每轮回答绑定到主机与会话，在 26 个模拟交互场景中检查迟到转写、断线和跨主机会话 ID 冲突。[语音时序](https://jasonbroker.github.io/tokenhubnow/?lang=zh#workbench-trace-switch) · [实机截图](https://github.com/Jasonbroker/tokenhubnow/blob/main/docs/workbench.md)

### [Toki 托奇](https://tokenpartyhub.github.io/toki-site/?lang=zh) · ESP32-S3 / Python / Vosk / MCP

- 将现场照片和口述关联，在 Mac 本地完成中文转写。原型机验证了图像回传、16 kHz 录音与语音朗读。
- 用 USB 把真实 T3 待答数同步到手持设备。提问后计数从 0 变为 1，电脑端回复后清零。[硬件、语音与实测](https://tokenpartyhub.github.io/toki-site/engineering.html?lang=zh)

### [T3 Pebble 桌面终端](https://github.com/tokenpartyhub/t3-pebble) · Python / Linux / CAD

- 开发只读监视器，筛出等待人回答的任务。42 字节的 UDP 提醒包只传计数、提醒序号和临时编号，不传问题正文或答案。[提醒协议](https://jasonbroker.github.io/tokenhubnow/?lang=zh#pebble-trace-alert)
- 用模拟测试检查可选答题面板对过期问题的处理，为触屏原型设计并公开参数化外壳模型。[外壳源码](https://github.com/tokenpartyhub/t3-pebble/blob/main/case/pebble.py)

### [PD300W 超级充电器](https://github.com/Jasonbroker/solis-300w) · Solis / LVGL / RGB565

- 围绕狼兵电子 PD300W 模块开发 480 × 320 触控仪表盘，分别呈现三路 USB 功率和电池净功率。
- 完成非官方固件的离线回归测试，发布 v0.3.0，支持分端口充放电记录与停充排查。[仪表盘演示](https://jasonbroker.github.io/tokenhubnow/?lang=zh#solis)

## 技术与验证

TypeScript、JavaScript、React、React Native、Hono、SQLite、Python、ESP32-S3、MCP、LVGL、参数化 CAD、Playwright、跨浏览器与硬件原型测试。
