/** The wrapping, drawn on the 100 × 112 stage. Shared by the page and the share image. */
export const paper = {
  back: "M50 94 L9 53 L13 35 L31 26 L49 32 L70 25 L88 36 L91 53 Z",
  backCreases: "M50 94 L31 26 M50 94 L70 25 M50 94 L49 32",
  left: "M9 52 C22 62 45 67 64 84 L50 95 Z",
  leftCrease: "M14 57 C27 67 42 75 53 91",
  right: "M91 52 C78 62 55 67 36 84 L50 95 Z",
  rightCrease: "M86 57 C73 67 58 75 48 91",
  skirt: "M48 91 L34 108 L42 106 L49 111 L57 106 L66 108.5 L52 91 Z",
  skirtCreases: "M50 94 L42 106 M50 94 L57 106",
  tails: "M49 92 C45 97 44 101 40 104 L45 104.5 L46 108 C49 103 50 98 51 93 M51 92 C55 97 57 101 61 103 L56 104.5 L56 108.5 C52 103 50 98 49 93",
  loops: "M50 91 C43 82 34 83 35 89 C36 95 44 95 50 91 Z M50 91 C57 82 66 83 65 89 C64 95 56 95 50 91 Z",
  knot: "M46.8 88.6 C48.6 87.6 51.6 87.6 53.4 88.8 C54.2 90.6 54 92.6 53 94 C51 94.8 48.8 94.8 47 93.8 C46.2 92.2 46.2 90.2 46.8 88.6 Z",
  coverLeft: "M50 95 L8.5 52.5 L14 28 L42 11 L62 20 L66 80 Z",
  coverRight: "M50 95 L91.5 52.5 L86 28 L58 11 L40 22 L33 79 Z",
  coverCrease: "M50 95 L46 13",
} as const;

/** Leaves may spill over the rim but not through the sheet below it. */
export const RIM = [
  [-20, -20], [120, -20], [120, 45], [91, 52], [50, 95], [9, 52], [-20, 45],
];

export const INK = "#16201b";

/** Where each greenery sits: width, left and top in stage units, height over width. */
export const greens = [
  { width: 86, left: 7, top: 0.5, ratio: 1640 / 1525 },
  { width: 98, left: 1, top: 9, ratio: 1466 / 1923 },
  { width: 96, left: 2, top: 0, ratio: 1708 / 1807 },
];
