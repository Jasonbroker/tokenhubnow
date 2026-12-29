# 看到 429，就得重试吗？ · Should I retry this 429?

[破壳实验室](https://jasonbroker.github.io/tokenhubnow/inside/?lang=zh#trace-r-10-mcp) · [English](#english) · [网关边界测试](https://github.com/Jasonbroker/tokenhubnow/blob/main/docs/gateway.md)

下载包里有一份排查 Skill，以及一个可以在本机跑的 MCP 客户端和只读服务。它们可以分别使用。网页的 Prompt 和 Agent 决策是教学示例，运行下面的命令会建立真实的本地 MCP 会话。样例没有接入在线网关、模型或个人日志。

## 先跑一次

用 Python 3.12，在解压后的 `gateway-429` 目录运行。首次安装依赖需要联网，回放时无需账号或密钥。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python replay.py
```

Windows 使用 `py -3.12 -m venv .venv`，后两行将 `.venv/bin/python` 换为 `.venv\Scripts\python.exe`。测试会启动本地子进程，完成后退出。无需手动启动服务。

[replay.py](replay.py) 用标准输入输出连接 [server.py](server.py)。客户端初始化会话，列出工具，再调用 `get_route_trace`。服务从 [traces.json](traces.json) 加载三条固定样例。每条都有对应的网关集成测试。这里的请求编号仅用于演示。

| 编号 | 用量 / 上限 | 尝试顺序 | 最终结果 |
| --- | --- | --- | --- |
| `r-09` | 9 / 10 | A 返回 429，B 返回 200 | 已成功，避免重复执行 |
| `r-10` | 10 / 10 | 空列表 | 达到月上限，本地 429 |
| `r-11` | 11 / 10 | 空列表 | 超过月上限，本地 429 |

另外两次查询故意缺少编号或传入未知编号。客户端核对两次都产生错误。查询失败和查到零次上游调用要分开处理。

[MCP 消息时序](https://jasonbroker.github.io/tokenhubnow/inside/?lang=zh#protocol)节选了初始化、列出工具、查询 `r-10` 和查询未知编号。可以对照 [Mermaid 源文件](protocol.md) 改动请求顺序，再核对 [客户端](replay.py) 中每一步的断言。

## 用一次 Skill

[排查步骤](gateway-429-review/SKILL.md)在单独的 `gateway-429-review/` 目录里。可以直接阅读，也可以把这整个目录交给支持 Skill 的客户端。它不要求安装本例的 MCP 服务。先从终端复制一条已脱敏的样例记录，附上这句话试试。

> 用 $gateway-429-review 看这条记录。是哪一层返回了 429？最终结果是什么？下一步该查什么？不要重发请求。

换成自己的记录时，只保留请求编号、尝试顺序、状态与必要的错误说明，去掉令牌、对话原文和个人信息。真实日志字段可能与本例不同。不要把演示服务当作生产查询工具。

## English

[Try the interactive lab](https://jasonbroker.github.io/tokenhubnow/inside/?lang=en#trace-r-09-agent). The browser illustrates an agent’s choices. The Python example uses a real MCP client and a local read-only server with three synthetic fixtures. It does not run a model. No account or API key is needed.

With Python 3.12, run the three commands above from the extracted `gateway-429` folder. The first installation downloads dependencies. The client starts the server over stdio, lists its tools, queries three IDs and checks two invalid inputs. Both processes exit after the run. On Windows, create the environment with `py -3.12 -m venv .venv` and use `.venv\Scripts\python.exe` in the other commands.

- `r-09` ends in 200 after A returns 429 and B succeeds. Replaying could duplicate work.
- `r-10` and `r-11` return a local 429 at and above the monthly cap. No provider receives a request.
- An unknown or missing ID yields a tool error. No matching record and a verified empty attempt list are different outcomes.

The [sequence diagram](https://jasonbroker.github.io/tokenhubnow/inside/?lang=en#protocol) follows initialization, tool discovery and two selected lookups. Compare its [Mermaid source](protocol.md) with the assertions in [the client](replay.py).

Read [SKILL.md](gateway-429-review/SKILL.md) on its own or provide its containing folder to a compatible skill client. Try asking “Use $gateway-429-review to identify the source of the 429, the final outcome and one next check. Do not resubmit the request.” Attach one redacted sample.

[Tool discovery and invocation](https://modelcontextprotocol.io/specification/latest/server/tools) · [Official Python SDK](https://github.com/modelcontextprotocol/python-sdk) · [Gateway integration tests](https://github.com/Jasonbroker/tokenhubnow/blob/main/docs/gateway.md#english)
