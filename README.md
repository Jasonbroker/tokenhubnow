[![TokenParty · 我们超AI玩，你想活出怎样的人生？ · 周正昌 Jason Zhou](assets/share.png)](https://jasonbroker.github.io/tokenhubnow/)

# TokenParty · 我们超AI玩，你想活出怎样的人生？

**[中文作品集](https://jasonbroker.github.io/tokenhubnow/?lang=zh)　/　[Interactive portfolio](https://jasonbroker.github.io/tokenhubnow/?lang=en)　/　[项目简历](https://jasonbroker.github.io/tokenhubnow/resume/?lang=zh)　/　[Résumé](https://jasonbroker.github.io/tokenhubnow/resume/?lang=en)**

我是 [周正昌 Jason Zhou](https://github.com/Jasonbroker)。在 [TokenParty](https://github.com/tokenpartyhub)，我们关心 AI 开始干活以后，人怎么跟它配合。问题藏在另一台电脑里怎么办？现场说的「这个位置」到底指哪儿？模型调用失败了，换个供应商管用吗？

TokenParty 的三件 AI 硬件各管一件事。Toki 把现场带给 AI，T3 Pebble 提醒人回来拍板，[PD300W 超级充电器](https://tokenpartyhub.github.io/solis-300w/?lang=zh)把桌面上每个接口的功率变化记录下来。我还把闲置平板做成了两台 Mac 共用的工作台。每件作品都有一个可以动手试的场景、一张组件图和两条能逐步查看的消息时序。

Try the [film festival demo](https://jasonbroker.github.io/tokenhubnow/?lang=en#toki) or [follow two kinds of HTTP 429](https://jasonbroker.github.io/tokenhubnow/?lang=en#gateway-trace-budget) through the gateway. Each project links to test notes or source code. The demos run locally with sample data.

## 从一个问题开始

| 作品 | 遇到的问题与解决办法 | 从架构追到实测 |
| --- | --- | --- |
| [Toki 托奇](https://jasonbroker.github.io/tokenhubnow/?lang=zh#toki) · AI 硬件 | 影展开场临时换人，电脑前的助手看不到现场。把一张照片和一句话合进同一条记录，供助手读取。 | [概念短片](https://jasonbroker.github.io/tokenhubnow/?lang=zh#toki-film) · [采集时序](https://jasonbroker.github.io/tokenhubnow/?lang=zh#toki-trace-capture) · [硬件、语音与实测](https://tokenpartyhub.github.io/toki-site/engineering.html?lang=zh) |
| [TokenParty 网关](https://jasonbroker.github.io/tokenhubnow/?lang=zh#gateway) · AI 软件 | 模型调用返回 429，该换线路还是查预算？把调用前的预算检查和供应商的失败重试分开记录。 | [上游限流](https://jasonbroker.github.io/tokenhubnow/?lang=zh#gateway-trace-failover) · [本地拦截](https://jasonbroker.github.io/tokenhubnow/?lang=zh#gateway-trace-budget) · [源码与测试](https://github.com/tokenpartyhub/TokenParty) |
| [T3 Pebble](https://jasonbroker.github.io/tokenhubnow/?lang=zh#pebble) · AI 硬件 | 人以为 AI 还在跑，AI 却在等人。桌面小屏用匿名计数提醒，完整面板另走独立通道。 | [匿名提醒](https://jasonbroker.github.io/tokenhubnow/?lang=zh#pebble-trace-alert) · [过期问题](https://jasonbroker.github.io/tokenhubnow/?lang=zh#pebble-trace-stale) · [硬件进度](https://github.com/tokenpartyhub/t3-pebble) |
| [平板工作台](https://jasonbroker.github.io/tokenhubnow/?lang=zh#workbench) · AI 软件 | 两台 Mac 都在等回答。说完「选第二个」又切换会话，迟到的语音结果会被丢弃。 | [组件图](https://jasonbroker.github.io/tokenhubnow/?lang=zh#workbench-architecture) · [切换时序](https://jasonbroker.github.io/tokenhubnow/?lang=zh#workbench-trace-switch) · [实机截图与测试范围](docs/workbench.md) |
| [PD300W 超级充电器](https://jasonbroker.github.io/tokenhubnow/?lang=zh#solis) · AI 硬件 | 一边充一边用，电池实际充进多少？分别展示端口流向和电池端读数，再按时间回看停充事件。 | [读数来源](https://jasonbroker.github.io/tokenhubnow/?lang=zh#solis-trace-flow) · [AI 桌充构想](https://jasonbroker.github.io/tokenhubnow/?lang=zh#pd300w-desk) · [产品与演示](https://tokenpartyhub.github.io/solis-300w/?lang=zh) · [Solis 固件](https://github.com/tokenpartyhub/solis-300w) |

本站试玩使用预设数据，不调用付费模型、启用麦克风或连接设备。项目页分别标明实机观测、软件模拟和待验证的设计。工作台及 Pebble 是围绕 T3 Code 的非官方项目。PD300W 硬件来自狼兵电子，Solis 为非官方固件，联网桌充是交互原型。

## [破壳实验室 · Inside AI](https://jasonbroker.github.io/tokenhubnow/inside/?lang=zh)

**从里面啄开，长出自己的工具。** 从一条日志里的 429 开始，看 Prompt 怎么规定边界，Agent 什么时候要追问，MCP 怎样取回记录。最后把排查方法做成能复用的 Skill。

[跟一次查询](https://jasonbroker.github.io/tokenhubnow/inside/?lang=zh#trace-r-09-mcp) · [Trace a request in English](https://jasonbroker.github.io/tokenhubnow/inside/?lang=en#trace-r-10-mcp) · [下载实验包](https://jasonbroker.github.io/tokenhubnow/output/kits/inside-ai-429.zip) · [源码与运行说明](tools/gateway-429/)

[AI 周暴](https://jasonbroker.github.io/tokenhubnow/ai/?lang=zh)收录本人参与讨论、确认过的观点。[关于我们](https://jasonbroker.github.io/tokenhubnow/about/?lang=zh)介绍团队和项目分工。

**单页资料**　[作品集](output/pdf/TokenParty-zh.pdf) · [Portfolio](output/pdf/TokenParty-en.pdf) · [项目简历](output/pdf/Jason-Zhou-Resume-zh.pdf) · [Résumé](output/pdf/Jason-Zhou-Resume-en.pdf)

## [给 Toki 画一张脸](https://jasonbroker.github.io/tokenhubnow/#lab)

试试给 [TokenParty 小机器人](https://jasonbroker.github.io/tokenhubnow/?face=0300c300c0c301ff83ffc73cef3cfdffbdc3bdffb1ff80660#lab) 改个表情。在 16 × 12 画板上拖动、点亮或擦除像素，Toki 的屏幕就会跟着变。

可以导出透明 PNG、复制可继续编辑的链接，或下载 24 字节点阵的 C 头文件。图案与颜色编码在分享网址中，服务端无需保存草稿。

导出文件中的 `toki_pixel(x, y)` 按从上到下、从左到右的顺序读取一个点。左上角为原点，横向高位在前。示例中的 `draw_pixel` 由自己的显示驱动提供。

```c
#include "toki-face.h"

for (unsigned y = 0; y < TOKI_HEIGHT; ++y)
    for (unsigned x = 0; x < TOKI_WIDTH; ++x)
        if (toki_pixel(x, y)) draw_pixel(x, y, TOKI_COLOR_RGB565);
```

[作品集需求池](https://github.com/Jasonbroker/tokenhubnow/issues/1) · [分批交付与验收](docs/requirements.md) · [素材与致谢](docs/credits.md) · [开发与验证](docs/development.md)
