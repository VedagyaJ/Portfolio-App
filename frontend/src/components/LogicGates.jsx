import { useState } from "react";
import "./LogicGates.css";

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
        if (incoming >= MAX_INPUTS[component.type]) {
          setConnectFrom(null);
          return;
        }
      }

      // Connect if previous connection point as been chosen and it isn't connecting to an input
      if (connectFrom) {
        if (connectFrom === component.id) return;
        else createConnection(component.id, incoming);
        // If previous connection point has not been chosen, then choose it unless it is an output
      } else if (component.type === "OUTPUT") return;
      else setConnectFrom(component.id);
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

  const evaluateOutput = (component) => {
    // Get inputs of the component in order of slot
    const connInputs = connections
      .filter((conn) => conn.to === component.id)
      .sort((a, b) => a.slot - b.slot);

    let value = false;
    if (component.type !== "OUTPUT") {
      value = GATES[component.type](connInputs[0].value, connInputs[1].value);
    } else {
      value = connInputs[0].value;
    }

    component.value = value;
  };

  // Create grid
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 12; c++) {
      // Check if a component is in the cell
      const component = components.find(
        (comp) => comp.row === r && comp.col === c,
      );

      cells.push(
        <div
          key={`${r},${c}`}
          className={component ? "cell" : "cell empty"}
          onClick={() => placeComponent(r, c)}
        >
          {/* Add component if it exists */}
          {component && (
            <div
              className={`component ${component.type.toLowerCase()}`}
              onClick={() => handleComponentClick(component)}
            >
              {component.type === "INPUT"
                ? bit(component.value)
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
      id: components.at(-1).id + 1,
      type: tool,
      row: r,
      col,
    };

    if (newComponent.type === "INPUT") newComponent.value = false;

    setComponents([...components, newComponent]);
    setTool(null);
  };

  const changeValue = (r, col) => {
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
      <div className="circuit-grid">{cells}</div>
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
      {JSON.stringify(connections)}
    </div>
  );
};
export default LogicGates;
