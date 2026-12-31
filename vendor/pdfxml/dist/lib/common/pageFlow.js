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
/**
 * Page-flow bookkeeping.
 *
 * Containers lay their children out before drawing them, so when a child breaks onto a new page the following
 * siblings would keep the old (now meaningless) Y. Elements that can span pages publish where they ended with
 * `setFlowEnd`, and containers read it with `getFlowEnd` to continue from the right place on the new page.
 */
/** Number of pages created so far (requires `bufferPages`, which `pdf()` always enables). */
export function pageCount(doc) {
    return doc.bufferedPageRange().count;
}
/** Records the absolute Y, on the current page, where the element that was just drawn ended. */
export function setFlowEnd(doc, y) {
    doc.__flowEndY = y;
}
/** Absolute Y, on the current page, where the last drawn element ended (undefined if unknown). */
export function getFlowEnd(doc) {
    return doc.__flowEndY;
}
