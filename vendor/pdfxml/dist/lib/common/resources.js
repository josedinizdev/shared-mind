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
import { AsyncLocalStorage } from 'node:async_hooks';
const storage = new AsyncLocalStorage();
/** Runs `fn` with `policy` applying to every resource it loads (also across `await`s). */
export function withResourcePolicy(policy, fn) {
    return policy ? storage.run(policy, fn) : fn();
}
/** Whether the active policy lets documents read local files. */
export const localFilesAllowed = () => storage.getStore()?.AllowLocalFiles !== false;
/**
 * Loads the bytes behind an `Image`/`Svg` source, honouring the active {@link ResourcePolicy}.
 *
 * @param source - `data:` URI, `http(s)` URL or file path
 * @returns The bytes, or an empty buffer when the resource is not allowed, too large or unreachable
 */
export async function loadResource(source) {
    const policy = storage.getStore() ?? {};
    const maxBytes = policy.MaxBytes ?? 10 * 1024 * 1024;
    try {
        if (source.startsWith('data:')) {
            const data = Buffer.from(source.replace(/^data:.*?;base64,/, ''), 'base64');
            return data.length <= maxBytes ? data : Buffer.alloc(0);
        }
        if (/^https?:\/\//i.test(source)) {
            if (policy.AllowRemote === false)
                return Buffer.alloc(0);
            const response = await fetch(source, { signal: AbortSignal.timeout(policy.TimeoutMs ?? 10_000) });
            if (!response.ok)
                return Buffer.alloc(0);
            const data = Buffer.from(await response.arrayBuffer());
            return data.length <= maxBytes ? data : Buffer.alloc(0);
        }
        if (!localFilesAllowed())
            return Buffer.alloc(0);
        const { readFile, stat } = await import('node:fs/promises');
        if ((await stat(source)).size > maxBytes)
            return Buffer.alloc(0);
        return await readFile(source);
    }
    catch {
        return Buffer.alloc(0);
    }
}
