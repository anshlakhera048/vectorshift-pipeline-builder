// frontend/src/ui.js
import { useState, useRef, useCallback } from 'react';
import ReactFlow, { Controls, Background, MiniMap, BackgroundVariant } from 'reactflow';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { InputNode } from './nodes/inputNode';
import { LLMNode } from './nodes/llmNode';
import { OutputNode } from './nodes/outputNode';
import { TextNode } from './nodes/textNode';
import { MathNode } from './nodes/mathNode';
import { FilterNode } from './nodes/filterNode';
import { APIRequestNode } from './nodes/apiRequestNode';
import { StreamSourceNode } from './nodes/streamSourceNode';
import { SchemaValidatorNode } from './nodes/schemaValidatorNode';
import './design-system.css';

import 'reactflow/dist/style.css';

const gridSize = 20;
const proOptions = { hideAttribution: true };
const nodeTypes = {
  customInput: InputNode,
  llm: LLMNode,
  customOutput: OutputNode,
  text: TextNode,
  math: MathNode,
  filter: FilterNode,
  apiRequest: APIRequestNode,
  streamSource: StreamSourceNode,
  schemaValidator: SchemaValidatorNode,
};

const defaultEdgeOptions = {
  type: 'default',
  animated: true,
};

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
  getNodeID: state.getNodeID,
  addNode: state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
});

export const PipelineUI = () => {
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const {
    nodes, edges, getNodeID, addNode, onNodesChange, onEdgesChange, onConnect
  } = useStore(selector, shallow);

  const getInitNodeData = (nodeID, type) => {
    let nodeData = { id: nodeID, nodeType: `${type}` };
    return nodeData;
  }

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      if (!reactFlowInstance || !reactFlowWrapper.current) {
        return;
      }
      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      if (event?.dataTransfer?.getData('application/reactflow')) {
        const appData = JSON.parse(event.dataTransfer.getData('application/reactflow'));
        const type = appData?.nodeType;
        if (typeof type === 'undefined' || !type) { return; }

        const position = reactFlowInstance.screenToFlowPosition
          ? reactFlowInstance.screenToFlowPosition({
            x: event.clientX - reactFlowBounds.left,
            y: event.clientY - reactFlowBounds.top,
          })
          : reactFlowInstance.project({
            x: event.clientX - reactFlowBounds.left,
            y: event.clientY - reactFlowBounds.top,
          });

        const nodeID = getNodeID(type);
        const newNode = { id: nodeID, type, position, data: getInitNodeData(nodeID, type) };
        addNode(newNode);
      }
    },
    [addNode, getNodeID, reactFlowInstance]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  return (
    <div ref={reactFlowWrapper} className="pipeline-canvas-wrapper">
      <ReactFlow
        nodes={nodes} edges={edges}
        onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect}
        onDrop={onDrop} onDragOver={onDragOver} onInit={setReactFlowInstance}
        nodeTypes={nodeTypes} proOptions={proOptions}
        defaultEdgeOptions={defaultEdgeOptions}
        snapGrid={[gridSize, gridSize]} connectionLineType='smoothstep'
      >
        <Background variant={BackgroundVariant.Dots} color="#29334a" gap={gridSize} size={1.5} />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor="#6d8dfa"
          nodeStrokeWidth={0}
          maskColor="rgba(11, 14, 22, 0.7)"
        />
      </ReactFlow>
    </div>
  )
}