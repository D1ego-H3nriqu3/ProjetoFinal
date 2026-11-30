import fs from 'fs';
import PDFDocument from 'pdfkit';

export default function PDFCurriculo(textoFormatado, nomeArquivo = 'curriculo.pdf') {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        const writeStream = fs.createWriteStream(nomeArquivo);

        doc.pipe(writeStream);

        doc.fontSize(18).text('Currículo do Candidato', { underline: true });
        doc.moveDown();
        doc.fontSize(12).text(textoFormatado);

        doc.end();

        writeStream.on('finish', () => {
            resolve(nomeArquivo);
        });

        writeStream.on('error', (err) => {
            reject(err);
        });
    });
}