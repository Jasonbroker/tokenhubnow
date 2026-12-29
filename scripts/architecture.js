'use strict';

// A short, readable path is visible without interaction. Each component can
// then be inspected without taking a visitor away from the project demo.
const projectArchitecture = (() => {
  const { t, icon } = site;
  const diagrams = {
    toki: {
      title: t('一条现场记录如何得到回答？','How does a field note get an answer?'),
      wires: ['USB-C','MCP'],
      nodes: [
        ['device',t('随身端','Handheld'),'ESP32-S3',
          t('拍照后可按住补一句问题。屏上先预览，主动发送时把一张 JPEG 和一段 16 kHz 单声道语音放进同一条记录。','Take a photo, hold to add a question, then review. Sending bundles a JPEG and a 16 kHz mono recording in a single record.')],
        ['laptop',t('Mac 桥接','Mac bridge'),'Python · Vosk',
          t('Mac 在本地转写中文语音并保存记录。这样机身只需处理采集、预览和回放，替换模型时也不必动固件。','The Mac transcribes Mandarin locally and stores the record. The handheld handles capture, preview and playback. Changing a model requires no firmware update.')],
        ['model',t('项目助手','AI assistant'),t('读记录 · 发卡片','Read · Display'),
          t('智能体通过 MCP 工具读取提交的记录、发回回答卡片。需要外部模型时，文字和照片的发送设置分开。','An agent reads a submitted item and returns a card via MCP. Text and image sharing with an external model are configured separately.')],
      ],
      branch: t('回程　卡片 → Mac 合成语音 → 扬声器','Return · Card → macOS speech → Speaker'),
      detail: t('操作者点「朗读」才生成语音。原型录放分时。立创参考板的回采通道可以用来试验全双工回声消除。','Read aloud requests speech from the Mac. The prototype records and plays in turns. The reference board’s loopback could support an echo-cancellation trial.'),
    },
    gateway: {
      title: t('一次模型调用怎样选路？','How does a request find a route?'),
      wires: ['HTTP',t('选路','Route')],
      nodes: [
        ['code',t('应用与工具','Apps & tools'),'CLI · SDK',
          t('客户端都配置同一个网关地址。工具继续使用各自熟悉的接口，增加供应商时从管理台改一次。','Clients point to one gateway URL and keep their existing API formats. Set up a new provider once in the dashboard.')],
        ['route',t('模型网关','Gateway'),'Hono · Node.js',
          t('先检查用户预算。按模型和协议筛选候选，再按优先级与价格排队。上方演示可以分别模拟超时和预算用尽。','Check the user budget, filter by model and protocol, then rank by priority and price. Try a timeout or an exhausted budget in the demo.')],
        ['stack',t('模型服务','Providers'),t('首选 A · 备用 B','A · Fallback B'),
          t('在这个示例中，A 超时后由 B 接手。调用方不改地址，管理台里可以核对实际走过的线路。','In this example, B takes over when A times out. Clients keep the same URL. The dashboard shows which routes were tried.')],
      ],
      branch: t('观测　请求记录 → SQLite → React 管理台','Observability · Request log → SQLite → React dashboard'),
      detail: t('查看一次调用的重试、用量和费用，再回到用户维度核对预算。示例中的价格是演示数据。','Inspect attempts, token usage and cost for one call, then check the user’s budget. The prices in the demo are illustrative.'),
    },
    pebble: {
      title: t('任务卡住时，谁来提醒？','What triggers a desk alert?'),
      wires: [t('只读','Read'), 'SSH'],
      nodes: [
        ['stack',t('T3 本地状态','Local T3 state'),'SQLite',
          t('读取本地任务投影，找出还没有回答的用户问题。审批、一般完成事件和重复同步都不应变成新问题。','Look for unresolved requests for user input in the local projection. Approvals, completions and repeated syncs should not produce new questions.')],
        ['laptop',t('Mac 面板','Mac panel'),'Python · Pillow',
          t('Mac 负责整理问题和绘制 480 × 800 画面。面板默认只读，启用回答后仍要复查会话、原题和所有选项。','The Mac prepares questions and renders a 480 × 800 frame. The panel starts read-only. Even with replies enabled, it rechecks the session, question and options.')],
        ['device',t('桌面小屏','Desk display'),t('触控待实测','Touch trial pending'),
          t('完整面板设计通过 SSH 发画面、回传触点。仅做提醒时另有匿名计数通路。整机触控和回填仍待联调。','The full panel sends frames and receives taps over SSH. A separate alert mode carries anonymous counts. Touch and replies on a complete unit still need a hardware trial.')],
      ],
      branch: t('可选回传　核对单题 → T3 CLI → 原会话','Optional reply · Recheck one question → T3 CLI → Thread'),
      detail: t('启用发送后，只有仍然有效的普通单题进入回传。模拟覆盖了过期问题。权限审批留在原会话。','Once sending is enabled, only an eligible current question can be answered. Simulations cover stale questions. Approvals stay in the original session.'),
      proposed: true,
    },
    workbench: {
      title: t('两台 Mac 怎样共用一块屏？','How do two Macs share one screen?'),
      wires: [t('聚合','Merge'),t('绑定','Bind')],
      nodes: [
        ['laptop',t('两台 Mac','Two Macs'),t('书房 · 工作室','Study · Studio'),
          t('两台主机可以同时有待答问题，甚至出现相同的会话编号。只记住会话编号无法区分回答对象。','Both hosts can have pending questions, even with identical thread IDs. A thread ID alone cannot identify the target.')],
        ['device',t('平板工作台','Tablet panel'),'React Native',
          t('侧栏聚合所有主机的状态，中央只显示选中的会话。收到新任务时刷新侧栏，当前问题保持不动。','The sidebar collects updates across hosts. The center stays on the selected thread when another task appears.')],
        ['mic',t('语音交互','Voice turn'),t('主机 + 会话','Host + Thread'),
          t('读完题目再开始收音。识别结果必须与原主机、会话和题目匹配。切换主机、锁屏或断线都取消本轮。','Listen after reading the question. Validate host, thread and prompt before using a transcript. Switching hosts, locking or disconnecting cancels the turn.')],
      ],
      branch: t('回传　复查题目 → 选中会话 → 等待回执','Reply · Validate prompt → Selected thread → Receipt'),
      detail: t('没有收到回执时提示回原会话核对，避免重复回答。语音往返用模拟场景验证，真实远场还要在平板上测。','A missing receipt prompts a manual check to avoid duplicate replies. Voice handoff uses simulated events. Far-field speech still needs a tablet trial.'),
      proposed: true,
    },
    solis: {
      title: t('端口读数怎样变成充电记录？','How do readings become a session log?'),
      wires: [t('采样','Sample'),t('绘制','Draw')],
      nodes: [
        ['plug',t('端口与电池','Power paths'),'USB × 3 · XT30',
          t('端口的输入输出按方向统计，电池端净功率有独立读数。桌充模式只记各端口，不能从端口差值推断电量。','Port totals are grouped by direction. Net battery power has its own reading. Desk mode logs ports only. The difference between totals cannot tell you battery charge.')],
        ['stack',t('Solis 固件','Solis firmware'),t('分口记录 · 事件','Sessions · Events'),
          t('把每个端口的方向、时长、峰值和累计能量整理成记录。触发停充提示时，保留当时的相关读数。','Each port gets a direction, duration, peak power and energy total. A charging interruption preserves relevant readings for review.')],
        ['device',t('本机触控屏','Touch display'),'LVGL · 480 × 320',
          t('界面按机身插口的顺序排布。点流向对照各口功率，点记录回看这一轮的瓦时，点停充查看当时的提示。','The display mirrors the physical sockets. Inspect flow, session energy in watt-hours and interruption details in place.')],
      ],
      branch: t('联网构想　选配 ESP32-C3 → 局域网 → Mac 分析','Concept · Optional ESP32-C3 → LAN → Mac analysis'),
      detail: t('目前可用选配小板连接蓝牙。新增 Wi-Fi 通道、把只读摘要送到 Mac 解释是下一步构想。功率和保护策略仍由本机负责。','The optional board currently supports Bluetooth. A Wi-Fi link for read-only summaries and explanations on the Mac is proposed. Power and protection stay on the device.'),
      proposed:true,
    },
  };
  const paths = {
    device:'M6 3h12q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2M10 17h4',
    laptop:'M4 16V6q0-2 2-2h12q2 0 2 2v10M2 16h20l-2 4H4Z',
    model:'M12 2q0 10-10 10 10 0 10 10 0-10 10-10Q12 12 12 2M18 2v5m-2.5-2.5h5',
    code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 3 10 21',
    route:'M2 12h6q4 0 4-4V7q0-2 3-2h6m-3-3 3 3-3 3M8 12q4 0 4 4v1q0 2 3 2h6m-3-3 3 3-3 3',
    stack:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
    mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0m-7 7v4m-4 0h8',
    plug:'M8 3v5m8-5v5M5 8h14v3a7 7 0 0 1-14 0Zm7 10v4',
  };
  function render(id) {
    const graph = diagrams[id];
    const nodes = graph.nodes.map(([type,title,label], i) =>
      `${i ? `<span class="wire"><span>${graph.wires[i-1]}</span></span>` : ''}
      <button data-node="${i}" aria-pressed="${i === 1}">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[type]}"/></svg>
        <strong>${title}</strong><small>${label}</small>
      </button>`).join('');
    return `<section class="blueprint" id="${id}-architecture" aria-labelledby="architecture-title" tabindex="-1">
      <div class="blueprint-title">
        <h3 id="architecture-title">${t('系统架构','System architecture')}</h3>
        <small>${t('点节点看细节','Select a component')}</small>
      </div>
      <div class="view-choices" role="group" aria-labelledby="architecture-title">
        <button data-view="diagram" aria-pressed="true">${t('组件图','Components')}</button>
        ${projectTraces.options(id).map(([key,label])=>`<button data-view="${key}" aria-pressed="false">${label}</button>`).join('')}
      </div>
      <figure class="components">
        <figcaption>${graph.title}</figcaption>
        <div class="pipeline">${nodes}</div>
        <button class="branch ${graph.proposed ? 'trial' : ''}" data-node="3" aria-pressed="false">${icon('share')} ${graph.branch}</button>
        <p class="inspect" role="status">${graph.nodes[1][3]}</p>
      </figure>
      <div class="trace-holder" hidden></div>
    </section>`;
  }
  function select(id, button) {
    const section = button.closest('.blueprint');
    for (const node of section.querySelectorAll('[data-node]')) node.setAttribute('aria-pressed',String(node === button));
    const graph = diagrams[id];
    section.querySelector('.inspect').textContent = graph.nodes[button.dataset.node]?.[3] ?? graph.detail;
  }
  function show(section, id, key = 'diagram') {
    const trace = projectTraces.get(id,key);
    const view = trace ? key : 'diagram';
    if (section.dataset.view === view) return;
    section.dataset.view = view;
    section.querySelector('.blueprint-title small').textContent = trace
      ? t('点箭头看时序','Select a message') : t('点节点看细节','Select a component');
    for (const button of section.querySelectorAll('[data-view]')) {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    }
    const holder = section.querySelector('.trace-holder');
    section.querySelector('.components').hidden = Boolean(trace);
    holder.hidden = !trace;
    holder.innerHTML = trace ? projectTraces.diagram(trace) : '';
  }
  return {render,select,show};
})();
