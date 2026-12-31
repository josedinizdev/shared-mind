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
 * Merges parent and child element properties using object spread.
 * Child properties override parent properties in case of conflicts.
 *
 * @function
 * @param {BaseProps} parent - The parent element properties
 * @param {BaseProps} current - The child element properties to merge
 * @returns {BaseProps} A new object with merged properties (child overrides parent)
 *
 * @example
 * const parent = { FontSize: 14, TextColor: 'black' };
 * const child = { FontSize: 16 };
 * const merged = mergeProps(parent, child);
 * // Returns: { FontSize: 16, TextColor: 'black' }
 */
export function mergeProps(parent, current) {
    return {
        ...parent,
        ...current,
    };
}
