'use strict';

const traces = require('../tools/gateway-429/traces.json');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const code = readFileSync(join(__dirname,'../tools/gateway-429/server.py'),'utf8');
const tool = code.match(/@demo\.tool\([^]*?(?=\n\n\nif __name__)/)?.[0];
if (!tool) throw new Error('Update the Inside AI excerpt for the new tool definition.');

// Only the lab is built in. Authored walkthroughs use the independent set of
// bilingual Markdown files in content/inside and its own publication list.
module.exports = ({icon,marker,escape,repo,entries,labs,labNames,renderTechnical,protocol}) => {
  const source = repo+'/tree/main/tools/gateway-429';
  const phases = ['Prompt','Agent','MCP','Skill'];
  const cases = ['r-09','r-10','missing'];
  const query = (id,t)=> id==='missing' ? t('刚才碰到 429 了，要再发一次吗？','I saw a 429. Should I retry?') :
    t('请求 '+id+' 的日志里有个 429，要再发一次吗？','Request '+id+' has a 429 in the log. Should I retry?');

  function panels(id,t) {
    const row=traces[id];
    const missing=!row;
    const ok=row?.final_status===200;
    const prompt=t(
      '先核对请求编号。缺编号就问我。\n分别检查每次上游尝试和最终状态。\n说清楚证据和下一步。不要重发。',
      'Ask for a request ID if it is missing.\nCheck each attempt and the final status.\nExplain the evidence and next step.\nDo not replay the request.');
    const plan=missing ? t('没有编号，停下来追问','No ID? Ask before calling') : t('查这一条，别把请求再跑一遍','Look it up without replaying it');
    const call=missing ? t('这一步没有调用工具','No tool call was made') : t('工具返回了哪些证据？','What evidence came back?');
    const advice=missing ? t('先拿到请求编号，再判断。','Get the missing ID first.') :
      ok ? t('B 已经成功，别重复发送。','B succeeded. Do not replay it.') :
        t('先查月预算，换上游也没用。','Check the budget before switching providers.');
    const lesson=missing ? t('没有记录，无法判断上游有没有收到请求。追问编号就好，没必要收集密钥或聊天原文。','Without a matching trace, we cannot tell if a provider received the request. Ask for the ID and leave credentials and prompts out.') :
      ok ? t('A 的 429 是中间结果。B 已返回 200，用户的请求成功了。再发一次可能重复执行，也可能多付一次钱。','A’s 429 is an intermediate event. B returned 200 and the client got a response. A replay could duplicate work or cost.') :
        t('系统已记账 10，月上限也是 10。这条记录明确写着预算用尽，上游尝试列表为空。换服务商不能改变这个本地检查。','Recorded spend and the cap are both 10. The trace reports a local budget error with an empty attempt list. A different provider would face the same check.');
    const rpc = row ? [
      'tools/call',
      '{ "name": "get_route_trace",','  "arguments": { "request_id": "'+id+'" } }','',
      'structuredContent',
      '{ "request_id": "'+id+'", "spent": '+row.spent+', "cap": '+row.cap+',',
      '  "attempts": '+(ok ? '[\n'+row.attempts.map(a=>'    { "provider": "'+a.provider+'", "status": '+a.status+' }').join(',\n')+'\n  ]' : '[]')+',',
      '  "final_status": '+row.final_status+',',
      '  "error": '+JSON.stringify(row.error)+' }',
    ].join('\n') : 'tool_calls = 0\ntrace = null\n\n'+t('没有记录 ≠ 上游尝试为零','No trace ≠ zero attempts');
    const parts = [
      [t('先约定它能做什么','Set the limits first'),
        t('用户问的是「要不要重试」。把这句话直接交给能执行操作的助手，可能多发一次请求。先限定为查记录，再约定证据不够时怎么办。','The user asked for advice. An action-capable assistant might submit the request again. Limit it to a lookup and tell it what to do when evidence is missing.'),
        t('指令示例','Example prompt'),prompt],
      [plan,missing ?
        t('缺少定位这次请求的关键信息。让 Agent 在调用工具之前就停下来，问清是哪一条。','The agent needs a way to identify this request. It pauses here to ask which request the user means.') :
        t('工具清单里有一个只读查询。Agent 只传请求编号，拿到记录后，再分开检查最终响应和中途的尝试。','The tool list includes a read-only lookup. The agent passes one request ID and uses the returned record to compare attempts with the final response.'),
        t('决策伪代码','Decision pseudocode'),
        missing ? 'request_id = None\n\nif not request_id:\n    return ask('+JSON.stringify(t('能给我请求编号吗？','What is the request ID?'))+')' :
          'request_id = "'+id+'"\n\ntrace = await session.call_tool(\n    "get_route_trace",\n    {"request_id": request_id}\n)\nreturn review(trace.structuredContent)'],
      [call,missing ?
        t('没有发出 tools/call，就没有结果可解释。实验包还验证了直接传入空参数时，服务端会返回错误。','No tools/call means there is no result to interpret. The downloadable client also checks that the server rejects missing arguments.') :
        t('客户端通过 tools/list 发现查询工具，再用 tools/call 传参。这里摘出请求参数和结构化结果。协议负责传递信息，如何解释 429 由应用决定。','The client discovers the tool with tools/list and invokes it with tools/call. Here are the arguments and structured result. The application decides what the 429 means.'),
        t('MCP · 消息摘要','MCP · Message excerpt'),rpc],
      [advice,lesson,t('整理成 Skill · 摘要','Skill checklist · excerpt'),
        t('1. 核对编号和记录是否匹配。\n2. 先看最终状态，再逐个追上游。\n3. 检查是否有明确的本地拦截。\n4. 证据不够就追问，不代为重试。','1. Match the request ID to its trace.\n2. Compare the final status and attempts.\n3. Check for an explicit local rejection.\n4. Ask if unsure. Do not replay the request.')],
    ];
    return parts.map(([title,copy,label,code],i)=>`<section data-panel="${id}-${i}" class="walk-panel"${id==='r-09'&&i===0?'':' hidden'}>
      <div class="walk-copy">
        <p class="step-tag">0${i+1} / ${phases[i]}</p>
        <h3>${title}</h3>
        <p>${copy}</p>
        ${i<3 ? `<button class="text-link with-js" data-next="${i+1}">${t('下一步','Next')} · ${phases[i+1]} ${icon('arrow')}</button>` :
          `<a href="#kit" class="text-link">${t('带走这个 Skill','Get the skill')} ${icon('down')}</a>`}
      </div>
      <div class="snippet">
        <div><span>${label}</span><button class="with-js" data-clip>${icon('copy')} ${t('复制','Copy')}</button></div>
        <pre><code>${escape(code)}</code></pre>
      </div>
    </section>`).join('\n');
  }

  return [
    [null,(lang,t,prefix)=>`<header class="wrap hatch-intro">
      <div>${marker('AI / CODE WALKTHROUGHS')}
        <h1>${t(...labNames)}<em>.</em></h1>
        <p class="hatch-line">${t('从里面啄开，长出自己的工具。','Learn from the inside. Build your own tools.')}</p>
        <p class="hatch-story">${t('我说的「暴力学习」，是小鸡破壳的那股劲儿。锤子敲下去，满桌碎壳。小鸡从里面一点点啄开，才有了新生。','A hammer leaves a mess of shells. A chick cracks the egg from within and walks out. That’s the kind of persistence I bring to reading code.')}</p>
        <p class="hatch-story">${t('这里拆 AI 产品的代码。看 Prompt 怎么写，Agent 怎么做决定，工具又是怎么接上去的。','I trace AI products through their code, from the prompt to the agent’s decisions and the tools it calls.')}</p>
        <div class="actions">
          <a class="button solid" href="#trace">${t('跟一次调用','Trace a request')} ${icon('down')}</a>
          <a class="text-link" href="#kit">${t('拿走实验包','Get the lab kit')} ${icon('download')}</a>
        </div>
      </div>
      <div class="hatch-drawing"><img src="${prefix}assets/hatch.svg" width="440" height="340" alt="${t('小鸡从蛋壳里探出头，身边飞出几块代码符号','A chick hatching among fragments of code')}"></div>
    </header>`],
    ['trace',(lang,t,prefix)=>`<section class="wrap trace-lab">
      <div class="lab-head">
        <div>${marker('01 / TOKENPARTY GATEWAY')}
          <h2>${t('看到 429，就得重试吗？','A 429 in the logs. Retry?')}</h2>
        </div>
        <p>${t('挑一句话，顺着 Prompt 看 Agent 怎么决定、MCP 怎么传数据。最后，把排查步骤整理成下次能用的 Skill。','Pick a question. Follow the prompt, the agent’s decision and the MCP exchange. Then turn the review into a reusable skill.')}</p>
      </div>
      <div class="scenario-pick with-js" role="group" aria-label="${t('选择请求','Select a request')}">
        ${cases.map((id,i)=>`<button data-scenario="${id}" aria-pressed="${i===0}">${[t('A 限流，B 接手','A fails, B takes over'),t('月预算用尽','Budget reached'),t('没给编号','Missing ID')][i]}</button>`).join('')}
      </div>
      <div class="lab-console">
        <div class="lab-request" aria-live="polite">
          <span>${t('用户','User')}</span>${cases.map((id,i)=>`<p data-prompt="${id}"${i?' hidden':''}>${query(id,t)}</p>`).join('')}
        </div>
        <div class="review-steps with-js" role="group" aria-label="${t('拆解步骤','Walkthrough steps')}">
          ${phases.map((s,i)=>`<button data-stage="${i}" aria-pressed="${i===0}"><small>0${i+1}</small>${s}</button>`).join('')}
        </div>
        <div aria-live="polite" class="walk-panels">${cases.map(id=>panels(id,t)).join('\n')}</div>
      </div>
      <div class="lab-foot">
        <p>${t('网页回放固定样例，不调用模型。第四步是把方法整理成 Skill，供下一次排查使用。','The page replays fixed examples without calling a model. Step four packages the method for next time.')}</p>
        <a class="text-link with-js" href="#protocol">${t('MCP 时序图','MCP sequence')} ${icon('down')}</a>
        <a class="text-link" href="${prefix}#gateway-trace-failover" data-architecture>${t('网关时序图','Gateway sequence')} ${icon('arrow')}</a>
        <a class="text-link" href="${repo}/blob/main/docs/gateway.md${lang==='en'?'#english':''}">${t('复现网关测试','Reproduce the tests')} ${icon('external')}</a>
      </div>
    </section>`],
    ['kit',(lang,t,prefix)=>`<section class="wrap inside-kit">
      <div>${marker('02 / TAKE IT APART')}
        <h2>${t('把实验带回去。','Run it yourself.')}</h2>
        <p>${t('一份排查 429 的 Skill，一个只读 MCP 服务和一段 Python 客户端。用三条样例记录在本地跑完，不需要账号或模型密钥。','Get a 429 review skill, a read-only MCP server and a Python client. Try three local traces without an account or a model key.')}</p>
        <div class="actions">
          <a class="button solid" href="${prefix}output/kits/inside-ai-429.zip" download>${icon('download')} ${t('下载实验包','Download kit')} · ZIP</a>
          <a class="text-link" href="${source}">${icon('github')} ${t('查看源码','View source')} ${icon('external')}</a>
        </div>
      </div>
      <ul class="kit-list">
        ${[['SKILL.md','gateway-429-review/SKILL.md',t('排查步骤和证据边界','Review procedure')],['server.py','server.py',t('只读工具定义','Read-only tool')],['replay.py','replay.py',t('客户端与结果校验','Client and checks')]].map(([name,path,desc])=>`<li><a href="${repo}/blob/main/tools/gateway-429/${path}"><strong>${icon('code')} ${name}</strong><span>${desc}</span>${icon('external')}</a></li>`).join('')}
      </ul>
      <details class="kit-fold mcp-blueprint">
        <summary>${icon('code')} ${t('本地 MCP 架构与工具源码','Local MCP architecture and tool code')} ${icon('down')}</summary>
        <div class="kit-detail">
          <figure>
            <figcaption>${t('一次查询怎么走？','Where does one lookup go?')}</figcaption>
            <div class="kit-route">
              <span><b>replay.py</b>${t('客户端','Client')}</span>
              <i>stdio</i>
              <span><b>server.py</b>FastMCP</span>
              <i>${t('启动时加载','At startup')}</i>
              <span><b>traces.json</b>${t('样例记录','Fixtures')}</span>
            </div>
            <p>${t('服务启动时把三条样例读入内存。客户端先协商能力，再列出工具。传入编号后，服务查询内存里的记录，沿同一条标准输入输出通道返回结构化结果。','The server loads all three fixtures into memory at startup. The client initializes the session, lists the tools and passes an ID. The server looks up the record in memory and returns a structured result over the same stdio connection.')}</p>
            <p>${t('编号不匹配时返回工具错误。把错误当成空列表，会让人误判为「从没请求过上游」。','An unknown ID returns a tool error. Treating it as an empty list would incorrectly imply that no provider was contacted.')}</p>
          </figure>
          <div class="snippet">
            <div><span>server.py</span><button class="with-js" data-tool-copy>${icon('copy')} ${t('复制','Copy')}</button></div>
            <pre><code>${escape(tool)}</code></pre>
          </div>
        </div>
      </details>
      <details class="kit-fold mcp-wire">
        <summary><svg class="icon" aria-hidden="true"><path d="M3 6h18m-4-4 4 4-4 4M21 18H3m4-4-4 4 4 4"/></svg> ${t('从初始化到工具返回，跟一次 MCP 对话','Follow an MCP exchange from initialization to result')} ${icon('down')}</summary>
        <div class="kit-detail">
          <div class="wire-notes">
            ${marker('STDIO / MCP · PYTHON')}
            <h3>${t('一次成功的查询，为什么查到了 429？','How can a successful lookup return a 429?')}</h3>
            <p>${t('图里节选了实验包中的两次查询。客户端和服务端先协商协议和能力。准备好后，客户端取得工具清单，再按编号查记录。','These are two lookups from the kit. Client and server first agree on a protocol version and capabilities. Once initialized, the client lists the tools and looks up a request ID.')}</p>
            <p><b>r-10</b> ${t('工具查到了记录。429 来自网关的预算检查。上游尝试列表为空，说明请求确实没有发到上游。','The tool found the record. The gateway’s budget check returned 429. The empty attempt list confirms no provider received that request.')}</p>
            <p><b>unknown</b> ${t('查不到这条记录。工具返回错误，无法判断上游有没有收到请求。','The lookup failed. There is no record to tell us whether a provider received the request.')}</p>
            <a href="${repo}/blob/main/tools/gateway-429/replay.py" class="text-link">${t('对照客户端代码','Read the client code')} ${icon('external')}</a>
          </div>
          ${renderTechnical(protocol,lang,t('MCP 客户端完成初始化、列出工具，分别查到预算拦截记录和一个未知编号错误。','The MCP client initializes, lists the tools, then receives a budget record and an unknown ID error.'))}
        </div>
      </details>
    </section>`],
    [null,(lang,t,prefix)=>`<section class="wrap next-labs">
      ${labs.length?`<h2>${t('代码拆解','Code walkthroughs')}</h2>${entries(labs,lang)}`:''}
      ${marker('03 / OPEN QUESTIONS')}
      <h2>${t('接下来，想拆什么？','What should we trace next?')}</h2>
      <p>${t('从公开代码、文档和能复现的行为出发。读到的、测到的、推测的，分开写。','Each study will distinguish published code, reproducible behavior and hypotheses.')}</p>
      <div class="topic-rows">
        ${[
          ['Claude Code',t('项目里的指令，什么时候进入上下文？','When do project instructions enter the context?')],
          ['Codex',t('一次工具调用结束后，Agent 根据什么继续或停下？','After a tool returns, what makes an agent continue or stop?')],
          ['MCP',t('怎样把自己的一个函数做成别人能接入的工具？','How do you turn a local function into a tool other clients can use?')],
        ].map(([tag,question],i)=>`<div><b>${tag}</b><span>${question}</span><a class="text-link" href="${i===2 ? repo+'/blob/main/tools/gateway-429/server.py':repo+'/issues/new?title='+encodeURIComponent(tag+' · '+question)}">${i===2?t('看示例','Example'):t('在 GitHub 讨论','Discuss on GitHub')} ${icon('external')}</a></div>`).join('')}
      </div>
    </section>`],
  ];
};
