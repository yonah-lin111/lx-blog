import { describe, expect, it } from 'vitest';
import { getThemeShowcase } from '../src/config/themeShowcase';
import {
  executeTerminalCommand,
  type TerminalContext,
} from '../src/components/themes/prism-os/terminal';

function createContext(overrides?: Partial<TerminalContext>): TerminalContext {
  const showcase = getThemeShowcase('en');
  return {
    posts: showcase.posts,
    helpOutput: showcase.themeUi.prismOs.termHelpOutput,
    glitchMode: false,
    category: 'all',
    ...overrides,
  };
}

describe('Prism OS terminal command parser', () => {
  it('handles blank input as no-op', () => {
    const result = executeTerminalCommand('   ', createContext());
    expect(result.lines).toEqual([]);
    expect(result.effect).toEqual({ type: 'none' });
    expect(result.clearBuffer).toBe(false);
  });

  it('prints help output and lists posts', () => {
    const ctx = createContext();
    const helpRes = executeTerminalCommand('help', ctx);
    expect(helpRes.lines.length).toBe(ctx.helpOutput.length + 1);
    expect(helpRes.effect).toEqual({ type: 'none' });

    const lsRes = executeTerminalCommand('ls', ctx);
    expect(lsRes.lines.length).toBe(ctx.posts.length + 1);
    expect(lsRes.lines[1]).toContain('001');
  });

  it('opens valid post index and rejects out-of-range index', () => {
    const ctx = createContext();
    const ok = executeTerminalCommand('open 2', ctx);
    expect(ok.effect).toEqual({ type: 'open_post', post: ctx.posts[1] });

    const invalid = executeTerminalCommand('open 99', ctx);
    expect(invalid.effect).toEqual({ type: 'none' });
    expect(invalid.lines.at(-1)).toContain('ERR');
  });

  it('filters categories and rejects invalid categories', () => {
    const ctx = createContext();
    const ok = executeTerminalCommand('filter graphics', ctx);
    expect(ok.effect).toEqual({ type: 'filter', category: 'graphics' });

    const bad = executeTerminalCommand('filter unknown', ctx);
    expect(bad.effect).toEqual({ type: 'none' });
    expect(bad.lines.at(-1)).toContain('ERR');
  });

  it('toggles glitch, resets windows, clears buffer, and handles unknown commands', () => {
    const ctx = createContext({ glitchMode: false });

    const glitchOn = executeTerminalCommand('glitch', ctx);
    expect(glitchOn.effect).toEqual({ type: 'toggle_glitch', nextGlitch: true });

    const reset = executeTerminalCommand('reset', ctx);
    expect(reset.effect).toEqual({ type: 'reset_windows' });

    const cleared = executeTerminalCommand('clear', ctx);
    expect(cleared.effect).toEqual({ type: 'clear' });
    expect(cleared.clearBuffer).toBe(true);

    const unknown = executeTerminalCommand('sudo rm -rf /', ctx);
    expect(unknown.effect).toEqual({ type: 'none' });
    expect(unknown.lines.at(-1)).toContain('UNKNOWN CMD');
  });
});
