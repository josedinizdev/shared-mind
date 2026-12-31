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
import { loadResource } from './resources.js';
/**
 * Loads the markup of an `Svg` source (`data:` URI, `http(s)` URL or file path), honouring the active
 * {@link ResourcePolicy}.
 *
 * @param source - The `Source` attribute
 * @returns The SVG text, or an empty string when the source is blocked, too large or unreachable
 */
export async function getSvg(source) {
    return (await loadResource(source)).toString('utf8');
}
