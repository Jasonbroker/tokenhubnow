# 从一句需求到一份能看的交付

[作品集需求池](https://github.com/tokenpartyhub/tokenpartyhub.github.io/issues/1) · [开发与验证](development.md) · [查看第一批成果](releases/TP-01.md)

## 先找到项目

每个产品以自己仓库的 GitHub Issues 为准。点击置顶的「需求池」，可以新建一条带模板的需求，或直接筛选阶段。网站维护公共介绍和演示，固件、发包、设备问题交给对应代码项目。

| 公开入口 | 范围 |
| --- | --- |
| [TokenParty 网关](https://github.com/tokenpartyhub/TokenParty/issues/1) | 模型接入、路由、管理台、CLI 与用量 |
| [Toki 托奇](https://github.com/tokenpartyhub/toki/issues/1) | 设备固件、Mac 桥接、MCP、[独立产品站](https://github.com/tokenpartyhub/toki-site)、短片与工程说明 |
| [T3 Pebble](https://github.com/tokenpartyhub/t3-pebble/issues/1) | 提醒、完整面板、触屏和外壳 |
| [PD300W 超级充电器](https://github.com/tokenpartyhub/solis-300w/issues/2) | 产品站、模块与装配说明、Solis 固件、桌充和联网探索 |
| [作品集](https://github.com/tokenpartyhub/tokenpartyhub.github.io/issues/1) | 项目展示、站内导航、文章渲染、个人资料和双语下载 |

Toki 主仓库和产品站由同一位负责人维护，需求统一记在 Toki 需求池。作品集内的演示和平板工作台的公开页面问题可通过作品集反馈。涉及非公开研发内容的记录留在有访问权限的项目内。没有授权时，避免转发原始对话、音频、照片、用户数据和凭据。

## 记录需求

同一问题的补充进入原单。先用用户自己的具体例子说明现在卡在哪一步、希望发生什么，再补齐正常路径、失败或中断、可见结果与可验证范围。能分别交付的内容可以拆单，例如「网页上对照功率变化」和「在设备上接收联网摘要」需要不同的验证环境。

每条单子用 `需求池` 标签，加一个当前阶段。置顶导航单本身不进统计。

| 阶段 | 该做什么 |
| --- | --- |
| 待确认 | 意图、取舍或验收结果仍需讨论。保留问题和备选方案。 |
| 可开发 | 范围、依赖和检查方法明确，可以和同类需求合批。 |
| 进行中 | 记录批次、实现与测试。发现回归继续在当前单处理。 |
| 待实测 | 需要设备、具体环境或现场数据。注明缺少什么。 |
| 待验收 | 附可打开的效果和测试证据，等待产品判断。 |

达到约定范围的验收条件后，去掉阶段标签，以 completed 关闭。取消和重复的单子不算交付。复发时重开并补回归用例。公开建议由维护者核实归属和范围，标签不授予代码执行或发布权限。

## 同批交付

1. 将能一起测试的需求放在同一批，记录批次名和跨仓库的交付范围。先处理依赖。保留各仓库的 Issue 编号。
2. 在对应仓库实现，运行该产品的检查。作品集改动执行 `npm run build`、`npm run verify`，涉及纸质材料再执行 `npm run press` 并检查导出物。验收时给出具体页面、交互步骤与预期结果。
3. 本站通过已有的 GitHub Pages 发布。确认构建对应提交后执行 `npm run verify:live`，以匿名访问检查语言、交互和文件。出现回归先保留现场与失败版本，再修复并复测。上架应用、发布 npm 包或刷写设备有独立的测试和授权范围。
4. 把可体验链接、版本、结果、未覆盖范围写回原单。需要人工决策的地方转「待验收」。需要真机的问题转「待实测」。通过客观验收的网页任务可以关闭。

这些命令在有人发起工作时运行。看板和标签只记录状态，不会启动后台编程、主动通知或发布任务。

## 本地汇总

在已能读取相关项目的 GitHub CLI 环境中运行 `npm run backlog`。默认只查询本站。维护者可以在本机 `output/private/pools.json` 列出自己能访问的项目。

```json
[
  {
    "name": "TokenParty 作品集",
    "repo": "tokenpartyhub/tokenpartyhub.github.io",
    "pool": 1,
    "preview": "https://tokenpartyhub.github.io/"
  }
]
```

命令按仓库读取题目、编号、阶段与关闭原因，生成 `output/private/requirements.md`。失败时保留前一份完整快照。该目录已在 Git 里忽略。汇总不改动 GitHub，不使用 Issues 中的正文和附件。
