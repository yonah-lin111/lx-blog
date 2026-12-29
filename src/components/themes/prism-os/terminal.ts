import type {
  ShowcaseCategory,
  ShowcasePost,
} from '../../../config/themeShowcase';

export interface TerminalContext {
  posts: readonly ShowcasePost[];
  helpOutput: readonly string[];
  glitchMode: boolean;
  category: ShowcaseCategory;
}

export type TerminalEffect =
  | { type: 'none' }
  | { type: 'open_post'; post: ShowcasePost }
  | { type: 'filter'; category: ShowcaseCategory }
  | { type: 'toggle_glitch'; nextGlitch: boolean }
  | { type: 'reset_windows' }
  | { type: 'clear' };

export interface TerminalResult {
  lines: string[];
  effect: TerminalEffect;
  clearBuffer: boolean;
}

export const TERMINAL_PROMPT = 'lx@prism:~$';

const VALID_CATEGORIES: readonly ShowcaseCategory[] = [
  'all',
  'architecture',
  'graphics',
  'notes',
];

function isShowcaseCategory(value: string): value is ShowcaseCategory {
  return (VALID_CATEGORIES as readonly string[]).includes(value);
}

export function executeTerminalCommand(
  rawInput: string,
  state: TerminalContext,
): TerminalResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      lines: [],
      effect: { type: 'none' },
      clearBuffer: false,
    };
  }

  const tokens = trimmed.split(/\s+/);
  const head = tokens[0].toLowerCase();
  const arg = tokens[1]?.toLowerCase();
  const lines: string[] = [`${TERMINAL_PROMPT} ${trimmed}`];

  if (head === 'clear') {
    return {
      lines: [],
      effect: { type: 'clear' },
      clearBuffer: true,
    };
  }

  if (head === 'help') {
    lines.push(...state.helpOutput);
    return { lines, effect: { type: 'none' }, clearBuffer: false };
  }

  if (head === 'ls') {
    state.posts.forEach((post, index) => {
      const num = String(index + 1).padStart(2, '0');
      lines.push(`[${num}] ${post.code}  ${post.title}`);
    });
    return { lines, effect: { type: 'none' }, clearBuffer: false };
  }

  if (head === 'open') {
    const parsed = arg ? Number(arg) : Number.NaN;
    const isValidIndex =
      Number.isInteger(parsed) && parsed >= 1 && parsed <= state.posts.length;

    if (isValidIndex) {
      const target = state.posts[parsed - 1];
      lines.push(`-> OPENED ${target.code}: ${target.title}`);
      return {
        lines,
        effect: { type: 'open_post', post: target },
        clearBuffer: false,
      };
    }

    lines.push(
      `ERR: invalid index "${arg ?? ''}" (1..${state.posts.length})`,
    );
    return { lines, effect: { type: 'none' }, clearBuffer: false };
  }

  if (head === 'filter') {
    if (arg && isShowcaseCategory(arg)) {
      lines.push(`-> FILTER = ${arg.toUpperCase()}`);
      return {
        lines,
        effect: { type: 'filter', category: arg },
        clearBuffer: false,
      };
    }

    lines.push(
      `ERR: invalid category "${arg ?? ''}" (all | architecture | graphics | notes)`,
    );
    return { lines, effect: { type: 'none' }, clearBuffer: false };
  }

  if (head === 'glitch') {
    const nextGlitch = !state.glitchMode;
    lines.push(`-> CHROMATIC_GLITCH = ${nextGlitch ? 'ON' : 'OFF'}`);
    return {
      lines,
      effect: { type: 'toggle_glitch', nextGlitch },
      clearBuffer: false,
    };
  }

  if (head === 'reset') {
    lines.push('-> WINDOWS_RESTORED');
    return {
      lines,
      effect: { type: 'reset_windows' },
      clearBuffer: false,
    };
  }

  lines.push(`UNKNOWN CMD: "${head}" — type "help"`);
  return { lines, effect: { type: 'none' }, clearBuffer: false };
}
