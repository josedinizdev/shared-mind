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
import { cmToPt } from '../common/cmToPt.js';
import { resolveSize } from '../common/resolveSize.js';
import { renderNode } from './renderNode.js';
/**
 * Renders an absolutely positioned container.
 *
 * Position behaves similarly to CSS position: absolute.
 *
 * X and Y are relative to the parent layout box.
 * The Position element does not participate in the parent's flow.
 *
 * @async
 * @function
 * @param {PDFKit.PDFDocument} doc - The PDFKit document
 * @param {NodeElement} node - The Position element
 * @param {LayoutBox} box - The parent layout space
 * @returns {Promise<number>} Always returns 0 because Position
 * does not consume space in the parent flow.
 */
export async function renderPosition(doc, node, box) {
    const x = box.x + cmToPt(node.props.X || 0);
    const y = box.y + cmToPt(node.props.Y || 0);
    const width = resolveSize(node.props.Width, box.width) ?? box.width;
    const height = resolveSize(node.props.Height, box.height) ?? box.height;
    const childNodes = node.children.filter((child) => typeof child !== 'string');
    for (const child of childNodes) {
        await renderNode(doc, child, {
            x,
            y,
            width,
            height,
        });
    }
    return 0;
}
