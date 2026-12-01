/**
 * Animation delay scheduler for pages
 * Helps coordinate animation timing across different page sections
 */

interface DelaySchedule {
  pageHeader: number;
  mainContent: number;
  cards: number;
  table: number;
  details: number;
  final: number;
}

/**
 * Standard delay schedule for most pages
 * Ensures consistent animation timing across the app
 */
export const ANIMATION_DELAYS: DelaySchedule = {
  pageHeader: 0.1,      // Header appears first
  mainContent: 0.3,     // Main content starts
  cards: 0.08,          // Stagger delay between cards
  table: 0.05,          // Faster stagger for table rows
  details: 0.1,         // Stagger delay for detail sections
  final: 1.2,           // Final section (if needed)
};

/**
 * Calculate total stagger delay for a container
 * @param itemCount Number of items in the stagger container
 * @param staggerDelay Delay between each item
 * @returns Total duration in seconds
 */
export const calculateStaggerDuration = (
  itemCount: number,
  staggerDelay: number
): number => {
  return staggerDelay * (itemCount - 1);
};

/**
 * Get delay for the next section after a stagger container
 * @param currentDelay Current delay start time
 * @param itemCount Number of items staggered
 * @param staggerDelay Stagger interval
 * @param baseItemDuration Duration of each item animation (default 0.6s)
 * @returns Next section's delay
 */
export const getNextSectionDelay = (
  currentDelay: number,
  itemCount: number,
  staggerDelay: number,
  baseItemDuration: number = 0.6
): number => {
  const staggerTotal = calculateStaggerDuration(itemCount, staggerDelay);
  return currentDelay + staggerTotal + baseItemDuration + 0.1;
};

/**
 * Common animation patterns for different page types
 */
export const AnimationPatterns = {
  /**
   * List page pattern: Header + Table with staggered rows
   */
  listPage: (rowCount: number) => ({
    header: ANIMATION_DELAYS.pageHeader,
    tableStart: ANIMATION_DELAYS.mainContent,
    rowStagger: ANIMATION_DELAYS.table,
    totalDuration: ANIMATION_DELAYS.mainContent + (rowCount * ANIMATION_DELAYS.table) + 0.6,
  }),

  /**
   * Grid page pattern: Header + Grid with staggered cards
   */
  gridPage: (cardCount: number) => ({
    header: ANIMATION_DELAYS.pageHeader,
    gridStart: ANIMATION_DELAYS.mainContent,
    cardStagger: ANIMATION_DELAYS.cards,
    totalDuration: ANIMATION_DELAYS.mainContent + (cardCount * ANIMATION_DELAYS.cards) + 0.6,
  }),

  /**
   * Detail page pattern: Header + Multiple content sections
   */
  detailPage: (sectionCount: number) => ({
    header: ANIMATION_DELAYS.pageHeader,
    section1: ANIMATION_DELAYS.mainContent,
    sectionStagger: ANIMATION_DELAYS.details,
    totalDuration: ANIMATION_DELAYS.mainContent + (sectionCount * ANIMATION_DELAYS.details) + 0.6,
  }),

  /**
   * Dashboard pattern: Header + Multiple grid sections
   */
  dashboardPage: () => ({
    header: ANIMATION_DELAYS.pageHeader,
    section1: 0.3,
    section2: 0.5,
    section3: 0.7,
    sectionStagger: 0.1,
    totalDuration: 1.5,
  }),

  /**
   * Board/Kanban pattern: Header + Multiple columns
   */
  boardPage: (columnCount: number) => ({
    header: ANIMATION_DELAYS.pageHeader,
    boardStart: ANIMATION_DELAYS.mainContent,
    columnStagger: 0.15,
    totalDuration: ANIMATION_DELAYS.mainContent + (columnCount * 0.15) + 0.6,
  }),
};
