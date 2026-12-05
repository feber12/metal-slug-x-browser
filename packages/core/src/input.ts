export type GameAction =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'jump'
  | 'fire'
  | 'grenade'
  | 'pause'
  | 'vehicle'
  | 'slugAttack';

export interface ActionState {
  pressed: boolean;
  justPressed: boolean;
  justReleased: boolean;
}

export type InputSnapshot = Record<GameAction, ActionState>;

export const DEFAULT_KEYBOARD_MAP: Record<string, GameAction> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'jump',
  KeyZ: 'jump',
  KeyJ: 'fire',
  KeyX: 'fire',
  KeyK: 'grenade',
  KeyC: 'grenade',
  Escape: 'pause',
  KeyP: 'pause',
  KeyE: 'vehicle',
  KeyQ: 'slugAttack'
};

export function emptyInput(): InputSnapshot {
  const actions: GameAction[] = ['left', 'right', 'up', 'down', 'jump', 'fire', 'grenade', 'pause', 'vehicle', 'slugAttack'];
  return Object.fromEntries(actions.map(a => [a, { pressed: false, justPressed: false, justReleased: false }])) as InputSnapshot;
}
