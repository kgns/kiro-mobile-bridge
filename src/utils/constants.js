/**
 * Shared constants used across the application
 * Centralizes configuration to eliminate duplication and improve maintainability
 */

/**
 * CDP ports to scan for Kiro instances. Set CDP_PORTS to a comma-separated list
 * to scan only those ports, for example when VS Code also has a debugging port
 * open and must not be picked up.
 * @type {number[]}
 */
export const CDP_PORTS = (process.env.CDP_PORTS || '9000,9006,9007,9008,9009,9010,9222,9229')
  .split(',')
  .map(p => parseInt(p.trim(), 10))
  .filter(p => Number.isInteger(p) && p > 0 && p < 65536);

/**
 * Model names for AI model detection and matching
 * Order matters: check specific names (opus, sonnet, haiku) BEFORE generic (claude)
 * @type {string[]}
 */
export const MODEL_NAMES = ['auto', 'opus', 'sonnet', 'haiku', 'gpt', 'claude', 'gemini', 'llama'];

/**
 * Code file extensions for workspace file filtering
 * @type {Set<string>}
 */
export const CODE_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.py', '.java', '.go', '.rs',
  '.html', '.css', '.scss', '.json', '.yaml', '.yml', '.md',
  '.sql', '.sh', '.c', '.cpp', '.h', '.cs', '.vue', '.svelte', '.rb', '.php'
]);

/**
 * File extension to language mapping for syntax highlighting
 * @type {Object<string, string>}
 */
export const EXTENSION_TO_LANGUAGE = {
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.py': 'python',
  '.html': 'html',
  '.css': 'css',
  '.scss': 'scss',
  '.json': 'json',
  '.md': 'markdown',
  '.yaml': 'yaml',
  '.yml': 'yaml',
  '.go': 'go',
  '.rs': 'rust',
  '.java': 'java',
  '.c': 'c',
  '.cpp': 'cpp',
  '.h': 'c',
  '.cs': 'csharp',
  '.rb': 'ruby',
  '.php': 'php',
  '.sql': 'sql',
  '.sh': 'bash',
  '.vue': 'vue',
  '.svelte': 'svelte'
};

/**
 * Get language from file extension
 * @param {string} filename - File name or path
 * @returns {string} - Language identifier or extension without dot
 */
export function getLanguageFromExtension(filename) {
  const ext = filename.includes('.') ? '.' + filename.split('.').pop().toLowerCase() : '';
  return EXTENSION_TO_LANGUAGE[ext] || ext.slice(1) || 'text';
}

/**
 * Check if a file has a code extension
 * @param {string} filename - File name or path
 * @returns {boolean}
 */
export function isCodeFile(filename) {
  const ext = filename.includes('.') ? '.' + filename.split('.').pop().toLowerCase() : '';
  return CODE_EXTENSIONS.has(ext);
}

/**
 * CDP call timeout in milliseconds
 * @type {number}
 */
export const CDP_CALL_TIMEOUT = 10000;

/**
 * HTTP request timeout in milliseconds
 * @type {number}
 */
export const HTTP_TIMEOUT = 2000;

/**
 * Discovery polling intervals
 */
export const DISCOVERY_INTERVAL_ACTIVE = 10000;  // 10 seconds when changes detected
export const DISCOVERY_INTERVAL_STABLE = 30000;  // 30 seconds when stable

/**
 * How long a webview that turned out not to host Kiro's chat is remembered, so
 * discovery doesn't reconnect and re-probe it on every cycle. Short enough that a
 * chat webview which simply hadn't rendered yet is picked up again shortly after.
 * @type {number}
 */
export const WEBVIEW_PROBE_TTL_MS = 30000;

/**
 * Snapshot polling intervals
 */
// While the chat is changing. The phone renders at most once a second, so faster
// polling only keeps Kiro's renderer busy with captures nobody sees sooner.
export const SNAPSHOT_INTERVAL_ACTIVE = 500;     // 500ms when active
export const SNAPSHOT_INTERVAL_IDLE = 800;       // 800ms when idle
export const SNAPSHOT_IDLE_THRESHOLD = 3000;     // 3 seconds before considered idle

/**
 * How many of the most recent chat turns (a user prompt and everything after it)
 * the snapshot keeps. Older turns are cut from the captured copy so long chats
 * cost the same to send and render as short ones; the phone can ask for more.
 * @type {number}
 */
export const CHAT_TURN_LIMIT = 4;

/**
 * Longest time the chat goes without a full copy while a phone is connected.
 * Between copies, a watcher in Kiro's page reports whether anything changed;
 * this periodic copy catches the rare change it cannot see (an input's checked
 * state set from code without any DOM change, for example).
 * @type {number}
 */
export const CHAT_FULL_CAPTURE_INTERVAL_MS = 10000;

/**
 * How many more turns each "show earlier turns" request adds.
 * @type {number}
 */
export const CHAT_TURN_PAGE = 4;

/**
 * OTP authentication settings
 */
export const OTP_MAX_ATTEMPTS = 5;       // Max failed attempts before lockout
export const OTP_LOCKOUT_MS = 60000;      // 60 second lockout after max attempts

/**
 * Maximum depth for recursive file search
 * @type {number}
 */
export const MAX_FILE_SEARCH_DEPTH = 4;

/**
 * Maximum depth for workspace file collection
 * @type {number}
 */
export const MAX_WORKSPACE_DEPTH = 5;
