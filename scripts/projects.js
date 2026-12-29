'use strict';

(() => {
  const { $, $$, icon, t, copy, english, updateLanguageLink } = site;
  const org = 'https://github.com/tokenpartyhub/';
  const pages = 'https://tokenpartyhub.github.io/';
  const personal = 'https://github.com/Jasonbroker/';
  const lang = english ? 'en' : 'zh';
  const projectData = {
    toki: {
      experiment: t('同一个现场任务，分别用手机和 Toki 交代。哪种方式更快拿到可用的第一稿？',
        'Give the same field assignment by phone and by Toki. Which gets you to a usable draft sooner?'),
      intro: t('拍一张现场照片，按住说出变化。Toki 把照片和口述放进同一条记录，电脑上的 AI 拿到上下文，你来做关键决定。',
        'Snap a photo and describe what changed. Toki keeps the photo and your words together so the AI at your desk has the context and you make the call.'),
      decision: t('在现场，主持人手里可能还拿着话筒。我们把拍照、说话和发送前的预览留在手上，转写和模型连接交给 Mac。',
        'An event host may already have a mic in one hand. The device handles capture and preview. The Mac does the transcription and connects to the model.'),
      proof: t('原型机已试过拍照、录音、朗读和待答提醒。真实提问出现时，Toki 显示 1，电脑上回答后回到 0。影展是交互设想，机身图为概念设计。',
        'The prototypes captured photos and audio, played speech and showed a real pending question. The count went from 1 to 0 after a reply on the Mac. The festival and enclosure are concepts.'),
      links: [
        [t('产品主页', 'Product site'), pages + 'toki-site/?lang=' + lang],
        [t('演示源码', 'Demo source'), org + 'toki-site'],
        [t('实测记录', 'Test log'), org + 'toki-site/blob/main/TESTS.md'],
      ],
    },
    gateway: {
      experiment: t('用同一组请求对比两套路由，同时看花费、首字延迟和失败次数。更便宜的路线会让人等多久？',
        'Replay one set of requests on two routes. How much first-token latency and how many failures come with the cheaper bill?'),
      intro: t('开发工具越接越多，切换供应商、核对用量就成了重复劳动。用 CLI 启动一个自托管网关，在网页里配路由、看请求、给每个人设预算。',
        'As more tools start calling models, provider settings and bills scatter. Start one self-hosted gateway from the CLI. Route traffic, inspect calls and set per-user budgets on the web.'),
      decision: t('同一模型先按接口协议匹配，再看配置的优先级。同一优先级下，用输入和输出单价之和排序。失败后可沿备用线路重试，路由记录保留每次尝试。',
        'For a given model the endpoint and provider protocols must match. Priority takes precedence, with the sum of input and output rates breaking ties. A route trace records retries.'),
      proof: t('CLI 已发布到 npm。后端用 TypeScript、Hono 和 SQLite，管理台用 React。可以对照公开的路由测试和请求记录检查选择过程。',
        'The CLI is published on npm. TypeScript, Hono and SQLite power the gateway, with React for the dashboard. The routing tests and request traces make the selection inspectable.'),
      links: [
        [t('查看源码', 'Source code'), org + 'TokenParty'],
        [t('路由测试', 'Routing tests'), org + 'TokenParty/tree/main/packages/proxy/test'],
        [t('版本记录', 'Changelog'), org + 'TokenParty/blob/main/CHANGELOG.md'],
      ],
    },
    pebble: {
      experiment: t('把手机通知和桌面小屏交替用两周。从提问到任务恢复能快多少？第二周还会主动用它吗？',
        'Alternate phone notifications and the desk display. How fast do tasks resume, and do people still reach for Pebble in week two?'),
      intro: t('去冲杯咖啡，回来才发现月报早就停在一个问题上。Pebble 想把等你判断的那一题放到桌角，答完就能继续手头的事。',
        'You get back from making coffee and find your sales report stalled on one question. Pebble puts that decision on a small desk display so you can answer it and move on.'),
      decision: t('面板默认只读。开启发送后，单个问题也要核对原文与选项才发回原会话。多题表单和权限审批留在电脑上。',
        'The companion is read-only by default. When sending is enabled, you check a single question and its options before replying. Forms and permission requests stay on the computer.'),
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
      intro: t('两台 Mac 同时跑任务，手上还在装外壳。把 Android 平板横放，选中一个会话，听它读完问题，再说一句话接着做。这是基于 T3 Code 的非官方工作台模式。',
        'Two Macs are running tasks and your hands are busy with an enclosure. Dock an Android tablet, pick a thread and talk back after the prompt. This is an independent, unofficial mode for T3 Code.'),
      decision: t('连续对话绑定主机和会话。另一台电脑的动态留在侧栏，不会抢走当前回答。切换会话、锁屏或断线会取消收音，审批必须回到原对话。',
        'A voice turn is bound to one computer and thread. Other alerts stay in the sidebar. Switching threads, locking the screen or losing the connection ends listening. Approvals stay in the original thread.'),
      proof: t('在 vivo Pad 上验证了双机在线、前台常亮和示例任务的朗读。连续对话版做过 26 个模拟交互场景，平板远场收音和真实会话往返仍待实测。',
        'A vivo Pad showed both Macs online, stayed awake in the foreground and read a sample task aloud. The new voice loop has 26 simulated scenarios. Far-field speech and a live round trip still need testing.'),
      links: [
        [t('设计与实测记录', 'Build notes'), personal + 'tokenhubnow/blob/main/docs/workbench.md'],
        [t('查看平板截图', 'Tablet screenshot'), 'assets/projects/workbench.png'],
      ],
    },
    solis: {
      experiment: t('不看说明书，第一次用的人能在十秒内指出哪个口在供电、哪个口在用电吗？',
        'Can someone new to the device identify the input and output ports in ten seconds without a manual?'),
      intro: t('输入 100 W，输出 83 W，电池就以 17 W 充电吗？Solis 在一张能量流图上同时显示三路 USB 和电池的实时功率。轻触端口，还能回看每次充放电的时长、峰值功率和累计电量。',
        'With 100 W coming in and 83 W going out, is the battery charging at 17 W? Solis maps live readings from all three USB ports and the battery on one screen. Tap a port to review the duration, peak power and energy transferred for each session.'),
      decision: t('基于狼兵电子 PD300W 模块，我们开发了非官方 Solis 固件，并设计了 3D 打印外壳。480 × 320 触屏上的端口顺序与机身接口一致，顺着手边的线就能找到对应读数。',
        'We built custom firmware and a 3D-printed enclosure for the LBDZ PD300W module. The 480 × 320 touchscreen mirrors the physical port layout so you can match each cable to its reading at a glance. Solis is an independent project.'),
      proof: t('实拍展示橙白外壳和早期界面。Solis v0.3.0 已发布，仪表盘示例取自 LVGL 模拟器。该版本做过离线回归，尚未验证满载表现。',
        'The photo shows the orange and white case with an earlier UI. Solis v0.3.0 is released. These screens come from its LVGL simulator. Offline regression tests are complete but full-load testing is pending.'),
      links: [
        [t('完整仪表盘', 'Full dashboard'), 'https://jasonbroker.github.io/LBDZ-300w/feature/'],
        [t('外壳与装配', 'Printable case'), 'https://jasonbroker.github.io/LBDZ-300w/#case'],
        [t('固件源码', 'Firmware source'), personal + 'solis-300w'],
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
    return `<div class="meter"><img src="assets/lab/${screen[1]}.png" alt="Solis · ${screen[2]}" width="480" height="320"></div>
      <div class="meter-notes">${choiceRow(...screens.map(s => action(s[0], s[2], s === screen)))}
      ${result(answer(screen[3], screen[4]))}</div>`;
  }

  const demos = { toki: festival, gateway: router, pebble, workbench, solis };
  const dialog = $('#project-dialog');
  const content = $('#project-content');
  const cards = $$('.card[data-open]');
  const closeButton = $('#close-project');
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

    function message(text = '') {
      clearTimeout(timer);
      status.textContent = text;
    }
    function waiting() {
      message(t('正在加载短片…', 'Loading film…'));
      timer = setTimeout(() => message(t('网络较慢，可下载 MP4 后观看。', 'Slow connection. You can download the MP4 instead.')), 8000);
    }
    function labelQuality() {
      quality.hidden = !mp4 || !webm;
      quality.textContent = format === 'mp4' ? t('切换流畅版','Data saver') : t('切换高清版','Use HD');
    }
    function play(next = preferred, position = 0, canSwitch = true) {
      const ticket = ++request;
      format = next;
      labelQuality();
      retry.hidden = start.hidden = true;
      video.hidden = false;
      waiting();
      // The play promise and the error event can both report the same failure.
      function failed() {
        if (ticket !== request || frame.hidden) return;
        if (canSwitch && mp4 && webm) {
          play(format === 'mp4' ? 'webm' : 'mp4', video.currentTime || position, false);
          return;
        }
        ++request;
        message(t('短片未能加载，请重试或打开原画。', 'The film could not load. Try again or open the original.'));
        retry.hidden = false;
      }
      video.onerror = failed;
      video.src = path + '.' + format;
      if (position) video.currentTime = position;
      video.play().catch(error => {
        if (ticket !== request || error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') {
          message(t('请点播放器上的播放键继续。', 'Press play in the player to continue.'));
        } else failed();
      });
      video.focus({preventScroll:true});
    }
    function stop() {
      ++request;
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
    video.addEventListener('waiting', waiting);
    for (const event of ['playing','pause','ended']) video.addEventListener(event, () => {
      if (retry.hidden && !video.error) message();
    });
    start.addEventListener('click', () => play());
    retry.addEventListener('click', () => play());
    quality.addEventListener('click', () => play(format === 'mp4' ? 'webm' : 'mp4', video.ended ? 0 : video.currentTime));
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
    activeId = id;
    $('.dialog-index').textContent = `${number} / 05　·　${category}　·　${evidence}`;
    content.innerHTML = `
      <div class="project-heading">
        <h2 id="project-title">${name}</h2>
        ${id === 'toki' ? '<button id="toggle-film" class="button solid" aria-controls="toki-film-panel"></button>' : ''}
      </div>
      <p class="project-intro">${data.intro}</p>
      <section class="demo" data-name="${id}" aria-label="${t('互动示例', 'Interactive example')}">
        <div class="demo-head"><span>${icon('gamepad')}${t('本地模拟', 'Local simulation')}</span>
          <button data-action="initial" class="reset-demo">${icon('reset')}${t('重置','Reset')}</button>
        </div>
        <div id="sample"></div>
      </section>
      ${id === 'gateway' ? `<div class="command"><code>${command}</code><button data-copy>${icon('copy')}${t('复制命令','Copy')}</button></div>` : ''}
      <div class="notes">
        <section><h3>${t('设计取舍', 'Design choice')}</h3><p>${data.decision}</p></section>
        <section><h3>${t('验证到哪了', 'What we tested')}</h3><p>${data.proof}</p></section>
      </div>
      <p class="experiment"><b>${t('下一次想试', 'Next experiment')}</b>${data.experiment}</p>
      <div class="resources">${data.links.map(([title, url], i) => `<a class="${i ? 'text-link' : 'button solid'}" href="${url}" target="_blank" rel="noopener">${title}${icon('external')}</a>`).join('')}</div>`;
    drawDemo();
    if (id === 'toki') film = createFilm();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    document.title = name + ' · TokenParty';
  }

  const pageTitle = document.title;
  function route() {
    const hash = location.hash.slice(1);
    const id = hash === 'toki-film' ? 'toki' : hash;
    if (Object.hasOwn(projectData, id)) {
      if (id !== activeId) openProject(id);
      film?.show(hash === 'toki-film');
    } else if (dialog.open) {
      film?.stop();
      film = undefined;
      dialog.close();
      document.title = pageTitle;
      activeId = undefined;
      opener?.focus({preventScroll: true});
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
    const button = event.target.closest('button');
    if (button?.dataset.action) drawDemo(button.dataset.action);
    if (button?.hasAttribute('data-copy')) copy(command, t('启动命令已复制', 'Command copied'));
  });
  window.addEventListener('hashchange', route);
  route();
})();
