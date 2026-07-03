// frontend/src/nodes/outputNode.js
import { BaseNode } from './baseNode';

export const OutputNode = ({ id, data }) => {
  const defaultName = data?.outputName || id.replace('customOutput-', 'output_');

  return (
    <BaseNode
      id={id}
      data={data}
      title="Output"
      fields={[
        { name: 'outputName', label: 'Name', type: 'text', defaultValue: defaultName },
        {
          name: 'outputType',
          label: 'Type',
          type: 'select',
          defaultValue: 'Text',
          options: [
            { value: 'Text', label: 'Text' },
            { value: 'File', label: 'Image' },
          ],
        },
      ]}
      handles={[{ id: `${id}-value`, type: 'target', position: 'left' }]}
    />
  );
};