# 开发与验证

[返回作品集](https://tokenpartyhub.github.io/) · [项目介绍](../README.md)

GitHub Pages 从 `main` 根目录发布。运行时只用 HTML、CSS 和原生 JavaScript。发布前将 Markdown 构建成 HTML，与源文件一同提交。依赖只用于本地构建、测试、导出。

## 页面与导航

- [主页](../index.html)提供可直接访问的产品与源码链接。脚本加载后，点击卡片能在当前页打开试玩。顶栏入口依次是作品集、看板、Blog、AI 周暴、关于我们。像素工坊从 Toki 和首页下方进入。
- [首屏设置](../scripts/display.js)读取浏览器首选语言。中文变体使用简体中文，其他语言使用英语。显式的 `?lang=zh` 与 `?lang=en` 优先，[跨页导航](../scripts/site.js)保留选择。主题跟随系统，手动选浅色或深色时保存到本机，选回系统会清除覆盖。
- [项目故事和试玩](../scripts/projects.js)保留 `#toki`、`#gateway`、`#pebble`、`#workbench`、`#solis` 五个分享入口。PD300W 也接受 `#pd300w`。卡片用浏览器历史记录管理弹窗。弹窗内部切换架构视图时替换当前地址，关闭后回到项目列表。
- [组件图](../scripts/architecture.js)由三个节点和一条附加路径组成，说明模块分工和回程或观测路径。[消息时序](../scripts/traces.js)使用参与方、发送方和接收方下标绘图。每条消息绑定说明，所有场景附验证范围及来源。分享地址如 `#gateway-architecture`、`#gateway-trace-budget`。更改标识时检查公开简历、PDF、README 和旧链接。
- [PD300W 桌充原型](../scripts/charger.js)使用预设数值。`#pd300w-desk` 是联网构想，不采集设备信息。产品页、安装资料、演示和固件统一在 [TokenParty 的 Solis 仓库](https://github.com/tokenpartyhub/solis-300w)维护。[产品首页](https://tokenpartyhub.github.io/solis-300w/)支持 `?lang=zh` 和 `?lang=en`。实机、仿真、设计和未来验证在文案中分别标注。
- [Toki 短片](https://tokenpartyhub.github.io/?lang=zh#toki-film)在用户按播放键后加载。支持两种格式时，默认高清版持续缓冲 8 秒会尝试一次流畅版，并保留播放位置。手动选高清后会保留选择。加载失败时可以重试或下载。字幕、海报和视频都在本站。离开短片释放媒体请求。硬件与语音细节维护在 [Toki 网站仓库](https://github.com/tokenpartyhub/toki-site/blob/main/engineering.html)。
- [像素工坊](../scripts/pixels.js)每行保存 16 个点。分享参数 `face` 是一个色号和 48 个十六进制字符。尺寸和色号不合法时回到默认表情。切换语言时通过 `sessionStorage` 传递一次草稿，读取后清除。禁用存储时仍可绘制、导出和分享。

## 项目看板

[项目看板](https://tokenpartyhub.github.io/board/)是静态页面。只有进入这个页面才会访问 GitHub。添加项目时，先匿名验证需求池和标签，再将仓库、置顶编号、名称和图片加入[公开项目清单](../scripts/board-data.js)。重新构建后检查禁用脚本时显示的原单入口。切勿从内部配置自动生成清单或在网页中存放访问凭据。

页面通常通过一次 [GitHub Issues 搜索](https://docs.github.com/en/rest/search/search#search-issues-and-pull-requests)查询公开的需求池。结果不完整、超出上限或缺少某仓库时，按需改用[分仓列表](https://docs.github.com/en/rest/issues/issues#list-repository-issues)复核。各页仅接受已登记的仓库，忽略外部跳转地址。工单标题作为纯文本显示，详情回到原单查看。阶段、类型和关闭规则见[需求记录](requirements.md)。

浏览器按仓库缓存成功读取的编号、标题、类型、阶段与更新时间。五分钟内复用，回到页面时检查时效，手动刷新可立即重新读取。网络中断或限流时，显示带时间的缓存，最多保留一天用于展示。无法获取的项目会明确标注并排除在统计之外。仓库列表返回无权访问或资源不存在时清除该仓库的缓存。

## 在本地维护内容

使用 Node.js 22 或更高版本。安装依赖后，修改 [中英文简历](../content/resume/) 或 [页面模板](../scripts/content.cjs)，然后构建并检查产物。

```sh
npm ci
npm run build
npm run check:content
```

可用本地静态文件预览工具查看首页、`/board/`、`/blog/`、`/inside/`、`/about/`、`/resume/` 和 `/ai/`，并检查带语言参数的地址。自动化测试直接拦截静态文件请求，无需另启服务。

### Blog 单篇与专题

[Blog](https://tokenpartyhub.github.io/blog/) 的理念是 Inside AI。单篇、专题名、顺序和正文都先与周正昌沟通，确认可公开后再加入仓库。未公开的草稿和选题只留在本机。清单为空时不补写示例文章。[429 互动实验](https://tokenpartyhub.github.io/inside/#trace)保留原网址，单独列在实验工具里。

1. 使用下方的双语 Markdown 格式，在 `content/inside/` 放入相同编号、短名的 `.zh.md` 和 `.en.md`，把不含语言及后缀的编号和短名写进[文章清单](../content/inside/published.json)。清单顺序决定 Blog 首页的顺序。单篇地址是 `/blog/<短名>/`，短名 `series` 留给专题。
2. 需要连载时，在[专题清单](../content/inside/series.json)添加记录。`slug` 是专题网址里的短名，`zh` 和 `en` 是两个语言的标题，`posts` 是已发布文章的编号和短名数组，依次列出各篇。单篇不必加入专题。同一篇只能在一个专题中出现一次。
3. 作者已经确认可公开的专题可以先建目录。设置 `"announced": true` 和 `"posts": []`，目录显示「首篇筹备中」。可选的 `repository` 填 GitHub 的 `owner/repo`，`projects` 填本站项目编号数组。首篇确认发表后，将其编号加入文章清单和专题的 `posts`，原链接自动显示篇数和目录。空目录未明确标记时构建会报错。
4. 更新专题名称或封面时，先运行 `npm run build`，再运行 `node scripts/press.cjs --blog-only` 和 `npm run build`。专题分享图放在 `assets/series-<slug>.png`，没有单独封面时沿用 Blog 分享图。
5. 构建后在 `/blog/series/<slug>/` 核对目录，切换语言后再检查首尾篇。调整专题顺序不改变文章网址。撤下文章或专题时，同时移除清单条目、对应的源稿及生成页，避免旧文件仍能直达。重新运行 `npm run build` 和 `npm run verify`。Git 历史仍会保留已提交版本。

每篇拆解可围绕一条能追踪的请求。给出所读的公开代码版本、文件和函数，画清请求和返回怎样走，展示一个正常例子和一个失败例子。标清哪些行为可以复现，哪些属于推测。闭源实现没有公开证据时，保留为问题。工具可以链接到自己的源码目录、下载包或一个可复现实验。

正文里的代码块会保留缩进，读者可以复制。使用 `mermaid` 代码块画[时序图](https://mermaid.js.org/syntax/sequenceDiagram.html)或[流程图](https://mermaid.js.org/syntax/flowchart.html)。在图的第一行声明类型，下一行用 `%% ` 写一句能替代图片的简短说明。在两种语言的稿件中分别写说明，函数名和协议字段保持一致。

````md
```mermaid
sequenceDiagram
    %% 客户端查到 r-10 的记录，上游尝试列表为空。
    participant C as replay.py
    participant S as server.py
    C->>S: tools/call (r-10)
    S-->>C: attempts=[]
```
````

[渲染器](../scripts/technical-markdown.mjs)在构建时使用 [beautiful-mermaid](https://github.com/lukilabs/beautiful-mermaid) 生成静态 SVG。图放在独立的图片里，不请求外部字体或在访客设备上执行图表脚本。支持常用语法。写长标签或复杂分支时，检查图中箭头和文字是否对应，尤其要看手机端。读者可以展开查看和复制原图代码。可参考[实验包中的 Markdown](../tools/gateway-429/protocol.md)和[网页成品](https://tokenpartyhub.github.io/inside/?lang=zh#protocol)。

[429 互动示例](../scripts/inside-page.cjs)读取[样例数据与 Python 源码](../tools/gateway-429/)。修改后执行 `python3 scripts/kit.py`、`python3 scripts/kit.py --check` 和 `npm run build`。使用[运行说明](../tools/gateway-429/README.md)中的命令复查 stdio 客户端和服务端。修改样例数据时，按[网关复现实验](gateway.md)核对实际路由。单独更新分享图可执行 `node scripts/press.cjs --blog-only` 或 `node scripts/press.cjs --inside-only`。

### AI 周暴的发布约定

观点由周正昌提供。先交流原始材料、他的判断与反例，再整理出保留语气的中英文稿。本人确认可公开后才把文件放进仓库。仓库是公开的，不要把访谈笔记、候选选题或未确认的草稿提交进来。

1. 在 `content/essays/` 下添加相同编号和短名的 `01-example.zh.md` 与 `01-example.en.md`。下方仅展示格式。两份日期和关联项目要一致，分类、标题、导语和正文可本地化。
2. 首行最后一项可写 `toki`、`gateway`、`pebble`、`workbench` 或 `solis`。与项目无关时写 `-`。标题与单行导语、导语与正文之间各空一行。
3. 在 [发布清单](../content/essays/published.json) 中按展示顺序添加 `"01-example"`。渲染后地址为 `/ai/example/`。清单为空时页面只介绍栏目。
4. 需要插图时，把可公开的 PNG 放在 `assets/essays/`，文件名用小写字母、数字和连字符。两种语言用同一张首图，分别写替代文字，例如 `![画面描述](../../assets/essays/example.png)`。首图也用于链接预览。
5. 运行 `npm run build` 和 `npm test`。构建会拒绝未收录的 Markdown、缺失的译文、无效日期、重名地址和遗留的文章页面。下架时同时删除源文件、清单条目和已生成的子目录，再重建索引。公开仓库历史仍可查阅。

```md
<!-- 2026-12-30 | 分类 | - -->
# 标题

用一行写导语。

正文从这里开始。
```

## 浏览器回归

```sh
npx playwright install chromium webkit firefox
npm test
BROWSER=webkit npm test
BROWSER=firefox npm test
```

`npm run verify` 依次运行内容检查、单元测试和三种浏览器用例。`npm run verify:live` 检查公开部署。模拟视频源离线、加载卡住、暂停和关闭后的延迟响应只在本地执行。更新短片时将 MP4 的 moov 与 WebM 的 Cues 索引放到文件开头，减少快进时额外的文件尾部请求。

默认使用本地文件并保留线上部署子目录。设置 `LIVE=1` 可复测发布页面。设置 `CHROME_BINARY` 可使用本机 Chrome。设置 `TEST_CC=1` 会用 `cc` 和 `c++` 编译并运行点阵导出检查。

[站点用例](../tests/site.test.cjs)覆盖五个试玩、时序与组件图、深链接、触控、键盘绘制、分享回读、文件下载、中英文布局、系统主题、视频回退和 axe 检查。[内容用例](../tests/content.test.cjs)在临时目录中检验双语文章流程。自动检查不能代替实际读屏器和真机使用。

## 申请材料与预览素材

```sh
npm run press
```

[导出脚本](../scripts/press.cjs)从原始设备图片和网页生成 [网页预览图](../assets/thumbs/)、[分享卡](../assets/share.png) 和 [四份 PDF](../output/pdf/)。英文简历为 US Letter，中文简历和两份单页作品集为 A4。复核每份只有一页，可选中文字和打开链接，两张作品集二维码分别携带正确的语言参数。原始设备截图保留采集时的界面语言。更改部署地址时同步更新分享信息、[测试基址](../tests/browser.cjs)、二维码与导出物。
