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

const TOOLS = ["INPUT", "AND", "OR", "NOT", "NAND", "NOR", "XOR", "OUTPUT"];

const bit = (v) => (v ? 1 : 0);

const LogicGates = () => {
  const [components, setComponents] = useState([
    { id: 1, type: "INPUT", row: 2, col: 1, value: false },
    { id: 2, type: "AND", row: 3, col: 4 },
  ]);
  const [tool, setTool] = useState(null);

  const cells = [];

  const placeComponent = (r, col) => {
    // Check if tool is selected or if cell already has a component
    if (!tool) return;
    if (components.some((comp) => comp.row === r && comp.col === col)) return;

    const newComponent = {
      id: components.at(-1).id + 1,
      type: tool,
      row: r,
      col,
    };

    if (newComponent.type === "INPUT") newComponent.value = false;

    setComponents([...components, newComponent]);
    setTool(false);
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
              onClick={component.type === "INPUT" && (() => changeValue(r, c))}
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

  return (
    <div>
      <div className="circuit-grid">{cells}</div>
      <select value={tool} onChange={({ target }) => setTool(target.value)}>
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
