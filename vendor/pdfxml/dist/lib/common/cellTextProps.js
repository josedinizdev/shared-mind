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
const BOX_PROPS = [
    'Padding', 'PaddingTop', 'PaddingRight', 'PaddingBottom', 'PaddingLeft',
    'Margin', 'MarginTop', 'MarginRight', 'MarginBottom', 'MarginLeft',
    'BorderWidth', 'BorderColor', 'BorderRadius', 'BorderStyle', 'BackgroundColor', 'Width', 'Height',
];
/**
 * Text properties a table cell hands down to the text it contains.
 *
 * The cell already draws its own box (background, border) and applies its own padding and width, so the text must
 * not draw or pad again: that produced a second border inside every cell and doubled the padding.
 *
 * @param props - The cell properties
 * @returns A copy of the properties without box, size and spacing values
 */
export function cellTextProps(props) {
    const text = { ...props };
    for (const key of BOX_PROPS)
        delete text[key];
    return text;
}
