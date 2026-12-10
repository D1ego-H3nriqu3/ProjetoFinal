import fs from 'fs';
import PDFDocument from 'pdfkit';

const COR_PRIMARIA = '#1f3a5f';
const COR_TEXTO = '#222222';
const COR_SUAVE = '#6b7280';

// Recebe o texto da entrevista e destaca perguntas e respostas.
export default function PDFEntrevista(textoFormatado, nomeArquivo = 'entrevista.pdf') {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ size: 'A4', margin: 50, info: { Title: 'Entrevista do Candidato' } });
        const writeStream = fs.createWriteStream(nomeArquivo);
        doc.pipe(writeStream);

        const largura = doc.page.width;
        doc.rect(0, 0, largura, 80).fill(COR_PRIMARIA);
        doc.font('Helvetica-Bold').fontSize(22).fillColor('#ffffff').text('Entrevista do Candidato', 50, 30);
        doc.y = 105;
        doc.x = 50;

        for (const bruta of String(textoFormatado).split('\n')) {
            const linha = bruta.trim().replace(/;$/, '');
            if (!linha) { doc.moveDown(0.4); continue; }
            if (/^Pergunta/i.test(linha)) {
                doc.font('Helvetica-Bold').fontSize(12).fillColor(COR_PRIMARIA).text(linha, { lineGap: 2 });
            } else if (/^Resposta/i.test(linha)) {
                doc.font('Helvetica').fontSize(11).fillColor(COR_TEXTO).text(linha, { indent: 12, lineGap: 2, align: 'justify' });
            } else {
                doc.font('Helvetica').fontSize(11).fillColor(COR_SUAVE).text(linha, { lineGap: 2 });
            }
        }

        doc.end();
        writeStream.on('finish', () => resolve(nomeArquivo));
        writeStream.on('error', (err) => reject(err));
    });
}
