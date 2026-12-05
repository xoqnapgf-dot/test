import type { Game } from "./Game";

let current: Game | null = null;
export const setGame = (g: Game) => {
  current = g;
};
export const getGame = () => current;
