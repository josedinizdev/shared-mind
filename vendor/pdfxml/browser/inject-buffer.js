// Gives the bundled library a global Buffer in browsers (PDFKit and bwip-js expect one).
import { Buffer } from 'buffer';
if (typeof globalThis.Buffer === 'undefined') globalThis.Buffer = Buffer;
