// frontend/src/submit.js
import { useStore } from './store';

const shallowSelector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
});

export const SubmitButton = () => {
    const { nodes, edges } = useStore(shallowSelector);

    const handleSubmit = async () => {
      const payload = {
        nodes: nodes.map((node) => ({ id: node.id, type: node.type })),
        edges: edges.map((edge) => ({ source: edge.source, target: edge.target })),
      };

      try {
        const response = await fetch('http://localhost:8000/pipelines/parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Backend responded with status ${response.status}`);
        }

        const result = await response.json();
        const dagStatus = result.is_dag ? 'IS a valid DAG' : 'is NOT a valid DAG';
        alert(
          `Your pipeline has ${result.num_nodes} nodes and ${result.num_edges} edges. This pipeline ${dagStatus}.`
        );
      } catch (error) {
        alert("Couldn't reach the backend. Is it running at http://localhost:8000?");
      }
    };

    return (
        <div className="submit-bar">
            <button type="button" className="submit-button" onClick={handleSubmit}>
              Submit
            </button>
        </div>
    );
}