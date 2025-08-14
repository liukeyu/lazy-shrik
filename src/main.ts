// Import necessary types from Obsidian
import { Plugin, PluginSettingTab, App, Setting, TFile, MarkdownView, Editor } from 'obsidian';

// Define the structure for our plugin's settings
interface LazyShrinkSettings {
    delaySeconds: number;       // Delay before shrinking new text (in seconds)
    fontSizeRatio: number;      // Font size ratio for shrunk text (e.g., 90 for 90%)
}

// Define default settings
const DEFAULT_SETTINGS: LazyShrinkSettings = {
    delaySeconds: 5,
    fontSizeRatio: 90
};

// CSS class for active line (normal size)
const ACTIVE_LINE_CLASS = 'lazy-shrink-active-line';

// Main plugin class
export default class LazyShrinkPlugin extends Plugin {
    settings: LazyShrinkSettings;
    // Timer for the active line
    private activeLineTimer: number | null = null;
    // Store the last active line element
    private lastActiveLineElement: HTMLElement | null = null;
    // Store the last active file path
    private lastActiveFilePath: string | null = null;
    // We'll track the last known content to detect new lines
    private lastContentMap: Map<string, string> = new Map(); // Key: filePath, Value: content
    // We'll track the current file
    private currentFile: TFile | null = null;

    async onload() {
        console.log('Loading Lazy Shrink plugin');

        // Load settings
        await this.loadSettings();

        // Add the settings tab
        this.addSettingTab(new LazyShrinkSettingTab(this.app, this));

        // Add CSS for shrunk text
        this.addCss();

        // Register event handlers for editor changes, file changes, etc.
        this.registerEvent(
            this.app.workspace.on('editor-change', this.handleEditorChange.bind(this))
        );

        this.registerEvent(
            this.app.workspace.on('file-open', this.handleFileOpen.bind(this))
        );

        // Listen for layout changes to handle editor switches
        this.registerEvent(
            this.app.workspace.on('layout-change', this.handleLayoutChange.bind(this))
        );
    }

    onunload() {
        console.log('Unloading Lazy Shrink plugin');
        // Clear any remaining timers
        this.clearActiveLineState();
        // Remove CSS
        this.removeCss();
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
        // Ensure settings are within valid ranges
        this.settings.delaySeconds = Math.max(1, Math.min(30, this.settings.delaySeconds));
        this.settings.fontSizeRatio = Math.max(1, Math.min(100, this.settings.fontSizeRatio));
    }

    async saveSettings() {
        await this.saveData(this.settings);
        // Re-add CSS in case settings changed
        this.removeCss();
        this.addCss();
    }

    // Handle editor change events
    handleEditorChange(editor: Editor, markdownView: MarkdownView) {
        // Only process if this is the active editor
        if (markdownView.file !== this.currentFile) return;

        const file = markdownView.file;
        if (!file) return;

        const filePath = file.path;
        const currentContent = editor.getValue();
        const lastContent = this.lastContentMap.get(filePath) || '';

        // If content hasn't changed, do nothing
        if (currentContent === lastContent) return;

        // Get cursor position
        const cursor = editor.getCursor();
        const lineNumber = cursor.line + 1; // Convert to 1-based line number

        // Update last content
        this.lastContentMap.set(filePath, currentContent);

        // Mark the current line as active
        this.markLineAsActive(file, lineNumber);
    }

    // Handle file open events
    handleFileOpen(file: TFile | null) {
        this.currentFile = file;
        if (file) {
            // Apply shrinking to existing content immediately
            this.applyShrinkingToExistingText();
            
            // Update last content
            const view = this.app.workspace.getActiveViewOfType(MarkdownView);
            if (view) {
                const editor = view.editor;
                this.lastContentMap.set(file.path, editor.getValue());
            }
        } else {
            this.lastContentMap.clear();
        }
    }

    // Handle layout change events
    handleLayoutChange() {
        // Clear active line state when switching editors
        this.clearActiveLineState();
    }

    // Mark a line as active (normal size)
    markLineAsActive(file: TFile, lineNumber: number) {
        // Clear any existing timer
        this.clearActiveLineState();

        // Store the current file path
        this.lastActiveFilePath = file.path;

        // Find the line element in the DOM
        const lineElements = document.querySelectorAll('.cm-line');
        if (lineElements.length >= lineNumber) {
            const lineElement = lineElements[lineNumber - 1] as HTMLElement;
            if (lineElement) {
                // Add the active line class
                lineElement.classList.add(ACTIVE_LINE_CLASS);
                
                // Store reference to the element
                this.lastActiveLineElement = lineElement;

                // Set a new timer
                this.activeLineTimer = window.setTimeout(() => {
                    this.shrinkActiveLine();
                }, this.settings.delaySeconds * 1000);
            }
        }
    }

    // Shrink the active line
    shrinkActiveLine() {
        if (this.lastActiveLineElement) {
            // Remove the active line class
            this.lastActiveLineElement.classList.remove(ACTIVE_LINE_CLASS);
            
            // Clear references
            this.lastActiveLineElement = null;
            this.lastActiveFilePath = null;
            this.activeLineTimer = null;
        }
    }

    // Apply shrinking to all existing text when a file is opened
    applyShrinkingToExistingText() {
        // This is handled by the default CSS rule
        console.log('Applied shrink to all existing text');
    }

    // Clear active line state
    clearActiveLineState() {
        if (this.activeLineTimer) {
            clearTimeout(this.activeLineTimer);
            this.activeLineTimer = null;
        }
        
        if (this.lastActiveLineElement) {
            this.lastActiveLineElement.classList.remove(ACTIVE_LINE_CLASS);
            this.lastActiveLineElement = null;
        }
        
        this.lastActiveFilePath = null;
    }

    // Add CSS to the document head
    addCss() {
        // Convert percentage to decimal for CSS calculation
        const fontSizeRatioDecimal = this.settings.fontSizeRatio / 100;
        
        const css = `
            /* Default style for all text - shrunk to configured ratio */
            .markdown-source-view .cm-line {
                font-size: calc(1em * ${fontSizeRatioDecimal}) !important;
            }
            
            /* Active line - normal size */
            .markdown-source-view .cm-line.${ACTIVE_LINE_CLASS} {
                font-size: 1em !important;
            }
            
            /* Hover to restore size */
            .markdown-source-view .cm-line:hover {
                font-size: 1em !important;
            }
        `;
        const styleEl = document.createElement('style');
        styleEl.id = 'lazy-shrink-styles';
        styleEl.textContent = css;
        document.head.appendChild(styleEl);
    }

    // Remove CSS from the document head
    removeCss() {
        const styleEl = document.getElementById('lazy-shrink-styles');
        if (styleEl) {
            styleEl.remove();
        }
    }
}

// Settings tab class
class LazyShrinkSettingTab extends PluginSettingTab {
    plugin: LazyShrinkPlugin;

    constructor(app: App, plugin: LazyShrinkPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();

        containerEl.createEl('h2', { text: 'Lazy Shrink Settings' });

        new Setting(containerEl)
            .setName('Delay (seconds)')
            .setDesc('Time before new text is shrunk')
            .addSlider(slider => slider
                .setLimits(1, 30, 1)
                .setValue(this.plugin.settings.delaySeconds)
                .setDynamicTooltip()
                .onChange(async (value) => {
                    this.plugin.settings.delaySeconds = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Font size ratio')
            .setDesc('Size of shrunk text relative to normal text (1-100%)')
            .addSlider(slider => slider
                .setLimits(1, 100, 1)
                .setValue(this.plugin.settings.fontSizeRatio)
                .setDynamicTooltip()
                .onChange(async (value) => {
                    this.plugin.settings.fontSizeRatio = value;
                    await this.plugin.saveSettings();
                }));
    }
}