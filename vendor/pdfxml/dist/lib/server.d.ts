import http from 'http';
import { PdfOptions } from './types/PdfOptions.js';
import { ResourcePolicy } from './common/resources.js';
/** Body of the `POST /` request: the XML plus any {@link PdfOptions}. */
export interface ServerOptions extends PdfOptions {
    Xml: string;
}
/** Options of {@link startServer}. */
export interface StartServerOptions {
    /** TCP port. Default: 6823. */
    Port?: number | string;
    /**
     * Interface to listen on. Default: `127.0.0.1` (this machine only). Use `0.0.0.0` to expose the server, and then
     * set {@link StartServerOptions.Token}.
     */
    Host?: string;
    /** When set, every request must send `Authorization: Bearer <token>`. Default: the `PDFXML_TOKEN` env var. */
    Token?: string;
    /** Largest request body accepted, in bytes. Default: 5 MB. */
    MaxBodyBytes?: number;
    /**
     * Limits for `Image`/`Svg` sources. By default the server only accepts `data:` URIs: local files and remote URLs
     * are refused, so a request cannot read the server's disk or reach its internal network.
     */
    Resources?: ResourcePolicy;
    /** Value of `Access-Control-Allow-Origin`, to let a browser page call the server. Default: no CORS headers. */
    CorsOrigin?: string;
}
/**
 * Starts the HTTP server.
 *
 * - `POST /` with a JSON body `{ "Xml": "...", ...PdfOptions }` answers the PDF as a `data:application/pdf;base64,`
 *   text, or as raw `application/pdf` when the request sends `Accept: application/pdf`.
 * - `POST /` with an empty body (or `GET /health`) answers `ALIVE`.
 *
 * Safe by default: listens on localhost only, limits the body size and refuses local-file and remote resources.
 *
 * @param options - See {@link StartServerOptions}
 * @returns The listening server
 */
export declare function startServer(options?: StartServerOptions): Promise<http.Server>;
//# sourceMappingURL=server.d.ts.map