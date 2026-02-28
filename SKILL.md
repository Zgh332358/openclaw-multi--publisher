# Multi-Platform Publisher Skill

Publish content to multiple Chinese social platforms from a single Markdown source.

## Purpose

Help content creators cross-post technical articles to Zhihu, Xiaohongshu, and WeChat with automatic formatting and error handling.

## Tools

### `publish`

Publish content to one or more platforms.

**Parameters:**
- `input` (string, required): Path to Markdown file
- `platforms` (array, required): List of platforms (`zhihu`, `xiaohongshu`, `wechat`) or `["all"]`
- `dryRun` (boolean, optional): Preview without actually posting (default: false)
- `title` (string, optional): Override title from Markdown frontmatter

**Returns:**
```json
{
  "success": true,
  "results": [
    {
      "platform": "zhihu",
      "status": "published",
      "url": "https://zhuanlan.zhihu.com/p/xxxx",
      "error": null
    }
  ]
}
```

## Installation

```bash
clawhub install openclaw-multi-publisher
```

Or manually copy to `~/.openclaw/skills/`.

## Configuration

Place `config.json` in skill directory with platform API credentials.

### Browser Automation (for Xiaohongshu)

To use `agent-browser` for Xiaohongshu (recommended):

```json
{
  "xiaohongshu": {
    "useBrowser": true
  }
}
```

First run will open a browser window for you to login manually.

See README.md for full setup instructions.

## Error Handling

- `PublishError` - Base error class
- `AuthError` - Invalid credentials
- `RateLimitError` - Platform rate limit exceeded
- `ContentError` - Content validation failed (too long, invalid format)

Each error includes:
- `platform`: which platform failed
- `code`: error code
- `message`: human-readable message
- `hint`: suggested fix

## Examples

```yaml
- skill: openclaw-multi-publisher
  tool: publish
  params:
    input: /path/to/article.md
    platforms: [zhihu, wechat]
    dryRun: false
```

## License

MIT
