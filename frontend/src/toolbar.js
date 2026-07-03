// frontend/src/toolbar.js
import { DraggableNode } from './draggableNode';
import './design-system.css';

export const PipelineToolbar = () => {
    return (
        <div className="pipeline-toolbar">
            <div className="pipeline-toolbar-header">
                <h1 className="pipeline-toolbar-title">VectorShift Pipeline Builder</h1>
                <span className="pipeline-toolbar-subtitle">Drag nodes onto the canvas</span>
            </div>
            <div className="pipeline-toolbar-row">
                <DraggableNode type='customInput' label='Input' />
                <DraggableNode type='llm' label='LLM' />
                <DraggableNode type='customOutput' label='Output' />
                <DraggableNode type='text' label='Text' />
                <DraggableNode type='math' label='Math' />
                <DraggableNode type='filter' label='Filter' />
                <DraggableNode type='apiRequest' label='API Request' />
                <DraggableNode type='streamSource' label='Stream Source' />
                <DraggableNode type='schemaValidator' label='Schema Validator' />
            </div>
        </div>
    );
};