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
    // Cancel if connection already exists
    if (
      connections.some(
        (con) => con.from === connectFrom && con.to === component.id,
      )
    ) {
      setConnectFrom(null);
      return;
    }

    // Check for creating connections
    if (tool === "WIRE") {
      // Connect if previous connection point as been chosen and it isn't connecting to an input
      if (connectFrom) {
        if (connectFrom === component.id) return;
        else if (component.type === "INPUT") {
          setConnectFrom(null);
          return;
        } else createConnection(component.id);
        // If previous connection point has not been chosen, then choose it unless it is an output
      } else if (component.type === "OUTPUT") return;
      else setConnectFrom(component.id);
    } else if (component.type === "INPUT")
      changeValue(component.row, component.col);
  };

  const createConnection = (clickedId) => {
    setConnections([...connections, { from: connectFrom, to: clickedId }]);
    setConnectFrom(null);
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
    </div>
  );
};
export default LogicGates;
