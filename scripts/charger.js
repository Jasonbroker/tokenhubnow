'use strict';

// A self-contained tabletop concept. All readings use a fixed, local example.
// No device discovery, monitoring, model requests or power controls.
const deskCharger = (() => {
  const { t } = site;
  const scenarios = [
    ['slow', t('为什么变慢','Explain a drop')],
    ['pack', t('出门倒计时','Ready to go?')],
    ['focus', t('安静提醒','Quiet alerts')],
  ];
  const devices = [t('笔记本','Laptop'), t('手机','Phone'), t('相机','Camera')];
  const state = {scenario:'slow', camera:true, minutes:10, signal:'focus'};
  function shell() {
    Object.assign(state,{scenario:'slow', camera:true, minutes:10, signal:'focus'});
    return `<section class="desk-lab" id="pd300w-desk" tabindex="-1" aria-labelledby="desk-title">
      <p class="eyebrow"><span class="led"></span> ${t('概念试验 · 未接入固件','CONCEPT · NOT IN THE FIRMWARE')}</p>
      <h3 id="desk-title">${t('让桌充多回答三个问题','Three questions for a desk charger')}</h3>
      <p>${t('用模拟读数试试联网后的桌充。设备名称由人标记，网页不会连接充电器或调整功率。','Try a connected desk charger with simulated data and user-assigned device names. This page never connects to hardware or changes power.')}</p>
      <div class="use-cases" role="group" aria-label="${t('选择桌充构想','Choose a desk concept')}">
      ${scenarios.map(([key,label])=>`<button data-case="${key}" aria-pressed="${key === 'slow'}">${label}</button>`).join('')}
      </div>
      <div class="desk-sim"><div class="instrument"></div><div class="desk-explanation"><div class="outcome" role="status"></div><div class="desk-controls"></div></div></div>
    </section>`;
  }
  const row = (i,value,fraction,caption='') => `<div class="socket">
    <span>C${i+1}</span><b>${devices[i]}</b><strong>${value}</strong>
    <div class="gauge"><i style="width:${Math.max(0,Math.min(100,fraction*100))}%"></i></div>
    ${caption ? `<small>${caption}</small>` : ''}
  </div>`;
  const screen = (label,summary,body) => `<div class="instrument-top"><b>${label}</b><span>${summary}</span></div>${body}`;
  const action = (key,label,active) => `<button data-desk="${key}"${active === undefined ? '' : ` aria-pressed="${active}"`}>${label}</button>`;
  const result = (heading,body) => `<strong>${heading}</strong><p>${body}</p>`;

  function slow() {
    const watts = state.camera ? [42,12,18] : [65,12,0];
    return [
      screen(t('端口功率','OUTPUT'),state.camera ? '14:09' : '14:08',
        watts.map((w,i)=>row(i,w+' W',w/65)).join('')),
      state.camera ? result(t('C1 在接入相机时从 65 W 降到 42 W','C1 fell from 65 W to 42 W as the camera connected'),
        t('手机保持 12 W。先看 C1 降速前后的协商记录，再用相同负载复测。时间重合还不足以认定原因。','The phone stayed at 12 W. Check C1’s power negotiation around the drop and repeat with the same load. Timing alone cannot establish a cause.'))
        : result(t('一分钟前，笔记本独占大部分功率','One minute earlier, the laptop drew most of the power'),
          t('此时只有两台设备。接入相机，观察第三路开启时，原有两路的功率怎样变化。','Only two devices are connected. Add the camera and compare the other two ports.')),
      action('camera',state.camera ? t('回看接入前','Before connection') : t('接入相机','Connect camera')),
    ];
  }
  function pack() {
    // Per-port delivered energy targets are not battery percentages.
    const goals = [[12,20,24],[5.5,7,12],[2,4,6]];
    const estimate = goals.map(([delivered,goal,power])=>[delivered + power * state.minutes / 60, goal]);
    const short = estimate.map(([wh,goal],i)=>wh < goal ? devices[i] : '').filter(Boolean);
    const label = state.minutes + t(' 分钟后',' min');
    return [
      screen(t('预计送出 / 目标','EST. / TARGET'),label,
        estimate.map(([wh,goal],i)=>row(i,wh.toFixed(1)+' / '+goal+' Wh',wh/goal)).join('')),
      result(short.length ? t(short.join('、')+' 还差一点',short.join(' & ')+' below target') : t('三台都能达到目标','All three are on track'),
        t('按当前 24、12、6 W 估算，已送出电量加上功率乘剩余时间。目标由你设定。变速后重新估算，无法据此得知设备的电池百分比。','Add delivered energy to power × time at 24, 12 and 6 W. You set the Wh targets. Recalculate as power changes. These figures cannot tell you battery percentages.')),
      [5,10,20].map(n=>action(String(n),n+t(' 分钟',' min'),state.minutes===n)).join(''),
    ];
  }
  function focus() {
    const [symbol,label,headline,explanation] = {
      focus:['···',t('专注到 15:00','Focus until 15:00'),t('有问题也先别打扰','Save the alert for later'),
        t('Mac 只传待答数量。专注期间照常显示功率，结束后重新核对还有几题，避免重复提醒。','The Mac shares a count only. Keep wattage in view during focus time, then recheck how many questions remain.')],
      open:['01',t('等你确认','Pending question'),t('一条仍需回答的问题','One decision is still pending'),
        t('只亮一次提示，屏幕不显示题目内容。回到 Mac 或 Pebble 作答，下一次同步时清除计数。','Show one quiet cue without exposing the question. Answer on the Mac or Pebble and clear the count on the next sync.')],
      offline:['—',t('连接已过期','Stale connection'),t('断线就撤掉旧提醒','Clear the stale alert'),
        t('心跳过期时停止展示待答数，保留本地功率。重新连接后读取最新状态，不把断线解释成已答完。','When the heartbeat expires, hide the count and keep the local meter running. Refresh on reconnect. A lost connection tells us nothing about completion.')],
    }[state.signal];
    return [
      screen(t('桌面状态','DESK STATUS'),'C1 · 42 W',`<div class="signal-count"><b>${symbol}</b><span>${label}</span></div>`),
      result(headline,explanation),
      [['focus',t('专注','Focus')],['open',t('结束专注','Resume')],['offline',t('断网','Offline')]].map(([id,name])=>action(id,name,id===state.signal)).join(''),
    ];
  }
  function draw(section, target) {
    const change = target?.dataset.desk;
    const select = target?.dataset.case;
    if (select) state.scenario = select;
    if (change === 'camera') state.camera = !state.camera;
    if (change && state.scenario === 'pack') state.minutes = Number(change);
    if (change && state.scenario === 'focus') state.signal = change;
    const [instrument,outcome,controls] = ({slow,pack,focus})[state.scenario]();
    section.querySelectorAll('[data-case]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.case===state.scenario)));
    section.querySelector('.instrument').innerHTML = instrument;
    section.querySelector('.outcome').innerHTML = outcome;
    section.querySelector('.desk-controls').innerHTML = controls;
    if (change) section.querySelector(`[data-desk="${change}"]`)?.focus({preventScroll:true});
  }
  return {shell,draw};
})();
