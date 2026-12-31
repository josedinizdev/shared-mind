/**
 * Loads the bytes of an `Image` source (`data:` URI, `http(s)` URL or file path), honouring the active
 * {@link ResourcePolicy}.
 *
 * @param source - The `Source` attribute
 * @returns The bytes, or an empty buffer when the source is blocked, too large or unreachable
 */
export declare function getImageBuffer(source: string): Promise<Buffer>;
//# sourceMappingURL=getImageBuffer.d.ts.map