# 素材与致谢

这里展示 [TokenParty](https://github.com/tokenpartyhub) 与 [周正昌 Jason Zhou](https://github.com/Jasonbroker) 的作品。项目链接指向原始资料。照片、概念图、界面与第三方品牌沿用各自权利和使用范围。

- [Toki 产品图与影展示例](https://github.com/tokenpartyhub/toki-site/tree/49041eae05a266923ce0a38ddcbe7ebda0cfe13d/assets)用于 Toki 的产品介绍。首屏的橙色按键、像素笑脸与挂绳是交互概念图，未作为实物验证依据。
- [Toki 工程页](https://tokenpartyhub.github.io/toki-site/engineering.html?lang=zh)结合[原型测试记录](https://github.com/tokenpartyhub/toki-site/blob/main/TESTS.md)、[立创开发板资料](https://wiki.lckfb.com/zh-hans/szpi-esp32s3/beginner/introduction.html)与[乐鑫声学前端文档](https://docs.espressif.com/projects/esp-sr/en/latest/esp32s3/audio_front_end/README.html)说明采集、回放与参考信号。当前录放分时，全双工回声消除是待验证方案。
- [《准时开场》与 Right on Time](https://jasonbroker.github.io/tokenhubnow/#toki-film)为 TokenParty 的 52 秒概念短片。[站内版本](../assets/films/)由上述 Toki 项目的中英文原片转码，保留原片声轨内容与 WebVTT 字幕，提供 720p MP4 和 480p WebM 两种格式。
- [T3 Pebble 概念图](https://github.com/tokenpartyhub/t3-pebble/blob/4c9f5d94a891ee4675d29039982da66cff2aa8b1/docs/images/oak.jpg)仅用于项目展示。[硬件模型与授权](https://github.com/tokenpartyhub/t3-pebble/tree/main/case)见原项目。
- [TokenParty 网关界面](https://github.com/tokenpartyhub/TokenParty/blob/93f5f897d0d63919e5b44a2012ea51325b101d52/docs/img/overview.png)中的示例金额和用量不代表业务数据。[项目声明](NOTICE-TokenParty.txt)
- [工作台模式截图](workbench.md)为 Android 实机上的本地演示。T3 Code 是 T3 Tools 的产品。本站、工作台模式及 T3 Pebble 均为非官方独立项目。[上游源码](https://github.com/pingdotgg/t3code) · [上游声明](NOTICE-T3.txt)
- [Solis 实拍与仪表盘](https://github.com/tokenpartyhub/solis-300w/tree/3adae45aa2daae3177436e7cab3fd4640d60e92b/docs)展示 PD300W 超级充电器。硬件来自狼兵电子，Solis 是非官方固件。桌充 AI 联动为本作品集的交互构想。[项目声明](NOTICE-LBDZ-300w.txt)
- 本站自托管的 [Manrope](../assets/fonts/manrope-OFL.txt)、[Noto Sans SC](../assets/fonts/notosanssc-OFL.txt) 和 [Long Cang](../assets/fonts/longcang-OFL.txt) 来自 Google Fonts，保留 SIL Open Font License。标题与手写标注使用字形子集。

## 首屏概念图

基于 [Toki R4 原图](../assets/projects/toki.jpg)，使用内置 imagegen 生成。页面加载 [透明 WebP](../assets/toki-play.webp)。产品展示卡保留原图。绘制新表情时，浏览器将用户的点阵预览叠加在概念图的屏幕区域。

<details>
<summary>生成提示词 / Image prompt</summary>

```text
Use case: precise-object-edit
Asset type: transparent hero cutout for a maker's hardware studio website, one hero device, no web page.
Edit the supplied Toki product concept into a premium, tactile studio-photography hero. Preserve the exact rounded square shape, cream off-white finely textured ABS case, layout, proportions and small details of this pocket AI gadget. Keep the tall glossy near-black screen on the LEFT with a subtle beveled glass rim, tiny microphone hole center, single large circular pushbutton on the RIGHT, single glass camera lens and two rows of speaker holes below, side switch, shell seam. The button is now a vivid international orange with a restrained projecting rounded edge and tactile matte finish. The screen is now deep black and shows ONLY a charming, simple, large luminous ORANGE pixel-art smiling face (two tall rectangular eyes and an upturned stepped pixel smile) in the center, one small pale battery pictogram in the top right, and a short subtle row of tiny orange equalizer bars near the bottom. NO letters or text anywhere. No hands. Add a beautiful short, rich bright orange braided nylon wrist lanyard, threaded through an attachment on the upper right edge of the case with a small dark toggle. Its relaxed elongated loop curls out toward the upper right of the image, entirely visible, behind and to the right of the device. This is one real gadget on its own. No other items.
Composition: square-ish format, elevated near-overhead 3/4 view, rotate the device COUNTERCLOCKWISE about 12 degrees, with enough perspective to see thickness at the lower and right edges. Camera is close. Fill the frame, the case itself should occupy at least 74% of image width and 80% of height. No cropping of any part. Soft bright raking key light from upper left, realistic off-white material, crisp highlights, realistic dark ambient occlusion along crevices, premium industrial design catalog photograph. Isolate the whole device and cord on true ALPHA TRANSPARENCY. No ground, no floor, no gray wash, no outer shadow, no graphic elements, no words, no watermark.
```
</details>
