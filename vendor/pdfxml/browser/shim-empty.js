// Browser stand-in for node modules that only the Node-only code paths use (file system, http, ...).
export const readFile = async () => { throw new Error('Local files are not available in the browser.'); };
export const stat = readFile;
export default {};
