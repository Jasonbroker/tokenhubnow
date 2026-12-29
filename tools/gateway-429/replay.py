"""Exercise tools/list and tools/call over stdio without an LLM or account."""
import asyncio
import json
from pathlib import Path
import sys

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


async def replay():
    server = StdioServerParameters(
        command=sys.executable, args=[str(Path(__file__).resolve().with_name("server.py"))]
    )
    async with stdio_client(server) as (reader, writer):
        async with ClientSession(reader, writer) as session:
            await session.initialize()
            listing = await session.list_tools()
            assert [t.name for t in listing.tools] == ["get_route_trace"]
            tool = listing.tools[0]
            assert tool.annotations.readOnlyHint and "request_id" in tool.inputSchema["required"]
            print("tools/list", tool.name, tool.inputSchema["required"])
            for key, expected, attempts in [
                ("r-09", 200, [("A", 429), ("B", 200)]),
                ("r-10", 429, []),
                ("r-11", 429, []),
            ]:
                reply = await session.call_tool(tool.name, {"request_id": key})
                assert not reply.isError
                row = reply.structuredContent
                assert row["request_id"] == key and row["final_status"] == expected
                assert [(a["provider"], a["status"]) for a in row["attempts"]] == attempts
                assert row["error"] == (None if attempts else "Monthly budget exceeded")
                print("tools/call", json.dumps(row, ensure_ascii=False))
            for args in [{}, {"request_id": "unknown"}]:
                result = await session.call_tool(tool.name, args)
                assert result.isError and not result.structuredContent
            print("Missing and unknown IDs both returned an error.")


if __name__ == "__main__":
    asyncio.run(asyncio.wait_for(replay(), timeout=30))
