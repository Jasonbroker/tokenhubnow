# 同一个 429，为什么一次应该换上游，一次应该停下来？

[上游限流](https://jasonbroker.github.io/tokenhubnow/?lang=zh#gateway-trace-failover) · [预算用尽](https://jasonbroker.github.io/tokenhubnow/?lang=zh#gateway-trace-budget) · [English](#english)

在[破壳实验室](https://jasonbroker.github.io/tokenhubnow/inside/?lang=zh#trace-r-10-mcp)可以把这些测试结果作为 MCP 样例，看看助手应当查什么。下方测试同时核对[实验包的数据](../tools/gateway-429/traces.json)和真实网关的响应。

网关能不能再发一次请求，取决于谁先返回 429。把供应商固定为 A 和 B，模型、凭证和协议都保持一致，只改一笔入账费用。下表是用真实网关代码和模拟供应商跑出来的结果，金额是测试值。

| 当月已入账 / 上限 | A 收到请求 | B 收到请求 | 客户端结果 |
| --- | ---: | ---: | --- |
| 6 + 3 / 10 | 1 | 1 | A 返回 429，B 接手，客户端拿到 B 的 200 |
| 6 + 4 / 10 | 0 | 0 | 网关返回 429，刚好达到上限 |
| 6 + 5 / 10 | 0 | 0 | 网关返回 429，超过上限 |

**检查点**　测试在临时 SQLite 库里额外写入两行费用，一行属于这枚凭证的上个月，另一行属于其他凭证的本月，各为 100。如果统计丢掉时间或凭证条件，第一行场景也会失败。测试还逐个断言了请求的目标与顺序，能区分「本地拦截」和「两家都试过且失败」。

**边界**　鉴权层在选路前查询已入账成本，月份从 UTC 月初算起。并发中的请求还没有写入用量，因而不能把这个检查当作每一笔开销的原子预留。测试使用固定模型与非流式请求，未评估真实服务延迟和并发账单。

[预算查询](https://github.com/tokenpartyhub/TokenParty/blob/93f5f897d0d63919e5b44a2012ea51325b101d52/packages/proxy/src/proxy/auth.ts#L20-L30) · [转发逻辑](https://github.com/tokenpartyhub/TokenParty/blob/93f5f897d0d63919e5b44a2012ea51325b101d52/packages/proxy/src/proxy/forwarder.ts) · [复现测试](../tests/evidence/gateway429.mjs)

## English

**When is a 429 worth retrying?** [Trace the provider failure](https://jasonbroker.github.io/tokenhubnow/?lang=en#gateway-trace-failover) or [inspect the budget check](https://jasonbroker.github.io/tokenhubnow/?lang=en#gateway-trace-budget). The test drives the compiled Hono app in memory with its real SQLite migrations, middleware and forwarding code. A simulated fetch boundary returns 429 for provider A and 200 for B. No network call or paid credential is needed to run the test after setup.

| Recorded spend / cap | Calls in order | Client result |
| --- | --- | --- |
| 9 / 10 | A then B | 200 from B |
| 10 / 10 | None | 429 from the budget check |
| 11 / 10 | None | 429 from the budget check |

Two extra rows of 100 each belong to the previous UTC month and another credential. The first case would fail if the query counted either. The check only sees posted costs. Concurrent requests can still be in flight before those costs post. This example uses non-streaming requests and measures no real provider latency.

## 复现 / Reproduce

从作品集根目录执行。使用 Node.js 22、pnpm 9 和指定的 [TokenParty 提交](https://github.com/tokenpartyhub/TokenParty/commit/93f5f897d0d63919e5b44a2012ea51325b101d52)。Run from this portfolio’s root with Node.js 22 and pnpm 9. The checkout and temporary database are separate from any production configuration.

```sh
gateway_dir="$(mktemp -d)"
git clone https://github.com/tokenpartyhub/TokenParty.git "$gateway_dir"
git -C "$gateway_dir" checkout --detach 93f5f897d0d63919e5b44a2012ea51325b101d52
pnpm --dir "$gateway_dir" install --frozen-lockfile --filter @tokenparty/tokenparty
pnpm --dir "$gateway_dir/packages/proxy" build
TOKENPARTY_PROXY_DIST="$gateway_dir/packages/proxy/dist" node --test tests/evidence/gateway429.mjs
```

预期三个场景全部通过。Expect three passing cases. The [test file](../tests/evidence/gateway429.mjs) asserts the response status, body and exact list of upstream attempts. The application uses a fresh temporary database for each case and removes it at the end. The source checkout stays in `$gateway_dir` for inspection.
