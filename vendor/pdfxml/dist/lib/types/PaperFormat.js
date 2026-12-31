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
 * Standard paper format enumeration for PDF page sizes.
 * Supports international ISO 216 A-series formats and common US paper sizes.
 * @enum
 */
export var PaperFormat;
(function (PaperFormat) {
    /** ISO 216 A0 format (841 × 1189 mm) */
    PaperFormat["A0"] = "A0";
    /** ISO 216 A1 format (594 × 841 mm) */
    PaperFormat["A1"] = "A1";
    /** ISO 216 A2 format (420 × 594 mm) */
    PaperFormat["A2"] = "A2";
    /** ISO 216 A3 format (297 × 420 mm) */
    PaperFormat["A3"] = "A3";
    /** ISO 216 A4 format (210 × 297 mm) - Most common */
    PaperFormat["A4"] = "A4";
    /** ISO 216 A5 format (148 × 210 mm) */
    PaperFormat["A5"] = "A5";
    /** ISO 216 A6 format (105 × 148 mm) */
    PaperFormat["A6"] = "A6";
    /** US Letter format (8.5 × 11 in / 215.9 × 279.4 mm) */
    PaperFormat["LETTER"] = "LETTER";
    /** US Legal format (8.5 × 14 in / 215.9 × 355.6 mm) */
    PaperFormat["LEGAL"] = "LEGAL";
})(PaperFormat || (PaperFormat = {}));
