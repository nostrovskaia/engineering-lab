const METRIKA_ID = 114756391; 

export function trackGoal(goalName, params = {}) {
  if (typeof window !== 'undefined' && typeof window.ym === 'function' && METRIKA_ID > 0) {
    window.ym(METRIKA_ID, 'reachGoal', goalName, params);
  }
}
