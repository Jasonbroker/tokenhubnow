'use strict';

// Per-project sequence diagrams. Indices are zero-based lifelines. Messages
// have a short diagram label and an expanded technical explanation. No event
// is synthesized from a visitor's hardware, browser or account.
const projectTraces = (() => {
  const {t,icon,english} = site;
  const github = 'https://github.com/';
  const org = github + 'tokenpartyhub/';
  const proxy = org + 'TokenParty/blob/main/packages/proxy/src/proxy/';
  const workbench = github + 'Jasonbroker/t3-hub/blob/115f911ebbfb2e272b6a6e343c13e943dfa9a29c/source/';
  const replay429 = github + 'tokenpartyhub/tokenpartyhub.github.io/blob/main/docs/gateway.md' + (english ? '#english' : '');
  const traces = {
    toki: {
      capture: {
        tab:t('照片与口述','Photo + voice'),
        title:t('从一次按键到一张回答卡片','From a button press to a reply card'),
        status:t('分段实测 · 组合流程示意','Components tested · Illustrative round trip'),
        source:'https://tokenpartyhub.github.io/toki-site/engineering.html?lang='+(english?'en':'zh')+'#asr',
        lanes:[t('操作者','User'),'Toki','Mac',t('助手','Agent')],
        events:[
          [0,1,t('拍照并按住说话','Photo + voice'),t('松手先在设备上预览。用户可以丢弃这次采集，或确认把语音和照片放在一起发出。','Releasing the button opens a preview. Discard the capture or confirm that the voice note and photo belong together.')],
          [1,2,'USB · JPEG + PCM',t('原型回传过一张 320 × 240 照片和一段 16 kHz 单声道语音。语音实测为 31,232 个样本，即 1.952 秒。','Hardware tests returned a 320 × 240 photo and a mono 16 kHz recording. The audio sample contained 31,232 samples, or 1.952 seconds.')],
          [3,2,t('MCP 读取','MCP read'),t('Mac 用 Vosk 本机转写。接入的智能体通过工具读取操作者主动提交的记录。模型服务和媒体发送策略独立配置。','The Mac uses Vosk for local transcription. A connected agent requests a submitted record through MCP. Media sharing is configured separately from the model service.')],
          [2,3,t('记录与转写','Record + text'),t('记录把照片和语音上下文关联起来。一次合成语音试验中正确文本排第二，首选结果仍需要人核对。','The record pairs the image with the voice context. In one synthetic speech trial the correct text ranked second. A top result can still need review.')],
          [3,2,t('回答卡片','Reply card'),t('智能体把答复交给桥接程序。卡片和语音是两种输出，人可以先读文字，再决定是否朗读。','The agent hands a response to the bridge. The user can read the card before choosing whether to hear it.')],
          [2,1,t('显示 / 按需朗读','Card / optional TTS'),t('Mac 根据朗读请求合成语音，分块发给机身。当前录音和放音分时，不能在播放时直接插话。','The Mac synthesizes speech on demand and sends it in chunks. The current device alternates recording and playback. It cannot listen for interruptions during playback.')],
        ],
      },
      timeout: {
        tab:t('无人确认','No consent'),
        title:t('电脑请求采集，人没有按键','No one confirms a capture request'),
        status:t('0.2 原型 · 超时拒绝实测','0.2 prototype · Timeout verified'),
        source:org+'toki-site/blob/main/TESTS.md',
        lanes:[t('助手','Agent'),'Mac','Toki'],
        events:[
          [0,1,t('请求采集','Request capture'),t('这是电脑发起的请求，与操作者在 Toki 上主动采集并发送不同。桥接程序将请求转给设备。','A remote capture starts at the computer. It follows a different path from a user sending a capture on Toki.')],
          [1,2,t('请求实体键确认','Ask for a keypress'),t('屏幕显示确认提示，只有这一轮的物理按键回执有效。之前的按键事件不能授权下一次采集。','The screen asks for confirmation. A keypress from an earlier request cannot authorize a later capture.')],
          [2,1,t('20 秒超时 · 拒绝','20 s · Declined'),t('没有按键时，板端结束等待并拒绝。原型上测到的超时回执约为 20 秒。','Without a press, the device ends the wait and declines. The prototype returned the timeout response in about 20 seconds.')],
          [1,0,t('拒绝，无媒体','No media'),t('调用方收到拒绝结果。本次请求不会返回照片或音频。历史收件箱的读取权限另行管理。','The caller receives a decline, with no new image or audio. Access to already submitted records is a separate permission boundary.')],
        ],
      },
    },
    gateway: {
      failover: {
        tab:t('上游限流','Upstream 429'),
        title:t('服务商 A 限流，B 能接手吗？','Can B take over when A rate-limits?'),
        status:t('本地集成测试 · 已用 9 / 10　模拟上游调用 2 次','Integration test · 9 of 10 spent · 2 mock provider calls'),
        evidence:replay429,
        source:proxy+'forwarder.ts',
        lanes:[t('工具','Client'),t('网关','Gateway'),'API A','API B'],
        events:[
          [0,1,t('请求模型','Model request'),t('假设凭证有效、月预算充足，A 和 B 支持同一模型与协议。普通模型匹配时，配置优先级先于价格。','Assume valid credentials, room in the monthly budget and two matching providers. For a direct model match, explicit priority takes precedence over price.')],
          [1,2,t('尝试 1','Attempt 1'),t('在同一优先级下，比较输入与输出单价之和。两者用量占比未知，因此这个排序无法保证实际账单最低。','At equal priority, the sum of input and output rates breaks ties. The actual token mix can make a different provider cheaper.')],
          [2,1,'HTTP 429',t('这里的 429 来自上游。网关在请求轨迹中记录这次尝试的供应商和状态码。','The upstream returned this 429. The gateway records the provider and status in the request trace.')],
          [1,3,t('尝试 2 · 切换 B','Attempt 2 · B'),t('调用方仍在线且有下一个合格候选时，转发器继续试 B。若客户端断开，就停止继续调用。','With a connected client and another eligible candidate, the forwarder tries B. A client disconnect stops additional calls.')],
          [3,1,t('示例响应 200','Example 200'),t('此处假设 B 成功。两次上游尝试属于同一条客户端请求，排查时要同时看请求和尝试序号。','In the example B succeeds. Both upstream attempts belong to one client request. Inspect the request ID and attempt number together.')],
          [1,0,t('返回结果','Result'),t('工具仍使用原来的地址。管理台可以回看线路及用量。场景采用模拟数据，不会消耗模型额度。','The client keeps its original endpoint. The dashboard shows the route and usage. This simulation consumes no model quota.')],
        ],
      },
      budget: {
        tab:t('预算用尽','Budget cap'),
        title:t('同样是 429，这一次没有请求上游','A 429 with zero provider calls'),
        status:t('本地集成测试 · 已用 10 / 10　模拟上游调用 0 次','Integration test · 10 of 10 spent · 0 mock provider calls'),
        evidence:replay429,
        source:proxy+'auth.ts',
        lanes:[t('工具','Client'),t('鉴权','Auth'),'SQLite',t('上游','Provider')],
        events:[
          [0,1,t('带凭证请求','API request'),t('未提供或无效的访问凭证先收到 401。这里假设凭证有效，并且设置了月度预算。','Missing or disabled credentials receive a 401 first. Here the credential is valid and has a monthly cap.')],
          [1,2,t('汇总当月花费','Sum this month'),t('按凭证汇总本月两笔用量，6 + 4 = 10。上个月的 100 和另一枚凭证的 100 都不计入。日期边界按 UTC 计算。','The two rows for this credential add up to 6 + 4 = 10. Last month’s 100 and another credential’s 100 are excluded. The month starts at midnight UTC.')],
          [2,1,t('已用 ≥ 预算','Used ≥ cap'),t('累计费用达到上限，鉴权层直接返回错误。这个检查依赖已入账记录，并未给每条并发请求预留费用。','Recorded spend has reached the cap. This check relies on posted usage. It does not reserve the future cost of concurrent requests.')],
          [1,0,t('本地 429','Local 429'),t('上游这条线没有收到任何请求。切换供应商不会解决本地月预算问题，应该核对用量和预算配置。','The provider lane stays empty. Switching providers cannot resolve a local cap. Check recorded usage and the configured budget.')],
        ],
      },
    },
    pebble: {
      alert: {
        tab:t('只读提醒','Alert only'),
        title:t('让桌角亮一次，需要传多少信息？','How little does an alert need to carry?'),
        status:t('只读监视器 · 独立于完整面板','Read-only monitor · Separate from the full panel'),
        source:org+'t3-pebble#how-alerts-work',
        lanes:['T3',t('Mac 监视器','Mac monitor'),t('提醒屏','Display')],
        events:[
          [1,0,t('每 2 秒只读查询','Poll every 2 s'),t('监视器从本机读取任务状态。已归档、已删除的会话不参与工作计数。','The monitor reads local task state. Archived and deleted sessions are excluded from the active count.')],
          [0,1,t('仍有待答问题','Input pending'),t('只计算待答、未解决的用户问题。同一会话存在多道题时仍按一个会话计，审批与普通完成保持安静。','Only unresolved, pending user-input requests count. Multiple questions in one thread count once. Approvals and ordinary completions remain silent.')],
          [1,2,'UDP · 42 B',t('提醒包包含状态计数、提醒序号和临时匿名编号。没有项目标题、问题原文、选项或答案。','The packet contains counts, an alert sequence and temporary anonymous IDs. It carries no project names, question text, choices or answers.')],
          [1,2,t('重复心跳','Same heartbeat'),t('相同序号的周期更新不会重复响铃。只读路径没有答题通道。完整面板使用另一套传输方式。','A repeated sequence does not chime again. This read-only path cannot carry answers. The full panel uses a different transport.')],
        ],
      },
      stale: {
        tab:t('原题已过期','Stale prompt'),
        title:t('手指按下时，原题已经换了','The prompt changed before the tap'),
        status:t('完整面板 · 回答流程为模拟验证','Full panel · Simulated reply checks'),
        source:org+'t3-pebble/blob/main/COMPANION.en.md#integration-and-limits',
        lanes:['T3',t('Mac 面板','Mac panel'),'Pebble'],
        events:[
          [0,1,t('读取原题与选项','Read prompt'),t('只有普通单题才可进入答复路径。多题、审批和缺失上下文的请求都交还电脑。','Only an eligible single question can be answered. Multi-question forms, approvals and incomplete requests stay on the computer.')],
          [1,2,'SSH · 480 × 800',t('Mac 绘制完整画面，显示端回传帧编号和触点。完整面板可能含项目内容，不能当成匿名提醒包。','The Mac renders the panel. The device returns frame IDs and touch coordinates. This interface may show project content, unlike the anonymous alert packet.')],
          [2,1,t('点选候选答案','Tap a choice'),t('假设已主动开启发送。触点只代表用户点过哪一帧、哪个位置，不能单凭它判断问题仍然有效。','Assume sending was explicitly enabled. A tap identifies a frame and position. The question may no longer be current.')],
          [1,0,t('复查当前原题','Recheck prompt'),t('发送前重新读取会话、运行、问题编号、题目正文和选项。任何一项变化都可能改变第二个选项的意思。','Before sending, check the thread, run, question ID, text and choices again. Any change could alter what the second option means.')],
          [0,1,t('原题已变化','Prompt changed'),t('此时停止提交并刷新。即便检查通过，核对和 CLI 发送之间仍有短暂的并发窗口，需要在真机联调里覆盖。','Stop the reply and refresh. Even after a successful check, the CLI send is a separate operation. A short race remains for hardware integration tests.')],
        ],
      },
    },
    workbench: {
      answer: {
        tab:t('另一台插话','Another host'),
        title:t('另一台 Mac 提问，当前回答给谁？','A second Mac asks a question mid-reply'),
        status:t('连续对话 · 模拟场景','Voice loop · Simulation'),
        source:workbench + 'packages/client-runtime/src/hub/dialogue.ts#L93-L116',
        sourceLabel:t('看回答校验代码','View the answer check'),
        lanes:[t('书房 Mac','Mac A'),t('平板','Tablet'),t('语音','Voice'),t('工作室 Mac','Mac B')],
        events:[
          [0,1,t('布局选择题','Layout prompt'),t('人先选定书房 Mac 和会话。这里只按用户选择绑定回答对象，当前列表顺序不会改变绑定。','Select Mac A and a thread. The target comes from that choice and stays independent of list order.')],
          [1,2,t('读完再收音','Read, then listen'),t('连续对话需要主动开启。朗读当前问题时停止收音，读完才开始等待回答。','Voice mode requires opt-in. Listening is off during speech playback and resumes when the question ends.')],
          [3,1,t('导出格式问题','Export prompt'),t('工作室 Mac 也有问题。平板更新侧栏，保留当前布局题和它的目标主机。','Mac B now needs a decision. The tablet updates the sidebar without replacing the active prompt or host.')],
          [2,1,t('「选第二个」','“Option two”'),t('只用这轮绑定的问题解析序号。第二项对应横屏双列，与工作室的导出格式无关。','Resolve the index against the bound prompt only. Option two means two columns in landscape. It has no connection to the export format.')],
          [1,0,t('回答布局题','Reply on A'),t('再次核对原题和权限才发送。若没有收到回执，回原会话检查，避免自动重复提交。','Recheck the prompt and permissions before sending. If a receipt is missing, inspect the original thread to avoid double submission.')],
        ],
      },
      switch: {
        tab:t('迟到转写','Late transcript'),
        title:t('切换会话后，转写才回来','A transcript arrives after a switch'),
        status:t('取消路径 · 模拟场景','Cancellation · Simulation'),
        source:workbench + 'apps/mobile/src/features/hub/useHubVoice.ts#L138-L170',
        sourceLabel:t('看语音回调代码','View the voice callback'),
        lanes:[t('语音','Voice'),t('平板','Tablet'),t('新会话','New thread')],
        events:[
          [1,0,t('为原题开启收音','Start listening'),t('识别请求属于原主机、原会话和当时那道题。即使两台主机恰好有同名会话，也不能只按标题匹配。','The request belongs to a specific host, thread and question. Identical thread titles on two hosts cannot be used as an identity.')],
          [1,2,t('手动切换','Manual switch'),t('切换会话时结束当前语音轮次并取消收音。锁屏或原主机断开时采用相同的取消原则。','Switching threads ends the current voice turn and stops capture. Locking or losing the original host follows the same rule.')],
          [0,1,t('旧转写迟到','Late result'),t('回调到达时旧轮次已经失效。丢弃文字，新会话不会因为晚到的结果收到一条意外回复。','By the time the callback arrives, its turn has expired. The tablet discards the transcript. Nothing is forwarded to the newly selected thread.')],
        ],
      },
    },
    solis: {
      flow: {
        tab:t('功率口径','Power readings'),
        title:t('输入 100 W，输出 83 W，电池在充 17 W 吗？','100 W in, 83 W out. Is the battery getting 17 W?'),
        status:t('储能模式 · LVGL 模拟器样例','Battery mode · LVGL simulator example'),
        source:'https://tokenpartyhub.github.io/solis-300w/feature/?view=use-live' + (english ? '-en' : ''),
        lanes:[t('端口','Ports'),'Solis',t('电池','Battery'),t('触屏','Display')],
        events:[
          [0,1,t('C2 输入 100 W','C2 · 100 W in'),t('外部端口分别按方向统计。这里 C2 是输入，正向给系统供电。','External ports are grouped by power direction. In this example C2 supplies 100 W to the system.')],
          [0,1,t('C1、C3 输出 83 W','C1 + C3 · 83 W out'),t('C1 输出 65 W，C3 输出 18 W。输入减输出的 17 W 是端口侧差值。','C1 delivers 65 W and C3 delivers 18 W. The 17 W difference belongs to the port totals.')],
          [2,1,t('电池读数 13.4 W','Battery · 13.4 W'),t('模拟画面给出的电池端净充入功率为 13.4 W。没有额外测量，不能把剩余差值全部归到某个损耗上。','The simulated battery reading is 13.4 W net charge. Without more measurements the remaining difference cannot be attributed to any single source of loss.')],
          [1,3,t('分区显示','Separate readings'),t('电池端与外部端口分开呈现。桌充模式只记端口，不能据此声称已经与电池物理隔离。','Battery and port values are displayed separately. Desk mode records ports only. That setting makes no guarantee of physical battery isolation.')],
        ],
      },
      offline: {
        tab:t('断网降级','Link loss'),
        title:t('桌充断网，哪些功能应该留下？','What should stay available offline?'),
        status:t('联网概念 · 尚未接入发布固件','Wi-Fi concept · Not part of released firmware'),
        source:'https://tokenpartyhub.github.io/solis-300w/firmware.html#pack',
        lanes:[t('端口','Ports'),'Solis','ESP32-C3','Mac'],
        events:[
          [0,1,t('本机采样','Read locally'),t('已发布的桌充模式在本机显示在用端口数并记录各口用电。网络无需参与电源控制与保护。','Released desk mode shows the active port count and tracks usage locally. Power control and protection stay on the device.')],
          [1,2,t('只读事件摘要','Read-only event'),t('以下是设计方案。选配 ESP32-C3 目前用于蓝牙。设想只给联网模块发送时间、端口、方向、功率与事件，不赋予它改动供电的权限。','Proposed from here on. The optional ESP32-C3 currently provides Bluetooth. The new path would carry time, port, direction, power and event data without power-control access.')],
          [2,3,t('局域网发送失败','LAN unavailable'),t('无法传输时，主板继续记录。设备不能确定电脑是否有新任务，旧提醒过期后显示未知。','When the LAN is unavailable the board keeps logging. Old reminders expire to an unknown state because new tasks cannot be confirmed.')],
          [0,1,t('继续显示本地功率','Keep metering'),t('仍可查各端口实时读数。联网恢复后先同步最新状态，再允许 Mac 解读新的事件。不会用过期信息给出建议。','Keep showing local readings. After reconnecting, refresh current state before the Mac interprets new events. Stale events should not generate advice.')],
        ],
      },
    },
  };
  const get = (id,key) => Object.hasOwn(traces[id],key) ? traces[id][key] : null;
  const options = id => Object.entries(traces[id]).map(([key,trace]) => [key,trace.tab]);
  function diagram(data) {
    return `<figure class="sequence">
      <figcaption>${data.title}</figcaption>
      <p class="sequence-status">${data.status}</p>
      <div class="timing" style="--lanes:${data.lanes.length}">
        <div class="actors">${data.lanes.map(lane=>`<b>${lane}</b>`).join('')}</div>
        <div class="lifelines" aria-hidden="true">${data.lanes.map(()=>'<i></i>').join('')}</div>
        ${data.events.map(([from,to,what],index) => `<button data-step="${index}" aria-pressed="${index===0}" aria-label="${index+1}. ${data.lanes[from]} → ${data.lanes[to]} · ${what}">
          <span class="message ${from > to ? 'return' : ''}" style="grid-column:${Math.min(from,to)+1}/span ${Math.abs(to-from)+1};--span:${Math.abs(to-from)+1}">
            <span>${what}</span><i></i>
          </span>
        </button>`).join('')}
      </div>
      <div class="step-detail" role="status">${detail(data,0)}</div>
      <a class="source-link" href="${data.source}" target="_blank" rel="noopener">${data.sourceLabel || t('对照项目资料','Check the source')} ${icon('external')}</a>
      ${data.evidence ? `<a class="proof-link" href="${data.evidence}" target="_blank" rel="noopener">${t('复现这组测试','Reproduce the test')} ${icon('external')}</a>` : ''}
    </figure>`;
  }
  function detail(data,i) {
    const [from,to,,description] = data.events[i];
    return `<b>${i+1} / ${data.events.length}　${data.lanes[from]} → ${data.lanes[to]}</b><p>${description}</p>`;
  }
  function select(id,button) {
    const section = button.closest('.blueprint');
    const data = get(id,section.dataset.view);
    for (const row of section.querySelectorAll('[data-step]')) row.setAttribute('aria-pressed',String(row===button));
    section.querySelector('.step-detail').innerHTML = detail(data,Number(button.dataset.step));
  }
  return {get,options,diagram,select};
})();
