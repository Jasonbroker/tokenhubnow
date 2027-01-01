'use strict';

(() => {
  const { $, $$, icon, t, copy, english, updateLanguageLink } = site;
  const org = 'https://github.com/tokenpartyhub/';
  const pages = 'https://tokenpartyhub.github.io/';
  const lang = english ? 'en' : 'zh';
  const tokiRepo = org + 'toki';
  const workbenchRepo = 'https://github.com/Jasonbroker/t3-hub';
  const pd300 = pages + 'solis-300w/';
  const projectData = {
    toki: {
      experiment: t('同一个现场任务，分别用手机和 Toki 交代。哪种方式更快拿到可用的第一稿？',
        'Give the same field assignment by phone and by Toki. Which gets you to a usable draft sooner?'),
      intro: t('影展还有十分钟开场，导演晚到二十分钟。主持人一手拿话筒，一手拿着旧流程单，怎么让电脑上的 AI 赶紧改一稿？',
        'Ten minutes to showtime. The director is twenty minutes late. The host has a mic in one hand and an outdated program in the other. How can the AI at the desk help?'),
      pain: t('传照片、找对话、再讲一遍背景，每换一个应用都在消耗开场前的时间。',
        'Moving a photo between apps, finding a thread and repeating the context all cost time before the show.'),
      decision: t('拍下流程单，按住说变化，松开核对再发送。Mac 本地转写，把照片和口述放在同一条记录里。屏幕可以接收回答卡片，人来决定先放短片还是先看展。',
        'Snap the program, hold to talk and review before sending. The Mac transcribes locally and keeps both inputs together. A card on the device lets the host review the options.'),
      proof: t('原型机已试过拍照、录音、朗读和待答提醒。真实提问出现时，Toki 显示 1，电脑上回答后回到 0。影展是交互设想，机身图为概念设计。',
        'The prototypes captured photos and audio, played speech and showed a real pending question. The count went from 1 to 0 after a reply on the Mac. The festival and enclosure are concepts.'),
      links: [
        [t('硬件与语音技术', 'Hardware & speech'), pages + 'toki-site/engineering.html?lang=' + lang],
        [t('产品主页', 'Product site'), pages + 'toki-site/?lang=' + lang],
        [t('固件与 Mac 端源码', 'Firmware & Mac code'), tokiRepo],
        [t('演示源码', 'Demo source'), org + 'toki-site'],
        [t('实测记录', 'Test log'), org + 'toki-site/blob/main/TESTS.md'],
      ],
    },
    gateway: {
      experiment: t('用同一组请求对比两套路由，同时看花费、首字延迟和失败次数。更便宜的路线会让人等多久？',
        'Replay one set of requests on two routes. How much first-token latency and how many failures come with the cheaper bill?'),
      intro: t('代码助手突然超时，服务商 B 还能用。要让编辑器、脚本和聊天工具都恢复，难道得逐个改地址？',
        'A provider times out while another still works. Should everyone have to reconfigure their editor, scripts and chat apps?'),
      pain: t('每个工具单独接模型，故障时切换慢，事后很难把重试、用量和账单对上。',
        'Scattered settings slow down a failover and make it hard to match retries to usage and cost.'),
      decision: t('用 CLI 启动自托管网关，工具共用一个地址。先检查预算，按模型、协议与优先级选路。同级按输入和输出单价之和排序，超时可切到备用线路，管理台能回看每次尝试。',
        'Run one self-hosted endpoint from the CLI. Check budgets and match model and protocol, then rank by priority. The sum of input and output rates breaks ties. A dashboard traces retries and failover.'),
      proof: t('CLI 已发布到 npm。后端用 TypeScript、Hono 和 SQLite，管理台用 React。可以对照公开的路由测试和请求记录检查选择过程。',
        'The CLI is published on npm. TypeScript, Hono and SQLite power the gateway, with React for the dashboard. The routing tests and request traces make the selection inspectable.'),
      links: [
        [t('查看源码', 'Source code'), org + 'TokenParty'],
        [t('破壳实验室 · 排查 429', 'Inside AI · Trace a 429'), 'inside/?lang='+lang+'#trace-r-09-prompt'],
        [t('路由测试', 'Routing tests'), org + 'TokenParty/tree/main/packages/proxy/test'],
        [t('版本记录', 'Changelog'), org + 'TokenParty/blob/main/CHANGELOG.md'],
      ],
    },
    pebble: {
      experiment: t('把手机通知和桌面小屏交替用两周。从提问到任务恢复能快多少？第二周还会主动用它吗？',
        'Alternate phone notifications and the desk display. How fast do tasks resume, and do people still reach for Pebble in week two?'),
      intro: t('去冲杯咖啡，回来才发现 AI 早就停在「退款算不算进月报？」这一句上。',
        'Back from making coffee, you find your report stalled on one question. Should refunds be deducted from sales?'),
      pain: t('终端里一条追问很容易错过，一直盯着进度又做不了别的事。',
        'One question is easy to miss in a terminal. Watching every step takes your attention away from other work.'),
      decision: t('Mac 面板筛出尚未回答的问题，桌角小屏只在需要人时提醒。默认只读。开启回答后还要核对原题和选项，多题表单和权限审批留在电脑上。',
        'A Mac companion filters for pending questions and signals the desk display. It starts read-only. Optional replies recheck the exact question and choices. Forms and approvals stay on the computer.'),
      proof: t('Mac 面板已读取真实项目，并借 Toki 验证了待答提醒。触屏效果图为概念设计，回答流程通过模拟测试，Pebble 整机触控和回传仍待上板。',
        'The Mac companion has read live projects and triggered an alert on Toki. The render is conceptual. Replies have been simulated. Touch and reply on a complete Pebble still need a hardware test.'),
      links: [
        [t('看 48 秒短片', 'Watch the 48s film'), pages + 't3-pebble/?lang=' + lang + '#film'],
        [t('源码与装配', 'Code & assembly'), org + 't3-pebble'],
        [t('外壳 CAD', 'Enclosure CAD'), org + 't3-pebble/blob/main/case/pebble.py'],
      ],
    },
    workbench: {
      experiment: t('在有扬声器回声的房间里交替回复两台 Mac，记录要重说几次、有没有串到另一条会话。',
        'Reply to two Macs in a room with speaker echo. Count repeats and any replies that reach the wrong thread.'),
      intro: t('双手正在装配零件。书房的 Mac 在问页面布局，工作室的 Mac 在问导出格式。此时说「选第二个」，该回给谁？',
        'Your hands are busy assembling a part. One Mac asks about a layout, another about an export format. Which one should hear “Option two”?'),
      pain: t('如果用最新消息决定回答对象，一条刚到的通知就可能让「横屏双列」变成「导出 STEP」。',
        'Routing by the newest notification could turn a request for two columns into an instruction to export a STEP file.'),
      decision: t('这是基于 T3 Code v0.1.18 的非官方 Android 扩展。先选主机和会话，新消息只更新侧栏。发送前再核对原题和选项。切换会话会取消收音，审批留在原会话。',
        'This unofficial Android extension builds on T3 Code v0.1.18. Pick a Mac and a thread. New alerts stay in the sidebar. The tablet rechecks the question and options before sending. Switching threads cancels listening. Approvals stay in the original thread.'),
      proof: t('早期版本在 vivo Pad 上同时连通两台 Mac，能朗读示例任务。公开版通过了 16 项工作台测试和 Android 前端打包验证。真人说话、平板识别、Mac 收到回复的完整流程仍待实测。',
        'An early build connected a vivo Pad to two Macs and read a sample task aloud. The public release passed 16 workbench tests and an Android bundle check. A spoken reply from the tablet to a real Mac still needs testing.'),
      links: [
        [t('工作台源码', 'Workbench source'), workbenchRepo + '/tree/main/source'],
        [t('构建与测试', 'Build & test'), workbenchRepo + '/blob/main/BUILD.md'],
        [t('设计与实测记录', 'Design & field notes'), org + 'tokenpartyhub.github.io/blob/main/docs/workbench.md' + (english ? '#english' : '')],
        [t('公开需求池', 'Public issue pool'), workbenchRepo + '/issues/1'],
        [t('查看平板截图', 'Tablet screenshot'), 'assets/projects/workbench.png'],
      ],
    },
    solis: {
      experiment: t('让第一次用的人遇到一次模拟降速。只看数字和看到事件解释时，谁能更快找到值得检查的那一路？',
        'Give first-time users a simulated slowdown. Does a timeline with an explanation help them find the port to inspect faster than wattage alone?'),
      intro: t('笔记本、手机、相机都插在桌上。十分钟后要出门，笔记本充电却慢了。是新设备插进来的那一刻开始的吗？',
        'Your laptop, phone and camera are plugged in. You leave in ten minutes and the laptop is charging slowly. Did the drop start when the camera was connected?'),
      pain: t('一个总瓦数看不出各口在做什么。等功率恢复，刚才那次降速的线索也容易消失。',
        'A single wattage hides what each port is doing. When power recovers, the clue to a slowdown can disappear.'),
      decision: t('我们为狼兵电子 PD300W 开发了非官方开源固件 Solis。屏上端口和机身插口一一对应，流向、每轮用电和停充前的读数可以分开查。切到桌充模式，只记录端口。',
        'We built Solis, unofficial open-source firmware for the LBDZ PD300W. The screen mirrors the physical ports, separates power flow from energy history and preserves interruption readings. Desk mode logs ports only.'),
      proof: t('Solis v0.3.0 已发布，经过离线回归，满载仍待实测。AI 桌充是概念演示，ESP32-C3 为选配，目前用于蓝牙连接。联网分析尚未接入固件。',
        'Solis v0.3.0 passed offline regression tests. Full-load tests remain pending. The optional ESP32-C3 currently supports Bluetooth. The AI desk features are concepts, with no Wi-Fi analysis in the release.'),
      links: [
        [t('产品主页', 'Product site'), pd300 + '?lang=' + lang],
        [t('完整仪表盘', 'Full dashboard'), pd300 + 'feature/' + (english ? '?view=meter-home-en' : '')],
        [t('桌充模式', 'Desk mode guide'), pd300 + 'firmware.html#pack'],
        [t('固件源码', 'Firmware source'), org + 'solis-300w'],
        [t('需求池', 'Backlog'), org + 'solis-300w/issues/2'],
      ],
    },
  };

  // Demos use fixed, public examples. They do not call a model, a microphone
  // or a local agent. Only internal action IDs are accepted.
  const action = (key, label, pressed) => `<button class="option" data-action="${key}"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${label}</button>`;
  const choiceRow = (...buttons) => `<div class="choices">${buttons.join('')}</div>`;
  const answer = (title, detail) => `<div class="answer"><strong>${title}</strong><p>${detail}</p></div>`;
  const result = content => `<div class="result" role="status">${content}</div>`;

  function festival(key) {
    const film = key === 'film';
    const delayed = key === 'initial';
    const talk = t('导演分享', 'Director talk');
    const screening = t('短片放映', 'Screening');
    const posters = t('海报展览', 'Poster exhibit');
    const program = delayed ? [talk, screening, posters] : film ? [screening, talk, posters] : [posters, talk, screening];
    const notes = delayed
      ? answer(t('开场倒计时 10 分钟', '10 minutes to go'), t('观众已经入场。选一个开场，看看流程单、主持词和场务通知会怎么改。', 'The audience is here. Choose an opening to update the program, host script and crew note.'))
      : answer(t('主持词草稿', 'Host draft'), film
        ? t('“先来欣赏今天的短片。灯光亮起时，导演会和大家聊聊拍摄的故事。”', '“Enjoy the short film. When the lights come up, our director will take you behind the scenes.”')
        : t('“先去展厅选一张最喜欢的海报吧。两点二十，我们回到放映厅见！”', '“Pick a favorite poster in the gallery. We’ll see you back here at 2:20!”'))
        + answer(t('场务通知草稿', 'Crew draft'), film
          ? t('14:00 关灯放片，14:20 开灯递话筒，展厅延后开放。', 'Lights down at 14:00. Bring up the lights and hand over the mic at 14:20. Open the gallery later.')
          : t('现在开侧门引导观众看展。14:20 备好话筒，放映改到 14:40。', 'Open the side doors for the exhibit. Mic ready at 14:20. Move the film to 14:40.'));
    return `<div class="cinema">
      <div class="poster"><span>13:50　/　${t('周末影展', 'WEEKEND CINEMA')}</span></div>
      <h3>${t('导演晚到 20 分钟，怎么开场？', 'The director is 20 minutes late. What goes first?')}</h3>
      ${choiceRow(action('film', t('先放短片', 'Film first'), film), action('gallery', t('先看展览', 'Exhibit first'), key === 'gallery'))}
    </div>${result(`<div class="schedule">${program.map((label, i) => `<div><time>${['14:00','14:20','14:40'][i]}</time><b>${label}</b></div>`).join('')}</div>${notes}`)}`;
  }

  function router(key) {
    const blocked = key === 'cap';
    const failed = key === 'offline';
    const states = [t('未发送','Not sent'), t('已选中','Selected'), t('超时','Timeout'), t('备用','Standby')];
    const provider = (name, cost, state) => `<div class="provider s${state}"><b>${name}</b><span>${cost}</span><em>${states[state]}</em></div>`;
    const message = blocked
      ? t('本月预算已用完，网关在转发前拦下请求。', 'The monthly budget is exhausted. The gateway stops the call before forwarding it.')
      : failed ? t('A 超时，同一条请求改走备用线路 B。调用方沿用原来的地址。', 'A timed out. The same request goes to B without changing the endpoint in the app.')
        : t('两家优先级相同，A 的输入与输出单价之和更低，优先走 A。', 'Both have equal priority. A has a lower combined input and output rate, so it goes first.');
    return `<div class="route">
      <h3>${t('同一个模型，这次走哪条线路？', 'One model. Which route wins?')}</h3>
      <p>${t('两家供应商使用同一协议和优先级。切换条件，观察请求去向。', 'Two providers share a protocol and priority. Change the conditions to see where the request goes.')}</p>
      ${choiceRow(action('initial', t('正常', 'Normal'), !blocked && !failed), action('offline', t('首选超时', 'Timeout'), failed), action('cap', t('预算用完', 'At cap'), blocked))}
    </div>${result(`<div class="terminal">POST /v1/chat/completions</div>
      ${provider('A', '$1 + $3', blocked ? 0 : failed ? 2 : 1)}
      ${provider('B', '$2 + $4', blocked ? 0 : failed ? 1 : 3)}
      <small>${t('示例单价 · 每百万输入 + 输出 tokens', 'Sample rates per million input + output tokens')}</small>
      <p>${message}</p>`)}`;
  }

  function pebble(key) {
    const deduct = key.endsWith('net');
    const done = key.startsWith('sent-');
    const initial = key === 'initial';
    const choice = deduct ? t('扣除退款', 'Deduct refunds') : t('单独列出', 'Separate refunds');
    const total = deduct ? '¥11,880' : '¥12,800';
    const status = done ? t('已回答 · 月报继续生成', 'Answered · report resumed') : t('1 个问题等你回答', '1 question pending');
    return `<div class="decision">
      <p class="task-status">${status}</p>
      <h3>${t('本月销售额要扣掉退款吗？', 'Subtract refunds from this month’s sales?')}</h3>
      <p>${t('订单合计 ¥12,800，退款 ¥920。', 'Orders total ¥12,800. Refunds total ¥920.')}</p>
      ${done ? choiceRow(action('initial', t('换个答案', 'Try another reply'))) : choiceRow(
        action('net', t('扣除退款', 'Deduct refunds'), deduct), action('gross', t('单独列出', 'Separate refunds'), key === 'gross'))}
      </div>${result(initial ? answer(t('销售月报 · 等待中', 'Monthly report · waiting'), t('点选后可以核对。确认之前，任务会停在原来的问题上。', 'Pick a reply to review. The task waits until you confirm.')) :
        `<p>${t('销售月报', 'Monthly report')} / ${choice}</p>
        <strong class="amount">${total}</strong>
        <p>${deduct ? t('净销售额已扣除 ¥920 退款。','Net sales after ¥920 in refunds.') : t('保留订单总额，另列退款 ¥920。','Gross sales with a separate ¥920 refund line.')}</p>
        ${done ? `<p class="success">${icon('check')} ${t('已回到原任务', 'Returned to the task')}</p>` : choiceRow(action('sent-' + key, t('确认回复', 'Confirm reply')))}`)}`;
  }

  // Keep completed answers with their host even if the two alerts trade places.
  const tasks = [
    [t('书房 · Mac mini', 'Study · Mac mini'), t('首页先适配哪种布局？', 'Which layout comes first?'), t('竖屏单列', 'Portrait'), t('横屏双列', 'Landscape')],
    [t('工作室 · MacBook', 'Studio · MacBook'), t('先导出哪种外壳文件？', 'Which case file should I export first?'), 'STL', 'STEP'],
  ];
  let hostIndex;
  let answered;
  function workbench(key) {
    if (key === 'initial') {
      hostIndex = 0;
      answered = [false, false];
    }
    if (key === 'switch') hostIndex = 1 - hostIndex;
    if (key === 'reply') answered[hostIndex] = true;
    const [host, question, one, two] = tasks[hostIndex];
    const other = tasks[1 - hostIndex];
    const currentDone = answered[hostIndex];
    const otherDone = answered[1 - hostIndex];
    const finished = currentDone && otherDone;
    const hint = finished
      ? answer(t('两个会话都已回答', 'Both questions answered'), t('同一句话，书房收到「横屏双列」，工作室收到「STEP」。工作台每次只听当前选中的会话。', 'Same words, two answers. The study got Landscape and the studio got STEP. Each turn went only to the active thread.'))
      : currentDone
        ? answer(t('已选中', 'Selected') + ' · ' + two, t(`回答只交给${host}。切到另一台再说一次试试。`, `Only ${host} got this reply. Switch Macs and try the same words.`))
        : otherDone
          ? answer(t('已切换会话', 'Thread switched'), t('现在重复刚才那句话，看看这次会选中什么。', 'Repeat the same words. Which option do they pick this time?'))
          : answer(t('另一台也有提问', 'The other Mac has a question'), t('侧栏有新提醒。现在说「选第二个」，哪台电脑会收到？', 'A new alert appeared in the sidebar. Which Mac gets your reply?'));
    return `<div class="desk">
      <p class="task-status">${host}</p><h3>${question}</h3>
      <p>1　${one}　　2　${two}</p>
      ${currentDone
        ? `<p class="answered">${icon('check')} ${two}</p>`
        : choiceRow(action('reply', t('模拟说「选第二个」', 'Simulate “Option two”')))}
      </div>${result(hint + `
      <div class="other-host"><span>${other[0]}</span><b>${other[1]}</b>
      ${otherDone ? `<p class="answered">${icon('check')} ${other[3]}</p>` : ''}
      ${finished
        ? action('initial', t('再玩一次', 'Play again') + ' ' + icon('reset'))
        : action('switch', t('切到这台电脑', 'Switch to this Mac') + ' ' + icon('arrow'))}
      </div>`)}`;
  }

  function solis(key) {
    const screens = [
      ['initial', 'meter-home', t('总览', 'Overview'), t('电池充电功率为 13.4 W', 'The battery is charging at 13.4 W'), t('17 W 是端口输入与输出的差值。左上角单独显示电池端的读数。点「流向」对照三路 USB 的功率。', '17 W is the difference between the port totals. The battery has its own reading at the top left. Open Flow to compare all three USB ports.')],
      ['flow', 'use-live', t('流向', 'Flow'), t('一边充，一边用', 'Charging while in use'), t('C2 输入 100 W。C1 和 C3 分别输出 65 W、18 W，屏幕同时显示电池净充入的功率。', 'C2 takes in 100 W. C1 and C3 deliver 65 W and 18 W. Battery charging power is shown separately.')],
      ['log', 'use-flows', t('记录', 'History'), t('刚才那次，用了多少电？', 'How much energy did that draw?'), t('按端口翻记录。11:05 开始的那次 USB2 输出持续了 4 分 50 秒，累计 2.02 Wh。', 'Check by port. The 11:05 USB2 output session lasted 4 minutes and 50 seconds and delivered 2.02 Wh.')],
      ['trip', 'meter-trip', t('停充', 'Alert'), t('功率突然归零，刚才发生了什么？', 'Why did the power drop to zero?'), t('这是另一个模拟现场。仪表盘保留了停充前的功率变化，并指出异常涉及 C1 和 C2。', 'A separate simulated event shows the power history before the stop and identifies C1 and C2 as the affected ports.')],
    ];
    const screen = screens.find(s => s[0] === key);
    return `<div class="meter"><img src="assets/lab/${screen[1]}.png" alt="PD300W · ${screen[2]}" width="480" height="320"></div>
      <div class="meter-notes">${choiceRow(...screens.map(s => action(s[0], s[2], s === screen)))}
      ${result(answer(screen[3], screen[4]))}</div>`;
  }

  const demos = { toki: festival, gateway: router, pebble, workbench, solis };
  const dialog = $('#project-dialog');
  const content = $('#project-content');
  const cards = $$('.card[data-open]');
  const closeButton = $('#close-project');
  const breadcrumb = $('.dialog-index');
  const summary = document.createElement('span');
  const toOverview = document.createElement('a');
  toOverview.dataset.jump = '';
  toOverview.className = 'to-overview';
  toOverview.hidden = true;
  breadcrumb.append(summary,toOverview);
  function updateTrail() {
    const awayFromTitle = dialog.scrollTop > 95;
    summary.hidden = awayFromTitle;
    toOverview.hidden = !awayFromTitle;
  }
  dialog.addEventListener('scroll',updateTrail,{passive:true});
  const command = 'npx @tokenparty/tokenparty';
  let activeId;
  let opener;
  let film;

  // The regular project and the shareable film link use the same dialog.
  // Keep the visitor's festival choices while switching between the two.
  function createFilm() {
    const path = 'assets/films/toki-' + lang;
    const title = t('准时开场', 'Right on Time');
    const intro = $('.project-intro');
    const demo = $('.demo');
    const toggle = $('#toggle-film');
    const frame = document.createElement('figure');
    frame.id = 'toki-film-panel';
    frame.hidden = true;
    frame.innerHTML = `
      <div class="film-screen">
        <video controls playsinline preload="none" width="1280" height="720"
          aria-label="${title}" aria-describedby="film-story" poster="assets/lab/screening.jpg" hidden>
          <track kind="captions" srclang="zh" label="中文" src="assets/films/toki-zh.vtt">
          <track kind="captions" srclang="en" label="English" src="assets/films/toki-en.vtt">
        </video>
        <button class="film-start" aria-label="${t('播放《准时开场》，52 秒','Play Right on Time, 52 seconds')}">${icon('play')}</button>
      </div>
      <figcaption>
        <strong>${title} <small>0:52</small></strong>
        <div class="film-links">
          <button class="film-quality" hidden></button>
          <a href="${path}.mp4" download>${icon('download')}${t('下载 MP4','Save MP4')}</a>
          <a href="${pages}toki-site/assets/toki-${lang}.mp4" target="_blank" rel="noopener">${t('原画','Original')}${icon('external')}</a>
        </div>
      </figcaption>
      <div class="film-feedback"><span role="status"></span><button class="film-retry" hidden>${t('重新播放','Try again')}</button></div>
      <p class="sr" id="film-story">${t('概念短片。导演晚到，影展负责人用 Toki 拍下流程单，选择先放短片。电脑上的 AI 随之更新主持词和场务消息，影展准时开场。','Concept film. The director is late. The organizer photographs the schedule and chooses to show the film first. The AI updates the script and crew notes so the festival can start on time.')}</p>`;
    demo.before(frame);
    const video = frame.querySelector('video');
    const start = frame.querySelector('.film-start');
    const quality = frame.querySelector('.film-quality');
    const status = frame.querySelector('[role=status]');
    const retry = frame.querySelector('.film-retry');
    const mp4 = video.canPlayType('video/mp4; codecs="avc1.4d401f, mp4a.40.2"');
    const webm = video.canPlayType('video/webm; codecs="vp9, opus"');
    const limited = navigator.connection?.saveData || ['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
    const preferred = webm && (!mp4 || limited) ? 'webm' : 'mp4';
    let format = preferred;
    let request = 0;
    let timer;
    let resumeAt = 0;
    let autoSaver = false;
    let paused = false;

    function message(text = '') {
      clearTimeout(timer);
      status.textContent = text;
    }
    function waiting() {
      if (frame.hidden || !video.hasAttribute('src') || video.error || !retry.hidden) return;
      const ticket = request;
      message(t('正在加载短片…', 'Loading film…'));
      timer = setTimeout(() => {
        if (ticket !== request || frame.hidden || video.paused || video.ended || video.error) return;
        if (!video.seeking && video.readyState >= video.HAVE_FUTURE_DATA) return message();
        // A seek can hang on a byte-range request without raising a media error.
        // Only drop down once. Respect a viewer who explicitly chose HD.
        if (autoSaver) {
          play('webm', position(), 'fallback');
          return;
        }
        message(t('网络较慢，可以重试或下载 MP4。', 'Slow connection. Retry or save the MP4.'));
        retry.hidden = false;
      }, 8000);
    }
    function position() {
      // While a replacement source is fetching metadata some engines report 0.
      return video.ended ? 0 : video.currentTime || resumeAt;
    }
    function labelQuality() {
      quality.hidden = !mp4 || !webm;
      quality.textContent = format === 'mp4' ? t('切换流畅版','Data saver') : t('切换高清版','Use HD');
    }
    function play(next = preferred, at = 0, origin = 'start') {
      const ticket = ++request;
      format = next;
      resumeAt = at;
      paused = false;
      autoSaver = origin === 'start' && format === 'mp4' && !!webm;
      labelQuality();
      retry.hidden = start.hidden = true;
      video.hidden = false;
      // The play promise and the error event can both report the same failure.
      function failed() {
        if (ticket !== request || frame.hidden) return;
        if (!paused && origin !== 'fallback' && mp4 && webm) {
          play(format === 'mp4' ? 'webm' : 'mp4', position(), 'fallback');
          return;
        }
        resumeAt = position();
        ++request;
        message(t('短片未能加载，请重试或打开原画。', 'The film could not load. Try again or open the original.'));
        retry.hidden = false;
      }
      video.onerror = failed;
      video.src = path + '.' + format;
      if (at) video.currentTime = at;
      waiting();
      video.play().catch(error => {
        if (ticket !== request || error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') {
          message(t('请点播放器上的播放键继续。', 'Press play in the player to continue.'));
        } else failed();
      });
      if (origin !== 'fallback') video.focus({preventScroll:true});
    }
    function stop() {
      ++request;
      resumeAt = 0;
      autoSaver = false;
      video.onerror = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
      message();
      start.hidden = false;
      retry.hidden = video.hidden = true;
    }
    function show(visible) {
      if (!visible && !frame.hidden) stop();
      frame.hidden = !visible;
      intro.hidden = demo.hidden = visible;
      toggle.innerHTML = visible
        ? icon('gamepad') + t('互动试玩', 'Try the demo')
        : icon('play') + t('播放短片', 'Play film') + ' <small>0:52</small>';
      toggle.setAttribute('aria-expanded', String(visible));
      labelQuality();
    }
    video.addEventListener('play', () => { paused = false });
    video.addEventListener('waiting', waiting);
    video.addEventListener('seeking', () => {
      if (!video.paused) waiting();
    });
    for (const event of ['playing','seeked','pause','ended']) video.addEventListener(event, () => {
      if (video.error || (event === 'pause' && !video.paused)) return;
      if (event === 'playing' && video.seeking) return;
      if (event === 'seeked' && !video.paused && video.readyState < video.HAVE_FUTURE_DATA) return;
      if (event === 'pause') paused = true;
      else resumeAt = 0;
      retry.hidden = true;
      message();
    });
    start.addEventListener('click', () => play());
    retry.addEventListener('click', () => play(preferred, position()));
    quality.addEventListener('click', () => play(format === 'mp4' ? 'webm' : 'mp4', position(), 'manual'));
    toggle.addEventListener('click', () => {
      const opening = frame.hidden;
      history.replaceState(history.state, '', opening ? '#toki-film' : '#toki');
      route();
      // Stay in the button's user gesture. A pasted link never starts audio.
      if (opening) play();
      dialog.scrollTop = 0;
    });
    return {show, stop};
  }

  function drawDemo(key = 'initial') {
    const demo = $('#sample');
    const oldFocus = demo.contains(document.activeElement);
    demo.innerHTML = demos[activeId](key);
    if (oldFocus) {
      const selected = demo.querySelector(`[data-action="${key}"]`) ?? demo.querySelector('button');
      selected?.focus({ preventScroll: true });
    }
  }

  function openProject(id) {
    film?.stop();
    film = undefined;
    const data = projectData[id];
    const card = cards.find(el => el.dataset.open === id);
    const number = String(cards.indexOf(card) + 1).padStart(2, '0');
    const category = card.querySelector('.tag').textContent;
    const name = card.querySelector('h3').textContent;
    const evidence = card.nextElementSibling.querySelector('span').textContent;
    const poolId = {solis:'pd',workbench:'hub'}[id] || id;
    const board = new URL(document.querySelector('[data-tab="board"]').href);
    board.hash = 'project/'+poolId+'/all';
    activeId = id;
    summary.textContent = `${number} / 05　·　${category}　·　${evidence}`;
    toOverview.href = '#' + id;
    toOverview.innerHTML = icon('down') + name;
    toOverview.setAttribute('aria-label',name + t(' · 回到项目介绍',' · Back to overview'));
    content.innerHTML = `
      <div class="project-heading">
        <h2 id="project-title" tabindex="-1">${name}</h2>
        ${id === 'toki' ? '<button id="toggle-film" class="button solid" aria-controls="toki-film-panel"></button>' : ''}
      </div>
      <div class="project-intro">
        <p><strong>${t('为什么做','Why we built it')}</strong>${data.intro}</p>
        <p><strong>${t('痛点','The friction')}</strong>${data.pain}</p>
        <div class="shortcuts">
          <a href="#${id}-architecture" data-jump>${t('看架构图','Architecture')}${icon('down')}</a>
          <a class="project-board" href="${board.href}">${t('项目进度','Project progress')}${icon('arrow')}</a>
          ${id === 'workbench' ? `<a href="${data.links[0][1]}" target="_blank" rel="noopener">${t('查看源码','Source code')}${icon('external')}</a>` : ''}
          ${id === 'solis' ? `<a href="${data.links[0][1]}" target="_blank" rel="noopener">${t('产品主页','Product site')}${icon('external')}</a><a href="#pd300w-desk" data-jump>${t('试试 AI 桌充','Try desk concepts')}${icon('down')}</a>` : ''}
          ${id === 'toki' ? `<a href="${data.links[0][1]}" target="_blank" rel="noopener">${t('硬件与语音技术','Hardware & speech')}${icon('external')}</a>
            <a href="${tokiRepo}" target="_blank" rel="noopener">${t('项目源码','Source code')}${icon('external')}</a>
            <a href="#lab">${t('像素工坊','Pixel studio')}${icon('gamepad')}</a>` : ''}
        </div>
      </div>
      <section class="demo" data-name="${id}" aria-label="${t('互动示例', 'Interactive example')}">
        <div class="demo-head"><span>${icon('gamepad')}${t('本地模拟', 'Local simulation')}</span>
          <button data-action="initial" class="reset-demo">${icon('reset')}${t('重置','Reset')}</button>
        </div>
        <div id="sample"></div>
      </section>
      ${id === 'gateway' ? `<div class="command"><code>${command}</code><button data-copy>${icon('copy')}${t('复制命令','Copy')}</button></div>` : ''}
      <div class="notes">
        <section><h3>${t('怎么解决', 'How it works')}</h3><p>${data.decision}</p></section>
        <section><h3>${t('验证到哪了', 'What we tested')}</h3><p>${data.proof}</p></section>
      </div>
      ${projectArchitecture.render(id)}
      ${id === 'solis' ? deskCharger.shell() : ''}
      <p class="experiment"><b>${t('下一次想试', 'Next experiment')}</b>${data.experiment}</p>
      <div class="resources">${data.links.map(([title, url], i) => `<a class="${i ? 'text-link' : 'button solid'}" href="${url}" target="_blank" rel="noopener">${title}${icon('external')}</a>`).join('')}</div>`;
    drawDemo();
    if (id === 'toki') film = createFilm();
    if (id === 'solis') deskCharger.draw($('.desk-lab'));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    document.title = name + ' · TokenParty';
  }

  const pageTitle = document.title;
  function route(keepFocus = false) {
    const hash = location.hash.slice(1);
    const sequence = /^([a-z0-9]+)-trace-([a-z]+)$/.exec(hash);
    const architecture = sequence || hash.endsWith('-architecture');
    const desk = hash === 'pd300w-desk';
    const project = sequence?.[1] || (architecture ? hash.slice(0, -'-architecture'.length) : hash);
    const id = hash === 'toki-film' ? 'toki' : (desk || project === 'pd300w') ? 'solis' : project;
    if (Object.hasOwn(projectData, id)) {
      if (id !== activeId) openProject(id);
      film?.show(hash === 'toki-film');
      projectArchitecture.show($('.blueprint'),id,sequence?.[2]);
      if (architecture || desk) {
        const target = desk ? $('.desk-lab') : $('.blueprint');
        if (!keepFocus) target.focus({preventScroll:true});
        dialog.scrollTop += target.getBoundingClientRect().top - $('.dialog-bar').getBoundingClientRect().bottom - 15;
      } else {
        dialog.scrollTop = 0;
      }
      updateTrail();
    } else if (dialog.open) {
      film?.stop();
      film = undefined;
      dialog.close();
      document.title = pageTitle;
      activeId = undefined;
      if (hash === 'lab') {
        $('#lab').scrollIntoView();
        $('#lab-title').setAttribute('tabindex','-1');
        $('#lab-title').focus({preventScroll:true});
      } else opener?.focus({preventScroll: true});
      opener = undefined;
    }
    updateLanguageLink();
  }

  function closeProject() {
    if (history.state?.galleryOverlay) {
      history.back();
    } else {
      history.replaceState(null, '', '#projects');
      route();
      $('#projects').scrollIntoView();
      $('.card')?.focus({preventScroll: true});
    }
  }

  for (const trigger of $$('[data-open]')) {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.href = '#' + trigger.dataset.open;
    trigger.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = trigger;
      history.pushState({galleryOverlay:true}, '', trigger.hash);
      route();
    });
  }
  $('#share-project').addEventListener('click', () => copy(location.href, t('作品链接已复制','Project link copied')));
  closeButton.addEventListener('click', closeProject);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeProject();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeProject();
    }
    const jump = event.target.closest('[data-jump]');
    if (jump && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      history.replaceState(history.state, '', jump.hash);
      route();
      if (jump === toOverview) $('#project-title').focus({preventScroll:true});
      return;
    }
    const button = event.target.closest('button');
    if (button?.hasAttribute('data-view')) {
      const view = button.dataset.view;
      history.replaceState(history.state, '', '#' + activeId + (view === 'diagram' ? '-architecture' : '-trace-' + view));
      route(true);
    }
    if (button?.hasAttribute('data-step')) projectTraces.select(activeId,button);
    if (button?.hasAttribute('data-node')) projectArchitecture.select(activeId,button);
    if (button?.matches('[data-case], [data-desk]')) deskCharger.draw($('.desk-lab'),button);
    if (button?.dataset.action) drawDemo(button.dataset.action);
    if (button?.hasAttribute('data-copy')) copy(command, t('启动命令已复制', 'Command copied'));
  });
  window.addEventListener('hashchange', () => route());
  route();
})();
