import { tiles as heroTiles } from "./hero.mjs";
import { tiles as statsTiles } from "./stats.mjs";
import { tiles as activityTiles } from "./activity.mjs";
import { tiles as languagesTiles } from "./languages.mjs";
import { tiles as historyTiles } from "./history.mjs";
import { tiles as nowTiles } from "./now.mjs";
import { tiles as careerTiles } from "./career.mjs";
import { tiles as projectsTiles } from "./projects.mjs";
import { tiles as shippedTiles } from "./shipped.mjs";
import { tiles as stackTiles } from "./stack.mjs";
import { tiles as socialsTiles } from "./socials.mjs";
import { tiles as footerTiles } from "./footer.mjs";

export function allTiles(ctx) {
  return [
    ...heroTiles(ctx),
    ...statsTiles(ctx),
    ...activityTiles(ctx),
    ...languagesTiles(ctx),
    ...historyTiles(ctx),
    ...nowTiles(ctx),
    ...careerTiles(ctx),
    ...projectsTiles(ctx),
    ...shippedTiles(ctx),
    ...stackTiles(ctx),
    ...socialsTiles(ctx),
    ...footerTiles(ctx),
  ];
}
