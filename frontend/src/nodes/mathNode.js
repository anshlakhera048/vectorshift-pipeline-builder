// frontend/src/nodes/mathNode.js
import { BaseNode } from './baseNode';

export const MathNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      data={data}
      title="Math"
      fields={[
        {
          name: 'operator',
          label: 'Operator',
          type: 'select',
          defaultValue: '+',
          options: [
            { value: '+', label: 'Add (+)' },
            { value: '-', label: 'Subtract (-)' },
            { value: '*', label: 'Multiply (*)' },
            { value: '/', label: 'Divide (/)' },
          ],
        },
      ]}
      handles={[
        { id: `${id}-a`, type: 'target', position: 'left', style: { top: '33%' }, label: 'A' },
        { id: `${id}-b`, type: 'target', position: 'left', style: { top: '66%' }, label: 'B' },
        { id: `${id}-result`, type: 'source', position: 'right', label: 'Result' },
      ]}
    />
  );
};