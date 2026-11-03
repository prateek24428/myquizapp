"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

const topicPool = [
  "Artificial Intelligence",
  "World History",
  "Space Exploration",
  "Psychology",
  "Climate Change",
  "Ancient Civilizations",
  "Web Development",
  "Quantum Physics",
  "Personal Finance",
  "Human Biology",
  "Famous Inventions",
  "Data Science",
  "Creative Writing",
  "Ocean Life",
  "World Geography",
  "Renewable Energy",
  "Music Theory",
  "Cybersecurity",
  "Photography",
  "Environmental Science",
  "Machine Learning",
  "Robotics",
  "Mobile App Development",
  "Operating Systems",
  "Computer Networks",
  "Database Design",
  "Algorithms",
  "Mathematics",
  "Statistics",
  "Astronomy",
  "Chemistry",
  "Geology",
  "Microbiology",
  "Human Anatomy",
  "Nutrition",
  "Public Health",
  "World Religions",
  "Political Science",
  "Economics",
  "Business Management",
  "Marketing",
  "Entrepreneurship",
  "Investing",
  "Law and Justice",
  "Civics",
  "European History",
  "Indian History",
  "World War History",
  "Mythology",
  "Languages",
  "Philosophy",
  "Classic Literature",
  "Poetry",
  "Film Studies",
  "Graphic Design",
  "Architecture",
  "Fine Art",
  "Cooking",
  "Fitness",
  "Sports",
  "Football",
  "Olympic Games",
  "Travel",
  "Animals",
  "Gardening",
  "Fashion",
  "Sustainable Living",
];

type Word = {
  text: string;
  value: number;
};

type Position = {
  rotation: number;
};

const getRandomTopics = (): Word[] => {
  return [...topicPool]
    .sort(() => Math.random() - 0.5)
    .slice(0, 5)
    .map((text, index) => ({
      text,
      value: 30 + Math.max(0, 30 - index * 6) + Math.floor(Math.random() * 20),
    }));
};

const generateRandomPositions = (count: number): Position[] =>
  Array.from({ length: count }, () => ({
    rotation: Math.round(Math.random() * 12 - 6),
  }));

const CustomWordCloud = () => {
  const router = useRouter();
  const [words, setWords] = useState<Word[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const nextWords = getRandomTopics();
      setWords(nextWords);
      setPositions(generateRandomPositions(nextWords.length));
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <div
      className="auto-topic-cloud"
      style={{
        width: "100%",
        minHeight: "300px",
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        gridAutoRows: "1fr",
        gap: "8px",
        padding: "12px",
        border: "2px solid",
        borderColor: "var(--auto-topic-border)",
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      {positions.length > 0 ? (
        words.map((word, idx) => (
          <div
            key={word.text}
            className="auto-topic-word"
            style={{
              minWidth: 0,
              minHeight: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "4px",
              textAlign: "center",
              transform: `rotate(${positions[idx]?.rotation}deg)`,
              fontSize: `clamp(16px, ${14 + word.value / 5}px, 28px)`,
              fontWeight: "bold",
              opacity: 0.8 + (word.value / 100) * 0.2,
              cursor: "pointer",
              lineHeight: 1.1,
              overflowWrap: "anywhere",
              transition: "all 0.3s ease",
            }}
            role="button"
            tabIndex={0}
            onClick={() => router.push(`/quiz?topic=${encodeURIComponent(word.text)}`)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                router.push(`/quiz?topic=${encodeURIComponent(word.text)}`);
              }
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "1";
              e.currentTarget.style.transform = `rotate(${positions[idx]?.rotation}deg) scale(1.08)`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = `${0.8 + (word.value / 100) * 0.2}`;
              e.currentTarget.style.transform = `rotate(${positions[idx]?.rotation}deg) scale(1)`;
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