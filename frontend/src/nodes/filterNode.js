// frontend/src/nodes/filterNode.js
import { BaseNode } from './baseNode';

export const FilterNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      data={data}
      title="Filter"
      fields={[
        { name: 'condition', label: 'Condition', type: 'text', defaultValue: data?.condition || '' },
      ]}
      handles={[
        { id: `${id}-value`, type: 'target', position: 'left' },
        { id: `${id}-true`, type: 'source', position: 'right', style: { top: '33%' }, label: 'True' },
        { id: `${id}-false`, type: 'source', position: 'right', style: { top: '66%' }, label: 'False' },
      ]}
    />
  );
};