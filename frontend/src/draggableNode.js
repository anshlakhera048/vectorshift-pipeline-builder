// frontend/src/draggableNode.js
import './design-system.css';

export const DraggableNode = ({ type, label }) => {
    const onDragStart = (event, nodeType) => {
      const appData = { nodeType }
      event.dataTransfer.setData('application/reactflow', JSON.stringify(appData));
      event.dataTransfer.effectAllowed = 'move';
    };
    return (
      <div
        className="draggable-node"
        onDragStart={(event) => onDragStart(event, type)}
        draggable
      >
          <span>{label}</span>
      </div>
    );
  };
