/**
 * Minimal logger. Output goes to stdout/stderr, which the process manager (pm2, systemd, the platform) captures and
 * rotates; the app no longer writes log files itself.
 */
// Quiet while the test suite runs.
const quiet = () => process.env.NODE_ENV === "test";
const stamp = () => `[${new Date().toLocaleString()}]`;

const logger = {
  info: (message: string) => !quiet() && console.log(`${stamp()} info ${message}`),
  warn: (message: string) => !quiet() && console.warn(`${stamp()} warn ${message}`),
  error: (message: string) => !quiet() && console.error(`${stamp()} error ${message}`),
  debug: (message: string) => {
    if (process.env.NODE_ENV !== "production") console.debug(`${stamp()} debug ${message}`);
  },
};

export default logger;
