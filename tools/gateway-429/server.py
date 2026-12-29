"""Read-only MCP teaching example. The three records are fixed local fixtures."""
import json
from pathlib import Path

from mcp.server.fastmcp import FastMCP
from mcp.types import ToolAnnotations
from pydantic import BaseModel

demo = FastMCP("gateway-429-lab")
traces = json.loads(Path(__file__).with_name("traces.json").read_text(encoding="utf-8"))


class Attempt(BaseModel):
    provider: str
    status: int


class Trace(BaseModel):
    request_id: str
    spent: int
    cap: int
    attempts: list[Attempt]
    final_status: int
    error: str | None


@demo.tool(
    annotations=ToolAnnotations(
        readOnlyHint=True,
        openWorldHint=False,
    )
)
def get_route_trace(
    request_id: str,
) -> Trace:
    """Read a local fixture by ID.

    Use r-09, r-10 or r-11.
    """
    record = traces.get(request_id)
    if record is None:
        raise ValueError(
            "Unknown fixture. "
            "Use r-09, r-10 or r-11."
        )
    return Trace(
        request_id=request_id, **record
    )


if __name__ == "__main__":
    demo.run(transport="stdio")
