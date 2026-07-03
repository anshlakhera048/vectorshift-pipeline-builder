// frontend/src/nodes/textNode.js
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Handle, Position } from 'reactflow';
import { useStore } from '../store';
import './nodes.css';

const VARIABLE_PATTERN = /\{\{\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\}\}/g;

const MIN_WIDTH = 220;
const MAX_WIDTH = 460;
const MIN_HEIGHT = 90;
const MAX_HEIGHT = 320;

const extractVariables = (text) => {
  const found = [];
  const seen = new Set();
  let match;
  VARIABLE_PATTERN.lastIndex = 0;
  while ((match = VARIABLE_PATTERN.exec(text)) !== null) {
    const name = match[1];
    if (!seen.has(name)) {
      seen.add(name);
      found.push(name);
    }
  }
  return found;
};

export const TextNode = ({ id, data }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const [text, setText] = useState(data?.text || '{{input}}');
  const [dims, setDims] = useState({ width: MIN_WIDTH, height: MIN_HEIGHT });
  const textareaRef = useRef(null);
  const measureRef = useRef(null);

  const variables = useMemo(() => extractVariables(text), [text]);

  const handleTextChange = useCallback(
    (e) => {
      const value = e.target.value;
      setText(value);
      updateNodeField(id, 'text', value);
    },
    [id, updateNodeField]
  );

  // Resize height to fit content.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(Math.max(el.scrollHeight, MIN_HEIGHT), MAX_HEIGHT);
    el.style.height = `${nextHeight}px`;
    setDims((prev) => ({ ...prev, height: nextHeight }));
  }, [text]);

  // Resize width to fit the longest line, using a hidden measuring span.
  useEffect(() => {
    const measure = measureRef.current;
    if (!measure) return;
    const lines = text.length > 0 ? text.split('\n') : [''];
    let longest = 0;
    lines.forEach((line) => {
      measure.textContent = line || ' ';
      longest = Math.max(longest, measure.getBoundingClientRect().width);
    });
    const nextWidth = Math.min(Math.max(longest + 48, MIN_WIDTH), MAX_WIDTH);
    setDims((prev) => ({ ...prev, width: nextWidth }));
  }, [text]);

  const handleTop = (index) => `${((index + 1) / (variables.length + 1)) * 100}%`;

  return (
    <div className="node-card" style={{ width: dims.width }}>
      {variables.map((varName, index) => (
        <Handle
          key={varName}
          type="target"
          position={Position.Left}
          id={`${id}-${varName}`}
          style={{ top: handleTop(index) }}
          className="node-handle"
        />
      ))}
      {variables.map((varName, index) => (
        <span
          key={`${varName}-label`}
          className="node-handle-label node-handle-label--left"
          style={{ top: handleTop(index) }}
        >
          {varName}
        </span>
      ))}

      <div className="node-header">
        <span className="node-header-title">Text</span>
      </div>

      <div className="node-body">
        <label className="node-field">
          <span className="node-field-label">Text</span>
          <textarea
            ref={textareaRef}
            className="node-textarea"
            value={text}
            onChange={handleTextChange}
            style={{ width: '100%', maxHeight: MAX_HEIGHT, overflow: 'auto' }}
          />
        </label>
      </div>

      {/* Hidden element used only to measure text width; not rendered visibly. */}
      <span
        ref={measureRef}
        style={{
          position: 'absolute',
          visibility: 'hidden',
          whiteSpace: 'pre',
          fontFamily: 'var(--font-family)',
          fontSize: 'var(--font-size-sm)',
          top: -9999,
          left: -9999,
        }}
      />

      <Handle type="source" position={Position.Right} id={`${id}-output`} className="node-handle" />
    </div>
  );
};