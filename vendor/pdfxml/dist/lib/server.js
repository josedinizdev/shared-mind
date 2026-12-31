/*
 * Copyright 2026 josedinizdev
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *
 * Author: José Diogo Caetano Diniz
 * GitHub: https://github.com/josedinizdev
 * Project: https://github.com/josedinizdev/pdfxml
 *
 */
import http from 'http';
import { timingSafeEqual } from 'node:crypto';
import pdfxml from '../index.js';
const DEFAULT_PORT = 6823;
const DEFAULT_MAX_BODY = 5 * 1024 * 1024;
const TEXT = { 'Content-Type': 'text/plain; charset=utf-8' };
/** Constant-time comparison of the received bearer token with the expected one. */
function sameToken(received, expected) {
    const a = Buffer.from(received ?? '');
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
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
export function startServer(options = {}) {
    const port = Number(options.Port ?? DEFAULT_PORT);
    const host = options.Host ?? '127.0.0.1';
    const token = options.Token ?? process.env.PDFXML_TOKEN;
    const maxBody = options.MaxBodyBytes ?? DEFAULT_MAX_BODY;
    const resources = { AllowLocalFiles: false, AllowRemote: false, ...options.Resources };
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error(`Porta inválida: ${options.Port}`);
    }
    return new Promise((resolve, reject) => {
        const cors = options.CorsOrigin
            ? {
                'Access-Control-Allow-Origin': options.CorsOrigin,
                'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept',
                'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
            }
            : {};
        const send = (res, status, headers, body) => {
            if (!res.headersSent)
                res.writeHead(status, { ...headers, ...cors });
            res.end(body);
        };
        const server = http.createServer((req, res) => {
            if (req.method === 'OPTIONS' && options.CorsOrigin)
                return send(res, 204, {}, '');
            if (req.method === 'GET' && req.url === '/health')
                return send(res, 200, TEXT, 'ALIVE');
            if (req.method !== 'POST')
                return send(res, 405, TEXT, 'Method Not Allowed');
            if (token && !sameToken(req.headers.authorization?.replace(/^Bearer\s+/i, ''), token)) {
                return send(res, 401, TEXT, 'Unauthorized');
            }
            const chunks = [];
            let size = 0;
            let tooLarge = false;
            req.on('data', (chunk) => {
                size += chunk.length;
                if (size > maxBody) {
                    tooLarge = true;
                    chunks.length = 0;
                    return;
                }
                if (!tooLarge)
                    chunks.push(chunk);
            });
            req.on('end', async () => {
                try {
                    if (tooLarge)
                        return send(res, 413, TEXT, `Corpo maior que ${maxBody} bytes.`);
                    const body = Buffer.concat(chunks).toString('utf8');
                    // Health check
                    if (!body.trim())
                        return send(res, 200, TEXT, 'ALIVE');
                    const params = JSON.parse(body);
                    if (!params.Xml)
                        throw new Error('Xml é obrigatório.');
                    // The caller may tighten the policy, never loosen it.
                    const pdf = await pdfxml(params.Xml, { ...params, Resources: resources });
                    if (String(req.headers.accept ?? '').includes('application/pdf')) {
                        return send(res, 200, { 'Content-Type': 'application/pdf' }, pdf);
                    }
                    send(res, 200, { 'Content-Type': 'text/plain' }, `data:application/pdf;base64,${pdf.toString('base64')}`);
                }
                catch (ex) {
                    send(res, 400, TEXT, ex?.toString() ?? 'Unknown error');
                }
            });
            req.on('error', (error) => send(res, 400, TEXT, error.toString()));
        });
        server.requestTimeout = 30_000;
        server.headersTimeout = 10_000;
        server.once('error', (error) => {
            if (error.code === 'EADDRINUSE') {
                reject(new Error(`A porta ${port} já está sendo utilizada.`));
                return;
            }
            reject(error);
        });
        server.listen(port, host, () => {
            console.log(`PDFXml server iniciado em ${host}:${port}.`);
            resolve(server);
        });
    });
}
