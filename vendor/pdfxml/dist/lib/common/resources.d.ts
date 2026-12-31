/**
 * Where `Image` and `Svg` are allowed to load their `Source` from.
 *
 * The library defaults to everything allowed (it renders documents you wrote). The HTTP server, which renders
 * documents sent by other machines, turns local files and remote URLs off: otherwise `<Image Source="C:/secret.png"/>`
 * would read files from the server and `<Image Source="http://10.0.0.5/..."/>` would make it call internal services.
 */
export interface ResourcePolicy {
    /** Read `Source` from the local file system. Default: true. */
    AllowLocalFiles?: boolean;
    /** Download `Source` when it is an `http://` or `https://` URL. Default: true. */
    AllowRemote?: boolean;
    /** Largest resource accepted, in bytes. Default: 10 MB. */
    MaxBytes?: number;
    /** Download timeout in milliseconds. Default: 10 000. */
    TimeoutMs?: number;
}
/** Runs `fn` with `policy` applying to every resource it loads (also across `await`s). */
export declare function withResourcePolicy<T>(policy: ResourcePolicy | undefined, fn: () => Promise<T>): Promise<T>;
/** Whether the active policy lets documents read local files. */
export declare const localFilesAllowed: () => boolean;
/**
 * Loads the bytes behind an `Image`/`Svg` source, honouring the active {@link ResourcePolicy}.
 *
 * @param source - `data:` URI, `http(s)` URL or file path
 * @returns The bytes, or an empty buffer when the resource is not allowed, too large or unreachable
 */
export declare function loadResource(source: string): Promise<Buffer>;
//# sourceMappingURL=resources.d.ts.map