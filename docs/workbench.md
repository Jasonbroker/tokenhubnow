# 平板工作台 · 两台电脑都在问，「选第二个」该回给谁？

[试试这个场景](https://tokenpartyhub.github.io/#workbench) · [公开需求池](https://github.com/Jasonbroker/t3-hub/issues/1) · [English notes](#english) · [返回作品集](https://tokenpartyhub.github.io/)

我常在桌前调设备。两台 Mac 同时做不同的事时，装个外壳也得时不时停下来，拿起手机翻会话。于是我试着把一块横放的 Android 平板变成常亮工作台。远看读一个问题，近看还能回到原会话查细节。

这是我基于 [T3 Code](https://github.com/pingdotgg/t3code) v0.1.18 做的独立实验，与 T3 Tools 无隶属或背书关系。页面展示自制工作台和它的本地模拟任务。原客户端的品牌归各自权利人所有。

![vivo Pad 上的工作台演示。书房的 Mac 问首页先适配哪种布局，侧栏还有另一项待处理。](../assets/projects/workbench.png)

## 一个会让人答错的瞬间

书房的 Mac 在问首页布局。第一项是竖屏单列，第二项是横屏双列。刚说出「选第二个」，工作室那台 Mac 也弹出一道题。第二台电脑的第二项可能是导出 STEP 文件。

我把**需要关注的任务**和**此刻正在回答的任务**分开。侧栏可以实时变化，回答对象只跟着用户的选择走。

| 当时发生的事 | 工作台如何处理 |
| --- | --- |
| 开启连续对话 | 绑定主机和会话。读完当前问题再收音，播报时停止收音。 |
| 别的任务有新消息 | 更新侧栏计数，保留当前问题。 |
| 识别出「选第二个」 | 再次核对原问题和权限。只回答仍然有效的普通单题。 |
| 主动切换、锁屏或主机掉线 | 退出连续对话，丢弃迟到的语音结果。 |
| 未收到发送回执 | 提醒回原会话核对，避免自动补发一遍。 |

连续对话需要主动开启。开启时会把识别出的语音直接交给选中的会话，旁人的说话声也可能被误收。网页示例只用按钮模拟这一步，不收音、不连接设备。

![受保护操作的真机演示。安装开发工具需要回原对话处理。](../assets/projects/workbench-approval.png)

## 实测与待验证

- **vivo Pad 实机。** 在 Android 14 横屏上看到两台 Mac 同时在线。验证了前台常亮、返回会话列表和退出工作台后释放常亮。用演示题点选、复述、确认，听到系统朗读。上面的实机截图都来自这个版本，主机标签、问题与回答均为示例。
- **连续对话开发版。** 用工作台组件与模拟的麦克风、网络、系统接口跑了 26 个交互场景，包括不同主机有相同会话编号、迟到转写、锁屏和断线。此版本还没在平板上完成真人语音到真实 Mac 的往返验证。
- **下一轮。** 让两台 Mac 同时提出示例问题，改变说话距离和扬声器音量。逐次核对用户选中的任务、最后收到回复的任务、重说次数和从提问到恢复的用时。

[试试切换主机](https://tokenpartyhub.github.io/#workbench) · [网页示例的实现](../scripts/projects.js) · [测试](../tests/site.test.cjs)

## English

**Which computer gets “option two”?** This independent Android workbench experiment is based on T3 Code v0.1.18. It is unaffiliated with T3 Tools. A foreground tablet shows the current question and keeps incoming alerts in a separate queue. A voice turn stays bound to one host and thread. Switching threads, locking the device or losing the connection ends that turn. Privileged operations require the original conversation.

An earlier build on a vivo Pad showed two connected Macs and played a sample task through system text-to-speech. The screenshots show fictional tasks on real hardware. The newer voice loop has 26 simulated interaction scenarios, including late transcripts and duplicate thread IDs across hosts. A real spoken round trip between the tablet and a Mac is still pending.

[Try the two-host example](https://tokenpartyhub.github.io/?lang=en#workbench) · [Public issue pool](https://github.com/Jasonbroker/t3-hub/issues/1)
