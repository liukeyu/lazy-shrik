# Lazy Shrink Plugin for Obsidian

This plugin shrinks newly entered text in the Obsidian editor after a configurable delay.

## Features

- **Delayed Shrinking**: New text remains at full size for a set period before shrinking.
- **Configurable Settings**: Adjust the delay time and shrink ratio to your preference.
- **Hover to Restore**: Hover over any shrunk text to temporarily view it at full size.

## Installation

1. Download the latest release.
2. Extract the files to your Obsidian plugins folder (`.obsidian/plugins/`).
3. Restart Obsidian.
4. Enable the plugin in Settings > Community plugins.

## Usage

1. Open a note in Obsidian's editor mode.
2. Start typing. New text will appear at full size.
3. After the configured delay, the new text will shrink.
4. Hover over any shrunk text to see it at full size.

## Settings

- **Delay (seconds)**: Time before new text is shrunk (1-30 seconds, default: 5).
- **Font size ratio**: Size of shrunk text relative to normal text (1-100%, default: 90%).

## Development

1. Clone this repository.
2. Run `npm install` to install dependencies.
3. Run `npm run build` to build the plugin.
4. Make changes to the code in the `src/` directory.
5. Reload Obsidian to see your changes.

## License

MIT