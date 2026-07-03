import { useState, useCallback } from 'react';
import { Handle } from 'reactflow';
import { useStore } from '../store';
import './nodes.css';

/**
 * Generic node shell driven by config.
 *
 * @param {string} id - node id
 * @param {object} data - node data passed in by React Flow
 * @param {string} title - header text
 * @param {Array<{name:string,label:string,type:'text'|'select'|'textarea',options?:Array<{value:string,label:string}>,defaultValue?:string}>} fields
 * @param {Array<{id:string,type:'source'|'target',position:string,style?:object,label?:string}>} handles
 * @param {React.ReactNode} [description] - optional static text rendered above fields
 * @param {React.ReactNode} [children] - optional extra content
 */
export const BaseNode = ({ id, data, title, fields = [], handles = [], description, children }) => {
  const updateNodeField = useStore((state) => state.updateNodeField);

  const [values, setValues] = useState(() => {
    const initial = {};
    fields.forEach((field) => {
      initial[field.name] = data?.[field.name] ?? field.defaultValue ?? '';
    });
    return initial;
  });

  const handleChange = useCallback(
    (fieldName, value) => {
      setValues((prev) => ({ ...prev, [fieldName]: value }));
      updateNodeField(id, fieldName, value);
    },
    [id, updateNodeField]
  );

  return (
    <div className="node-card">
      {handles.map((handle) => (
        <Handle
          key={handle.id}
          type={handle.type}
          position={handle.position}
          id={handle.id}
          style={handle.style}
          className="node-handle"
        />
      ))}
      {handles
        .filter((handle) => handle.label)
        .map((handle) => (
          <span
            key={`${handle.id}-label`}
            className={`node-handle-label node-handle-label--${handle.position}`}
            style={{ top: handle.style?.top }}
          >
            {handle.label}
          </span>
        ))}

      <div className="node-header">
        <span className="node-header-title">{title}</span>
      </div>

      {(description || fields.length > 0 || children) && (
        <div className="node-body">
          {description && <p className="node-description">{description}</p>}
          {fields.map((field) => (
            <label className="node-field" key={field.name}>
              <span className="node-field-label">{field.label}</span>
              {field.type === 'select' ? (
                <select
                  className="node-select"
                  value={values[field.name]}
                  onChange={(event) => handleChange(field.name, event.target.value)}
                >
                  {field.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea
                  className="node-textarea"
                  value={values[field.name]}
                  onChange={(event) => handleChange(field.name, event.target.value)}
                />
              ) : (
                <input
                  type="text"
                  className="node-input"
                  value={values[field.name]}
                  onChange={(event) => handleChange(field.name, event.target.value)}
                />
              )}
            </label>
          ))}
          {children}
        </div>
      )}
    </div>
  );
};
