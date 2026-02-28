/**
 * 格式化器测试
 */

import { parseMarkdown } from '../src/formatters';

describe('parseMarkdown', () => {
  it('should parse title and content from frontmatter', () => {
    const md = `---
title: My Article
tags: test, demo
---
# Content Here`;

    const result = parseMarkdown(md);

    expect(result.title).toBe('My Article');
    expect(result.tags).toEqual(['test', 'demo']);
    expect(result.content).toContain('<h1>Content Here</h1>');
  });

  it('should extract images', () => {
    const md = `---
title: Test
---
![img1](./img1.png)
![img2](https://example.com/img2.jpg)`;

    const result = parseMarkdown(md);

    expect(result.images).toEqual(['./img1.png', 'https://example.com/img2.jpg']);
  });

  it('should handle markdown without frontmatter', () => {
    const md = `# Just Content`;

    const result = parseMarkdown(md);

    expect(result.title).toBe('Untitled');
    expect(result.content).toContain('<h1>Just Content</h1>');
  });
});
