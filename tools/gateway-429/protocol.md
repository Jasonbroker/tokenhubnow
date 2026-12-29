```mermaid
sequenceDiagram
    participant C as replay.py
    participant S as server.py
    C->>S: initialize
    S-->>C: InitializeResult
    C->>S: notifications/initialized
    C->>S: tools/list
    S-->>C: get_route_trace
    C->>S: tools/call (r-10)
    S-->>C: attempts=[]
    C->>S: tools/call (unknown)
    S-->>C: isError=true
```
