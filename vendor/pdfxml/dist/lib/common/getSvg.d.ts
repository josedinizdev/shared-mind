/**
 * Loads the markup of an `Svg` source (`data:` URI, `http(s)` URL or file path), honouring the active
 * {@link ResourcePolicy}.
 *
 * @param source - The `Source` attribute
 * @returns The SVG text, or an empty string when the source is blocked, too large or unreachable
 */
export declare function getSvg(source: string): Promise<string>;
//# sourceMappingURL=getSvg.d.ts.map