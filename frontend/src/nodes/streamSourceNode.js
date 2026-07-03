// frontend/src/nodes/streamSourceNode.js
import { BaseNode } from './baseNode';

export const StreamSourceNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      data={data}
      title="Stream Source"
      fields={[
        { name: 'topic', label: 'Topic / Source Name', type: 'text', defaultValue: data?.topic || '' },
      ]}
      handles={[{ id: `${id}-output`, type: 'source', position: 'right' }]}
    />
  );
};