export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export type SpacingScale = keyof typeof spacing;

/** From this window width on, the menu goes to the side. */
export const WIDE_LAYOUT = 900;
/** The widest that the content gets, to keep the lines readable. */
export const CONTENT_WIDTH = 720;
export const WIDE_CONTENT_WIDTH = 960;
