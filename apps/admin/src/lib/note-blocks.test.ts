import { describe, expect, it } from 'vitest';
import { blocksToText, textToBlocks, type Block } from './note-blocks';

describe('note blocks round trip', () => {
  it('keeps every block type, nesting, tables with pipes and pictures', () => {
    const blocks: Block[] = [
      { t: 'h', x: 'Heading' }, { t: 'h3', x: 'Sub' }, { t: 'h4', x: 'Small' },
      { t: 'p', x: 'A [b]bold[/b] paragraph\nwith a break' },
      { t: 'li', x: 'one' }, { t: 'li', x: 'nested', l: 1 }, { t: 'li', x: 'deeper', l: 2 },
      { t: 'callout', x: '[k]Fact[/k]\nsecond' },
      { t: 'table', head: ['A', 'B | C'], rows: [['1', ''], ['x\ny', '4']] },
      { t: 'table', head: null, rows: [['only', 'rows']] },
      { t: 'img', k: 'img/0123456789abcdef.webp', a: 'a map', w: 1200, h: 300 },
      { t: 'p', x: 'Last' },
    ];
    expect(textToBlocks(blocksToText(blocks))).toEqual(blocks);
  });
  it('still reads the simple legacy syntax', () => {
    expect(textToBlocks('# Title\n\nSome text\nmore text\n\n- a\n- b')).toEqual([{ t: 'h', x: 'Title' }, { t: 'p', x: 'Some text more text' }, { t: 'li', x: 'a' }, { t: 'li', x: 'b' }]);
  });
});
