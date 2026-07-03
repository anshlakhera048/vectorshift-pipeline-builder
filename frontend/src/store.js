import { createWithEqualityFn } from 'zustand/traditional';
import { addEdge, applyNodeChanges, applyEdgeChanges, MarkerType } from 'reactflow';

export const useStore = createWithEqualityFn(
  (set, get) => ({
    nodes: [],
    edges: [],
    nodeIDs: {},

    getNodeID: (type) => {
      const nextIDs = { ...get().nodeIDs };
      nextIDs[type] = (nextIDs[type] || 0) + 1;
      set({ nodeIDs: nextIDs });
      return `${type}-${nextIDs[type]}`;
    },

    addNode: (node) => {
      set({ nodes: [...get().nodes, node] });
    },

    updateNodeField: (nodeId, fieldName, fieldValue) => {
      set({
        nodes: get().nodes.map((node) => {
          if (node.id !== nodeId) {
            return node;
          }

          return {
            ...node,
            data: {
              ...node.data,
              [fieldName]: fieldValue,
            },
          };
        }),
      });
    },

    onNodesChange: (changes) => {
      set({ nodes: applyNodeChanges(changes, get().nodes) });
    },

    onEdgesChange: (changes) => {
      set({ edges: applyEdgeChanges(changes, get().edges) });
    },

    // frontend/src/store.js — find the onConnect function and change it to:
    onConnect: (connection) => {
      set({
        edges: addEdge({ ...connection, type: 'default', animated: true, markerEnd: { type: MarkerType.Arrow, height: '20px', width: '20px' } }, get().edges),
      });
    },
  }));
