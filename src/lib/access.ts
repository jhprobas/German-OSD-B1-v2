// Who can open what. Today everything is open. For a later "Plus" plan, list unit ids or set ids here
// and isLocked() will show a Plus badge and route to an upgrade page instead of the exercise.
export const PLUS_UNITS = new Set<string>();
export const PLUS_SETS = new Set<number>();
export const hasPlus = () => true;
export const isLocked = (unitId: string) => PLUS_UNITS.has(unitId) && !hasPlus();
export const setLocked = (setId: number) => PLUS_SETS.has(setId) && !hasPlus();
