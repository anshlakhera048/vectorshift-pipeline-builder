// frontend/src/nodes/schemaValidatorNode.js
import { BaseNode } from './baseNode';

export const SchemaValidatorNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      data={data}
      title="Schema Validator"
      fields={[
        {
          name: 'schema',
          label: 'Schema / Rules',
          type: 'textarea',
          defaultValue: data?.schema || '',
        },
      ]}
      handles={[
        { id: `${id}-input`, type: 'target', position: 'left' },
        { id: `${id}-valid`, type: 'source', position: 'right', style: { top: '33%' }, label: 'Valid' },
        { id: `${id}-invalid`, type: 'source', position: 'right', style: { top: '66%' }, label: 'Invalid' },
      ]}
    />
  );
};