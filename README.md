[![TokenParty · 把 AI 玩到屏幕之外 · 周正昌 Jason Zhou](assets/share.png)](https://jasonbroker.github.io/tokenhubnow/)

# TokenParty · 把 AI 玩到屏幕之外

**[打开互动作品集](https://jasonbroker.github.io/tokenhubnow/)　/　[English](https://jasonbroker.github.io/tokenhubnow/?lang=en)　/　[一页作品集 PDF](output/pdf/TokenParty-zh.pdf)　/　[One-page PDF](output/pdf/TokenParty-en.pdf)**

我是 [周正昌 Jason Zhou](https://github.com/Jasonbroker)。在 [TokenParty](https://github.com/tokenpartyhub)，我们做开发工具，也做能握在手里、摆在桌上的设备。这里还收录了我的 Android 工作台实验和为移动电源设计的触控仪表盘。

可以先按一下首页的橙色按钮。你是影展负责人，距开场还有十分钟，导演要晚到。选好开场，看新的流程单、主持词和场务通知怎么一起变。

## 五件可以上手的作品

| 作品 | 试一次 | 进展与资料 |
| --- | --- | --- |
| [Toki 托奇](https://jasonbroker.github.io/tokenhubnow/#toki) · AI 硬件 | 给现场照片配上一句话，替影展换个开场。 | 原型验证了拍摄、录音、朗读与待答提醒。[实测记录](https://github.com/tokenpartyhub/toki-site/blob/main/TESTS.md) · [概念短片《准时开场》](https://jasonbroker.github.io/tokenhubnow/#toki-film) · [English film](https://jasonbroker.github.io/tokenhubnow/?lang=en#toki-film) |
| [TokenParty 网关](https://jasonbroker.github.io/tokenhubnow/#gateway) · AI 软件 | 让首选供应商超时，看同一次请求怎么走备用线路。 | 自托管 CLI、Web 管理台与用量记录。[源码与路由测试](https://github.com/tokenpartyhub/TokenParty) · [发布记录](https://github.com/tokenpartyhub/TokenParty/blob/main/CHANGELOG.md) |
| [T3 Pebble](https://jasonbroker.github.io/tokenhubnow/#pebble) · AI 硬件 | 替月报决定退款怎么算，核对后再回答。 | Mac 面板已读真实项目，整机触控和回传待验证。[开源项目](https://github.com/tokenpartyhub/t3-pebble) · [外壳 CAD](https://github.com/tokenpartyhub/t3-pebble/blob/main/case/pebble.py) |
| [平板工作台](https://jasonbroker.github.io/tokenhubnow/#workbench) · AI 软件 | 两台 Mac 都发来问题，说「选第二个」会回给谁？ | 基于 T3 Code 的非官方 Android 实验。双机在线与示例朗读已在平板上验证。[设计与实机截图](docs/workbench.md) |
| [Solis 300W](https://jasonbroker.github.io/tokenhubnow/#solis) · 硬件改造 | 输入 100 W，输出 83 W，电池就以 17 W 充电吗？在能量流图上核对实际读数。 | 基于狼兵电子 PD300W 的非官方固件，支持分端口用电记录和停充排查。[触控仪表盘](https://jasonbroker.github.io/LBDZ-300w/feature/) · [外壳](https://jasonbroker.github.io/LBDZ-300w/#case) · [固件](https://github.com/Jasonbroker/solis-300w) |

本站试玩用预设场景，不调用付费模型、不启用麦克风，也不连接访客的电脑。演示里的任务、时间和价格都是例子。项目详情区分了实机观测、软件测试与下一步想做的实验。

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

[分享你的想法](https://github.com/Jasonbroker/tokenhubnow/issues/new) · [素材与致谢](docs/credits.md) · [开发与验证](docs/development.md)
