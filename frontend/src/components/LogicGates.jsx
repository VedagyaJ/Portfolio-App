import { useState } from "react";
import "./LogicGates.css";

const CELL = 70;

const GATES = {
  AND: (a, b) => a && b,
  OR: (a, b) => a || b,
  NOT: (a) => !a,
  NAND: (a, b) => !(a && b),
  NOR: (a, b) => !(a || b),
  XOR: (a, b) => a !== b,
};

const TOOLS = [
  "INPUT",
  "AND",
  "OR",
  "NOT",
  "NAND",
  "NOR",
  "XOR",
  "OUTPUT",
  "WIRE",
  "DELETE",
];

const MAX_INPUTS = {
  INPUT: 0,
  NOT: 1,
  OUTPUT: 1,
  AND: 2,
  OR: 2,
  NAND: 2,
  NOR: 2,
  XOR: 2,
};

const bit = (v) => (v ? 1 : 0);

const LogicGates = () => {
  const [id, setId] = useState(3);
  const [components, setComponents] = useState([
    { id: 1, type: "INPUT", row: 2, col: 1, value: false },
    { id: 2, type: "AND", row: 3, col: 4 },
  ]);
  const [tool, setTool] = useState(null);
  const [connectFrom, setConnectFrom] = useState(null); // id of the source
  const [connections, setConnections] = useState([]);

  const cells = [];

  const handleComponentClick = (component) => {
    // Check for creating connections
    if (tool === "WIRE") {
      // Cancel if connection already exists
      if (
        connections.some(
          (con) => con.from === connectFrom && con.to === component.id,
        )
      ) {
        setConnectFrom(null);
        return;
      }

      // Cancel if the component already has maximum number of connections
      const incoming = connections.filter(
        (conn) => conn.to === component.id,
      ).length;

      if (connectFrom) {
        ``;
        if (incoming >= MAX_INPUTS[component.type]) {
          setConnectFrom(null);
          return;
        }
      }

      // Connect if previous connection point as been chosen and it isn't connecting to an input
      if (connectFrom) {
        if (connectFrom === component.id) return;
        else if (checkForLoops(connectFrom, component.id)) return;
        else createConnection(component.id, incoming);

        // If previous connection point has not been chosen, then choose it unless it is an output
      } else if (component.type === "OUTPUT") return;
      else setConnectFrom(component.id);
    }

    if (tool === "DELETE") {
      setComponents(components.filter((comp) => comp.id !== component.id));
      setConnections(
        connections.filter(
          (conn) => conn.from !== component.id && conn.to !== component.id,
        ),
      );
    }

    if (component.type === "INPUT") changeValue(component.row, component.col);
  };

  const createConnection = (clickedId, slot) => {
    setConnections([
      ...connections,
      { from: connectFrom, to: clickedId, slot },
    ]);
    setConnectFrom(null);
  };

  const checkForLoops = (fromId, toId) => {
    const visited = new Set();
    const toVisit = [toId];

    while (toVisit.length > 0) {
      const checkId = toVisit.shift();

      if (checkId === fromId) {
        setConnectFrom(null);
        return true;
      }

      connections
        .filter((conn) => conn.from === checkId)
        .map((conn) => conn.to)
        .forEach((connId) => {
          if (!visited.has(connId)) toVisit.push(connId);
        });

      visited.add(checkId);
    }

    return false;
  };

  const evaluateOutput = (component) => {
    if (component.type === "INPUT") return component.value;

    // Get inputs of the component in order of slot
    const connInputs = connections
      .filter((conn) => conn.to === component.id)
      .sort((a, b) => a.slot - b.slot);

    // Get value of inputs
    const inputValues = connInputs.map((conn) => {
      const source = components.find((comp) => comp.id === conn.from);
      return evaluateOutput(source);
    });

    // Unconnected inputs count as 0
    const first = inputValues[0] ?? false;
    const second = inputValues[1] ?? false;

    if (component.type === "OUTPUT") return first;

    return GATES[component.type](first, second);
  };

  // Create grid
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 12; c++) {
      // Check if a component is in the cell
      const component = components.find(
        (comp) => comp.row === r && comp.col === c,
      );
      const value = component ? evaluateOutput(component) : false;

      cells.push(
        <div
          key={`${r},${c}`}
          className={component ? "cell" : "cell empty"}
          onClick={() => placeComponent(r, c)}
        >
          {/* Add component if it exists */}
          {component && (
            <div
              className={`component ${component.type.toLowerCase()}${value && (component.type === "INPUT" || component.type === "OUTPUT") ? " on" : ""}`}
              onClick={() => handleComponentClick(component)}
            >
              {component.type === "INPUT" || component.type === "OUTPUT"
                ? bit(value)
                : component.type}
            </div>
          )}
        </div>,
      );
    }
  }

  const placeComponent = (r, col) => {
    // Check if tool is selected or if cell already has a component
    if (!tool || tool === "WIRE") return;
    if (components.some((comp) => comp.row === r && comp.col === col)) return;

    const newComponent = {
      id,
      type: tool,
      row: r,
      col,
    };
    setId(id + 1);

    if (newComponent.type === "INPUT") newComponent.value = false;

    setComponents([...components, newComponent]);
    setTool(null);
  };

  const changeValue = (r, col) => {
    if (tool === "WIRE" || tool === "DELETE") return;

    setComponents(
      components.map((comp) =>
        comp.row === r && comp.col === col
          ? { ...comp, value: !comp.value }
          : comp,
      ),
    );
  };

  return (
    <div>
      <div className="circuit-wrapper">
        <div className="circuit-grid">{cells}</div>

        <svg className="wires" width={12 * CELL} height={8 * CELL}>
          {/* Arrows showing direction of wire */}
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="5"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
            </marker>
          </defs>

          {/* Drawing the wires */}
          {connections.map((conn, i) => {
            const from = components.find((comp) => comp.id === conn.from);
            const to = components.find((comp) => comp.id === conn.to);

            const x1 = from.col * CELL + CELL / 2;
            const y1 = from.row * CELL + CELL / 2;
            const x2 = to.col * CELL + CELL / 2;
            const y2 = to.row * CELL + CELL / 2;

            // Arrow coords
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2;

            return (
              <polyline
                key={i}
                points={`${x1},${y1} ${midX},${midY} ${x2},${y2}`}
                markerMid="url(#arrow)"
                className={evaluateOutput(from) ? "wire on" : "wire"}
              />
            );
          })}
        </svg>
      </div>
      <select
        value={tool}
        onChange={({ target }) => {
          setConnectFrom(null);
          setTool(target.value);
        }}
      >
        {TOOLS.map((comp) => (
          <option key={comp} value={comp}>
            {comp}
          </option>
        ))}
      </select>
      {JSON.stringify(connections)} connecting from:{connectFrom}
    </div>
  );
};
export default LogicGates;
