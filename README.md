# Visual Pipeline Builder

A node-based visual pipeline builder for composing simple AI/data workflows. The frontend lets users drag nodes onto a React Flow canvas, connect them, edit node fields, and submit the graph to a FastAPI backend. The backend parses the submitted graph and reports node count, edge count, and whether the pipeline is a DAG.

## Tech Stack

- Frontend: React, React Flow, Zustand, plain CSS
- Backend: FastAPI, Pydantic, Uvicorn
- Styling: CSS custom properties in `frontend/src/design-system.css` and node-specific CSS in `frontend/src/nodes/nodes.css`

## Folder Structure

```text
.
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .venv/
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── index.js
│   │   ├── store.js
│   │   ├── ui.js
│   │   ├── toolbar.js
│   │   ├── draggableNode.js
│   │   ├── submit.js
│   │   ├── design-system.css
│   │   └── nodes/
│   │       ├── baseNode.js
│   │       ├── nodes.css
│   │       ├── inputNode.js
│   │       ├── outputNode.js
│   │       ├── llmNode.js
│   │       ├── textNode.js
│   │       ├── mathNode.js
│   │       ├── filterNode.js
│   │       ├── apiRequestNode.js
│   │       ├── streamSourceNode.js
│   │       └── schemaValidatorNode.js
│   ├── package.json
│   └── package-lock.json
└── README.md
```

## Node Types

- Input: defines a named input source with a Text/File type.
- Output: defines a named output destination with a Text/Image option.
- LLM: accepts system and prompt inputs and emits a response.
- Text: contains an auto-resizing textarea and creates one target handle for each unique `{{ variableName }}` reference.
- Math: combines two inputs with add, subtract, multiply, or divide.
- Filter: routes one input into true/false branches based on a condition.
- API Request: models an external request with URL and HTTP method fields.
- Stream Source: emits values from a named stream/topic.
- Schema Validator: routes input to valid/invalid outputs based on schema/rules text.

Most nodes are rendered through `BaseNode`, which receives a config for title, fields, and handles. `TextNode` is custom because it owns live parsing, dynamic handles, and auto-sizing behavior.

## Design System

The frontend uses plain CSS only. Shared color, spacing, radius, font, and shadow tokens live in `frontend/src/design-system.css`. Node card layout and React Flow handle overrides live in `frontend/src/nodes/nodes.css`.

The toolbar, draggable node chips, canvas, node cards, form controls, and submit button all use shared class names and CSS custom properties. There is no Tailwind, CSS-in-JS, or component library.

## DAG Check

`backend/main.py` accepts this JSON shape:

```json
{
  "nodes": [{ "id": "a", "type": "customInput" }],
  "edges": [{ "source": "a", "target": "b" }]
}
```

The backend builds an adjacency list from known node IDs and performs iterative DFS with three-color marking:

- White: unvisited
- Gray: currently in the active DFS path
- Black: fully explored

If traversal finds an edge to a gray node, the graph contains a cycle and `is_dag` is `false`. Otherwise, all components are explored and `is_dag` is `true`.

## Prerequisites

- Node.js: tested with Node `v24.9.0`; Node 18 or 20 LTS is recommended for fewer `react-scripts` deprecation warnings.
- npm: tested with npm `11.6.0`.
- Python: tested with Python `3.13.10`.

## Setup

Backend:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

Frontend:

```powershell
cd frontend
npm install
npm start
```

If npm fails in this environment with `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, retry with the Windows certificate store:

```powershell
$env:NODE_OPTIONS='--use-system-ca'
npm install
```

If the registry connection is still blocked by local certificate/proxy behavior, the install used during verification was:

```powershell
npm install --cache .\.npm-cache --strict-ssl=false
```

Only use `--strict-ssl=false` in a controlled local environment where you understand the trust tradeoff.

## API Tests

With the backend running:

```powershell
Invoke-RestMethod -Uri http://localhost:8000/ -Method Get
```

Expected:

```json
{ "Ping": "Pong" }
```

Empty graph:

```powershell
$body = @{ nodes = @(); edges = @() } | ConvertTo-Json -Depth 5
Invoke-RestMethod -Uri http://localhost:8000/pipelines/parse -Method Post -ContentType 'application/json' -Body $body
```

Expected: `num_nodes: 0`, `num_edges: 0`, `is_dag: true`.

Valid DAG:

```powershell
$body = @{
  nodes = @(
    @{ id = 'a'; type = 'customInput' },
    @{ id = 'b'; type = 'llm' },
    @{ id = 'c'; type = 'customOutput' }
  )
  edges = @(
    @{ source = 'a'; target = 'b' },
    @{ source = 'b'; target = 'c' }
  )
} | ConvertTo-Json -Depth 5
Invoke-RestMethod -Uri http://localhost:8000/pipelines/parse -Method Post -ContentType 'application/json' -Body $body
```

Expected: `num_nodes: 3`, `num_edges: 2`, `is_dag: true`.

Cycle:

```powershell
$body = @{
  nodes = @(
    @{ id = 'a'; type = 'customInput' },
    @{ id = 'b'; type = 'llm' },
    @{ id = 'c'; type = 'customOutput' }
  )
  edges = @(
    @{ source = 'a'; target = 'b' },
    @{ source = 'b'; target = 'c' },
    @{ source = 'c'; target = 'a' }
  )
} | ConvertTo-Json -Depth 5
Invoke-RestMethod -Uri http://localhost:8000/pipelines/parse -Method Post -ContentType 'application/json' -Body $body
```

Expected: `num_nodes: 3`, `num_edges: 3`, `is_dag: false`.

## Manual Frontend Test Checklist

1. Start the backend on `http://localhost:8000`.
2. Start the frontend on `http://localhost:3000`.
3. Drag each node type from the toolbar onto the canvas: Input, Output, LLM, Text, Math, Filter, API Request, Stream Source, Schema Validator.
4. Confirm every dropped node renders as a styled card and can be moved.
5. Connect compatible handles between nodes and confirm edges appear.
6. Edit each configurable field and confirm the UI remains stable.
7. In a Text node, type `{{firstName}}`, `{{ user_id }}`, and repeated variables. Confirm one handle appears per unique valid variable.
8. Remove variables from the Text node and confirm the matching dynamic handles disappear.
9. Add long text and multiple lines to the Text node and confirm the textarea grows within its bounds.
10. Click Submit with the backend running and confirm the alert shows node count, edge count, and DAG status.
11. Stop the backend, click Submit again, and confirm the alert clearly says the backend could not be reached.

## Verification Performed

- `POST /pipelines/parse` tested for empty graph, valid DAG, and cycle.
- Frontend dev server compiled successfully and served `http://localhost:3000`.
- `npm run build` completed successfully.

## Known Limitations

- Node `v24.9.0` produces deprecation warnings from `react-scripts`/webpack-dev-server internals. The app still compiles; Node 18 or 20 LTS is recommended.
- Browser-only drag/drop and alert behavior should be verified manually in a real browser using the checklist above.
