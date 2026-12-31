/**
 * Copies the `<Metadata>` attributes into the PDF information dictionary.
 *
 * @param doc - The PDFKit document
 * @param metadata - Values read from the `<Metadata>` tag; undefined fields are left untouched
 */
export function applyMetadata(doc, metadata) {
    if (metadata) {
        if (metadata.Title !== undefined) {
            doc.info.Title = metadata.Title;
        }
        if (metadata.Author !== undefined) {
            doc.info.Author = metadata.Author;
        }
        if (metadata.Subject !== undefined) {
            doc.info.Subject = metadata.Subject;
        }
        if (metadata.Keywords !== undefined) {
            doc.info.Keywords = metadata.Keywords;
        }
        if (metadata.Creator !== undefined) {
            doc.info.Creator = metadata.Creator;
        }
        if (metadata.Producer !== undefined) {
            doc.info.Producer = metadata.Producer;
        }
        if (metadata.CreationDate !== undefined) {
            doc.info.CreationDate = new Date(metadata.CreationDate);
        }
        if (metadata.ModificationDate !== undefined) {
            doc.info.ModDate = new Date(metadata.ModificationDate);
        }
    }
}
