"use client";

import { useTheme } from "next-themes";
import React, { useEffect, useState } from "react";

type Props = {};

const data = [
  { text: "Hey", value: 10 },
  { text: "Quiz", value: 60},
  { text: "Learn", value: 40 },
  { text: "Explore", value: 30 },
];

const generateRandomPositions = (count: number) => {
  const positions: Array<{ top: number; left: number; rotation: number; value: number }> = [];
  const maxAttempts = 100;

  for (let i = 0; i < count; i++) {
    let validPosition = false;
    let attempts = 0;
    const currentValue = data[i].value;
    const currentFontSize = 20 + (currentValue / 100) * 40;
    
    // Estimate text width (rough approximation: 0.6 * fontSize per character)
    const textLength = data[i].text.length;
    const estimatedWidth = textLength * currentFontSize * 0.55;
    const estimatedHeight = currentFontSize * 1.2;

    while (!validPosition && attempts < maxAttempts) {
      const top = Math.random() * 70 + 10;
      const left = Math.random() * 70 + 10;

      // Check if this position overlaps with existing positions
      const overlaps = positions.some((pos) => {
        const posValue = pos.value;
        const posFontSize = 20 + (posValue / 100) * 40;
        const posLength = data.find(d => d.value === posValue)?.text.length || 4;
        const posEstimatedWidth = posLength * posFontSize * 0.55;
        const posEstimatedHeight = posFontSize * 1.2;

        // Check AABB (Axis-Aligned Bounding Box) collision with padding
        const padding = 15;
        return !(
          left + estimatedWidth / 200 + padding < pos.left - posEstimatedWidth / 200 ||
          left - estimatedWidth / 200 - padding > pos.left + posEstimatedWidth / 200 ||
          top + estimatedHeight / 200 + padding < pos.top - posEstimatedHeight / 200 ||
          top - estimatedHeight / 200 - padding > pos.top + posEstimatedHeight / 200
        );
      });

      if (!overlaps) {
        positions.push({
          top,
          left,
          rotation: Math.random() * 20 - 10,
          value: currentValue,
        });
        validPosition = true;
      }

      attempts++;
    }
  }

  return positions;
};

const CustomWordCloud = (props: Props) => {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [positions, setPositions] = useState<Array<{ top: number; left: number; rotation: number; value: number }>>([]);

  useEffect(() => {
    setMounted(true);
    setPositions(generateRandomPositions(data.length));
  }, []);

  return (
    <div
      style={{
        width: "100%",
        minHeight: "300px",
        position: "relative",
        padding: "20px",
        border: "2px solid black",
      }}
    >
      {mounted && positions.length > 0 ? (
        data.map((word, idx) => (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: `${positions[idx]?.top}%`,
              left: `${positions[idx]?.left}%`,
              transform: `translate(-50%, -50%) rotate(${positions[idx]?.rotation}deg)`,
              fontSize: `${20 + (word.value / 100) * 40}px`,
              fontWeight: "bold",
              color: theme === "dark" ? "#ffffff" : "#000000",
              opacity: 0.7 + (word.value / 100) * 0.3,
              cursor: "pointer",
              whiteSpace: "nowrap",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "1";
              e.currentTarget.style.transform = `translate(-50%, -50%) rotate(${positions[idx]?.rotation}deg) scale(1.2)`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = `${0.7 + (word.value / 100) * 0.3}`;
              e.currentTarget.style.transform = `translate(-50%, -50%) rotate(${positions[idx]?.rotation}deg) scale(1)`;
            }}
          >
            {word.text}
          </div>
        ))
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
};

export default CustomWordCloud;