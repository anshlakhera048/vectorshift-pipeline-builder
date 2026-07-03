# backend/main.py
from typing import List, Optional

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PipelineNode(BaseModel):
    id: str
    type: Optional[str] = None


class PipelineEdge(BaseModel):
    source: str
    target: str


class PipelineRequest(BaseModel):
    nodes: List[PipelineNode]
    edges: List[PipelineEdge]


class PipelineResponse(BaseModel):
    num_nodes: int
    num_edges: int
    is_dag: bool


def check_is_dag(node_ids: List[str], edges: List[PipelineEdge]) -> bool:
    adjacency = {node_id: [] for node_id in node_ids}
    for edge in edges:
        # Ignore edges referencing unknown nodes rather than raising.
        if edge.source in adjacency and edge.target in adjacency:
            adjacency[edge.source].append(edge.target)

    WHITE, GRAY, BLACK = 0, 1, 2
    color = {node_id: WHITE for node_id in node_ids}

    def has_cycle_from(start: str) -> bool:
        stack = [(start, iter(adjacency[start]))]
        color[start] = GRAY

        while stack:
            node, neighbors = stack[-1]
            advanced = False
            for neighbor in neighbors:
                if color[neighbor] == GRAY:
                    return True
                if color[neighbor] == WHITE:
                    color[neighbor] = GRAY
                    stack.append((neighbor, iter(adjacency[neighbor])))
                    advanced = True
                    break
            if not advanced:
                color[node] = BLACK
                stack.pop()

        return False

    for node_id in node_ids:
        if color[node_id] == WHITE:
            if has_cycle_from(node_id):
                return False

    return True


@app.get('/')
def read_root():
    return {'Ping': 'Pong'}


@app.post('/pipelines/parse', response_model=PipelineResponse)
def parse_pipeline(pipeline: PipelineRequest):
    node_ids = [node.id for node in pipeline.nodes]
    is_dag = check_is_dag(node_ids, pipeline.edges)

    return PipelineResponse(
        num_nodes=len(pipeline.nodes),
        num_edges=len(pipeline.edges),
        is_dag=is_dag,
    )