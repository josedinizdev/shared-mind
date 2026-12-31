#!/usr/bin/env node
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
import fs from 'fs';
import { pdf } from './lib/pdf.js';
import { startServer } from './lib/server.js';
export const pdfxml = pdf;
export default pdfxml;
/** Turns `--key=value` and `--flag` arguments into a map; surrounding quotes are removed from values. */
function parseCliArgs(args) {
    const result = {};
    for (const arg of args) {
        if (!arg.startsWith('--')) {
            continue;
        }
        const index = arg.indexOf('=');
        if (index === -1) {
            result[arg.substring(2)] = 'true';
            continue;
        }
        const key = arg.substring(2, index);
        let value = arg.substring(index + 1);
        if ((value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1);
        }
        result[key] = value;
    }
    return result;
}
/** Builds {@link PdfOptions} from the page-related CLI flags. */
function createPdfOptions(cli) {
    const options = {};
    if (cli.format)
        options.Format = cli.format;
    if (cli.landscape)
        options.Landscape = cli.landscape === 'true';
    if (cli.width)
        options.Width = cli.width;
    if (cli.height)
        options.Height = cli.height;
    if (cli['margin-left'] || cli['margin-right'] || cli['margin-top'] || cli['margin-bottom'])
        options.MarginOptions = {
            Left: cli['margin-left'] ?? 0,
            Right: cli['margin-right'] ?? 0,
            Top: cli['margin-top'] ?? 0,
            Bottom: cli['margin-bottom'] ?? 0,
        };
    return options;
}
/** Renders one XML file into a PDF file. */
async function runFile(xmlPath, options, outputFile) {
    if (!fs.existsSync(xmlPath)) {
        throw new Error(`Arquivo não encontrado: ${xmlPath}`);
    }
    const xml = fs.readFileSync(xmlPath, 'utf8');
    const buffer = await pdf(xml, options);
    const outputPath = outputFile;
    fs.writeFileSync(outputPath, buffer);
}
const help = `Uso:

pdfxml --xml=arquivo.xml --output=saida.pdf [--format=A4] [--landscape=true] [--width=8cm] [--height=auto]
        [--margin-top=5mm --margin-right=5mm --margin-bottom=5mm --margin-left=5mm]

pdfxml --server [--port=6823] [--host=127.0.0.1] [--token=SEGREDO] [--cors=https://meusite.com]
        [--max-body=5242880] [--allow-resources=true]

O servidor escuta só em 127.0.0.1, recusa imagens de arquivos locais/URLs e limita o corpo a 5 MB por padrão.
Com --host=0.0.0.0 defina --token (ou a variável PDFXML_TOKEN).
`;
/** CLI entry point: runs the server, prints help or renders a file, depending on the flags. */
export async function start() {
    try {
        const args = process.argv.slice(2);
        if (args.length === 0) {
            console.log(help);
            return;
        }
        const from = new Date();
        const cli = parseCliArgs(args);
        if (cli.server) {
            const server = await startServer({
                Port: cli.port,
                Host: cli.host,
                Token: cli.token,
                CorsOrigin: cli.cors,
                MaxBodyBytes: cli['max-body'] ? Number(cli['max-body']) : undefined,
                Resources: cli['allow-resources'] === 'true' ? { AllowLocalFiles: true, AllowRemote: true } : undefined,
            });
            const shutdown = () => {
                console.log('\nEncerrando PDFXml server...');
                server.close(() => {
                    console.log('PDFXml server encerrado.');
                    process.exit(0);
                });
            };
            process.once('SIGINT', shutdown);
            process.once('SIGTERM', shutdown);
            return;
        }
        if (cli.help) {
            console.log(help);
            return;
        }
        if (!cli.xml) {
            throw new Error('Parâmetro --xml não informado.');
        }
        if (!cli.output) {
            throw new Error('Parâmetro --output não informado.');
        }
        const options = createPdfOptions(cli);
        await runFile(cli.xml, options, cli.output);
        console.log(`\n${(new Date().getTime() - from.getTime()) / 1000}s`);
        process.exit();
    }
    catch (error) {
        console.error(error);
        process.exit(1);
    }
    finally {
    }
}
start();
