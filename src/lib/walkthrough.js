export const VIDEO_FRAME_COUNT = 847;
const FINAL_SCENE_HOLD = 96;
export const WALKTHROUGH_STEPS = VIDEO_FRAME_COUNT + FINAL_SCENE_HOLD;
export const WALKTHROUGH_HEIGHT = WALKTHROUGH_STEPS * 12;

export const LATER_SCENES = [
  { id: 'facilities', start: 278, end: 358, anchor: 310 },
  { id: 'roles', start: 369, end: 460, anchor: 420 },
  { id: 'readings', start: 478, end: 553, anchor: 515 },
  { id: 'live-monitoring', start: 573, end: 723, anchor: 630 },
  { id: 'alerts', start: 817, end: 886, anchor: 847 },
  { id: 'savings', start: 889, anchor: 916 },
];

export const SECTION_ANCHORS = [
  { id: 'home', anchor: 0 },
  { id: 'overview', anchor: 112 },
  ...LATER_SCENES,
];

const ENTRANCE_STEPS = 16;
const EXIT_STEPS = 14;

export function getSceneAnimation(step, { start, end }) {
  if (step <= start || (end !== undefined && step >= end)) return null;

  return {
    enter: Math.min(1, (step - start) / ENTRANCE_STEPS),
    exit: end === undefined ? 0 : Math.max(0, 1 - (end - step) / EXIT_STEPS),
  };
}
