# 开发与验证

[返回作品集](https://jasonbroker.github.io/tokenhubnow/) · [项目介绍](../README.md)

GitHub Pages 从 `main` 根目录发布。页面由 HTML、CSS 和原生 JavaScript 组成，运行时不需要 Node.js、外部字体服务、API 密钥或后端。

- [主页](../index.html)包含项目列表、语义化链接、分享信息与两种语言的静态文案。默认中文，英语链接保留 `?lang=en`。
- [站点导航](../scripts/site.js)负责语言、分类、移动端菜单和复制反馈。
- [项目试玩](../scripts/projects.js)通过五个固定的英文片段标识符打开详情，支持浏览器前进、后退和深链接。改名时请同步 PDF 与 README 链接。
- [Toki 短片](https://jasonbroker.github.io/tokenhubnow/#toki-film)可直接分享。访客按播放键后才加载对应语言的视频，支持 MP4 和 WebM 的设备在加载失败时会尝试另一种格式。字幕、海报和视频都在本站。退出播放或关闭详情会停止音视频并释放网络请求。
- [像素工坊](../scripts/pixels.js)每行保存 16 个点。分享参数 `face` 是一个色号和 48 个十六进制字符。尺寸和色号不合法时回到默认表情。切换语言时，通过当前标签页的 `sessionStorage` 传递一次草稿，读取后清除。禁用存储时仍可绘制、导出和分享。
- [打印样式](../print.css)与[导出脚本](../scripts/press.cjs)复用首页内容。更改发布域名时，要同时更新分享信息、[测试基址](../tests/browser.cjs)、二维码和印刷文件。

## 本地预览

从项目根目录启动任意静态 HTTP 服务。例如用 Python 运行 `python3 -m http.server 8080 --bind 127.0.0.1`，然后打开 [本地首页](http://127.0.0.1:8080/)。用本地 HTTP 预览可避免浏览器对文件地址的字体和剪贴板限制。

## 浏览器回归

在有 Node.js 22 或更高版本的环境中运行。依赖只供本地测试和导出使用。

```sh
npm ci
npx playwright install chromium webkit firefox
npm test
BROWSER=webkit npm test
BROWSER=firefox npm test
```

测试默认使用本地文件拦截请求，保持与线上相同的子目录。设置 `LIVE=1` 可在已发布的网页复测。设置 `CHROME_BINARY` 可使用本机 Chrome。设置 `TEST_CC=1` 还会用 `cc` 与 `c++` 编译并运行点阵导出检查。

[测试用例](../tests/site.test.cjs)覆盖五个项目的选择和重置、筛选、历史记录、触屏、键盘绘制、分享回读、文件下载、中英文布局、axe 自动检查和无脚本浏览。自动检查不能代替读屏器、实际设备或真实用户试用。

## 分享资源

```sh
npm run press
```

脚本从卡片的 `data-original` 指定的原始素材和首屏设备图生成 [网页预览图](../assets/thumbs/)、[分享卡](../assets/share.png) 和 [两份 A4 文件](../output/pdf/)。网页按需加载压缩预览，打印使用原图制版。导出后检查两种语言各一页，点开五个链接并核对二维码。原始设备截图保留采集时的界面语言。
