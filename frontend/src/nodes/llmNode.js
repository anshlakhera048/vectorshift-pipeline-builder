// frontend/src/nodes/llmNode.js
import { BaseNode } from './baseNode';

export const LLMNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      data={data}
      title="LLM"
      description="This is an LLM."
      fields={[]}
      handles={[
        { id: `${id}-system`, type: 'target', position: 'left', style: { top: '33%' }, label: 'System' },
        { id: `${id}-prompt`, type: 'target', position: 'left', style: { top: '66%' }, label: 'Prompt' },
        { id: `${id}-response`, type: 'source', position: 'right' },
      ]}
    />
  );
};