import { useCallback, useEffect, useRef, useState } from "react";
import {
  Stage,
  Layer,
  Group,
  Rect,
  Circle,
  Text,
  Transformer,
} from "react-konva";
import Konva from "konva";
import "./konva-patch-group-shadow";

function App() {
  const groupRef = useRef<Konva.Group>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const [shadowOn, setShadowOn] = useState(true);
  const [shadowBlur, setShadowBlur] = useState(20);
  const [shadowOpacity, setShadowOpacity] = useState(1);
  const [offsetX, setOffsetX] = useState(14);
  const [offsetY, setOffsetY] = useState(14);

  const recache = useCallback(() => {
    const group = groupRef.current;
    if (!group) return;
    group.cache();
    group.getLayer()?.batchDraw();
  }, []);

  useEffect(() => {
    recache();
  }, [recache]);

  // Attach transformer to the group once it's mounted
  useEffect(() => {
    const tr = transformerRef.current;
    const group = groupRef.current;
    if (!tr || !group) return;
    tr.nodes([group]);
    tr.getLayer()?.batchDraw();
  }, []);

  const handleChange = () => {
    recache();
  };

  return (
    <div
      style={{
        height: "100vh",
        display: "grid",
        gridTemplateRows: "auto 1fr",
        gap: 8,
        padding: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input
            type="checkbox"
            checked={shadowOn}
            onChange={(e) => setShadowOn(e.target.checked)}
          />
          Group shadow enabled
        </label>
        <span>Drag/scale/rotate the group — the shadow is drawn beneath.</span>

        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          Blur
          <input
            type="range"
            min={0}
            max={60}
            value={shadowBlur}
            onChange={(e) => setShadowBlur(parseInt(e.target.value, 10))}
          />
          <span>{shadowBlur}</span>
        </label>

        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          Opacity
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={shadowOpacity}
            onChange={(e) => setShadowOpacity(parseFloat(e.target.value))}
          />
          <span>{shadowOpacity.toFixed(2)}</span>
        </label>

        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          Offset X
          <input
            type="range"
            min={-60}
            max={60}
            value={offsetX}
            onChange={(e) => setOffsetX(parseInt(e.target.value, 10))}
          />
          <span>{offsetX}</span>
        </label>

        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          Offset Y
          <input
            type="range"
            min={-60}
            max={60}
            value={offsetY}
            onChange={(e) => setOffsetY(parseInt(e.target.value, 10))}
          />
          <span>{offsetY}</span>
        </label>
      </div>

      <Stage width={window.innerWidth} height={window.innerHeight - 70}>
        <Layer>
          <Text x={16} y={16} text="Background" fill="#666" fontSize={14} />
          <Rect
            x={0}
            y={0}
            width={window.innerWidth}
            height={window.innerHeight}
            fill="#fafafa"
          />

          <Group
            ref={groupRef}
            x={220}
            y={160}
            draggable
            rotation={0}
            shadowEnabled={shadowOn}
            shadowColor="rgba(0,0,0,0.55)"
            shadowBlur={shadowBlur}
            shadowOpacity={shadowOpacity}
            shadowOffset={{ x: offsetX, y: offsetY }}
            onDragMove={handleChange}
            onTransform={handleChange}
            onTransformEnd={handleChange}
          >
            <Rect
              x={0}
              y={0}
              width={220}
              height={140}
              cornerRadius={12}
              fill="#ffffff"
              stroke="#222"
              strokeWidth={1.5}
            />
            <Rect
              x={16}
              y={16}
              width={188}
              height={20}
              cornerRadius={6}
              fill="#e8f0fe"
            />
            <Rect
              x={16}
              y={48}
              width={140}
              height={16}
              cornerRadius={4}
              fill="#e8f0fe"
            />
            <Circle x={180} y={98} radius={22} fill="#ffd54f" />
            <Text
              x={16}
              y={100}
              text="Group content"
              fontSize={16}
              fill="#222"
            />
          </Group>

          <Transformer
            ref={transformerRef}
            rotateEnabled
            enabledAnchors={[
              "top-left",
              "top-right",
              "bottom-left",
              "bottom-right",
              "middle-left",
              "middle-right",
              "top-center",
              "bottom-center",
            ]}
            anchorSize={8}
            borderStroke="#4f46e5"
            anchorStroke="#4f46e5"
            anchorFill="#eef2ff"
          />

          <Rect
            x={40}
            y={240}
            width={140}
            height={90}
            cornerRadius={8}
            fill="#fff"
            stroke="#222"
            strokeWidth={1}
            shadowEnabled
            shadowBlur={12}
            shadowOpacity={0.8}
            shadowColor="rgba(0,0,0,0.5)"
            shadowOffset={{ x: 8, y: 8 }}
          />
        </Layer>
      </Stage>
    </div>
  );
}

export default App;
