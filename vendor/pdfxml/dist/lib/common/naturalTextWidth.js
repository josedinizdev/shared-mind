import { applyTextStyle } from './applyTextStyle.js';
import { getFontName } from './getFontName.js';
import { parseInlineMarkdown } from './parseInlineMarkdown.js';
import { prepareText } from './prepareText.js';
/**
 * Width, in points, that a `Text` needs to fit on one line (its "natural" width), including horizontal padding.
 *
 * Used by `Row` to size text children that have no `Width` when `JustifyContent` is set, so the text keeps its own
 * size and can be pushed to either end instead of stretching to share the row.
 *
 * @param doc - The PDFKit document
 * @param node - A `Text` element
 * @param paddingX - Horizontal padding (left + right) in points
 * @returns The natural width in points
 */
export function naturalTextWidth(doc, node, paddingX) {
    applyTextStyle(doc, node);
    const family = node.props.FontFamily || 'Helvetica';
    const text = prepareText(node);
    let width = 0;
    for (const segment of parseInlineMarkdown(text)) {
        doc.font(getFontName(family, segment.bold, segment.italic));
        width += doc.widthOfString(segment.text);
    }
    // A hair of slack avoids wrapping the last glyph because of rounding.
    return Math.ceil(width) + 1 + paddingX;
}
