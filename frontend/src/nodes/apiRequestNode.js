// frontend/src/nodes/apiRequestNode.js
import { BaseNode } from './baseNode';

export const APIRequestNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      data={data}
      title="API Request"
      fields={[
        { name: 'url', label: 'URL', type: 'text', defaultValue: data?.url || '' },
        {
          name: 'method',
          label: 'Method',
          type: 'select',
          defaultValue: 'GET',
          options: [
            { value: 'GET', label: 'GET' },
            { value: 'POST', label: 'POST' },
            { value: 'PUT', label: 'PUT' },
            { value: 'DELETE', label: 'DELETE' },
          ],
        },
      ]}
      handles={[
        { id: `${id}-payload`, type: 'target', position: 'left', label: 'Payload' },
        { id: `${id}-response`, type: 'source', position: 'right', label: 'Response' },
      ]}
    />
  );
};