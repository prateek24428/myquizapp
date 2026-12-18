CREATE TYPE "GameDifficulty" AS ENUM ('easy', 'medium', 'hard');

ALTER TABLE "Game"
ADD COLUMN "difficulty" "GameDifficulty",
ADD COLUMN "isRetry" BOOLEAN NOT NULL DEFAULT false;
