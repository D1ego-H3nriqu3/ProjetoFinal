import fs from 'fs';
import PDFDocument from 'pdfkit';

const COR_PRIMARIA = '#1f3a5f';
const COR_TEXTO = '#222222';
const COR_SUAVE = '#6b7280';
const COR_LINHA = '#d1d5db';

function formatarData(data) {
    if (!data) return '-';
    const d = new Date(data);
    if (isNaN(d)) return '-';
    return d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function tituloSecao(doc, titulo) {
    doc.moveDown(1);
    doc.font('Helvetica-Bold').fontSize(13).fillColor(COR_PRIMARIA).text(titulo.toUpperCase(), { characterSpacing: 1 });
    const y = doc.y + 2;
    doc.moveTo(doc.page.margins.left, y)
        .lineTo(doc.page.width - doc.page.margins.right, y)
        .lineWidth(1).strokeColor(COR_LINHA).stroke();
    doc.moveDown(0.6);
}

function campo(doc, rotulo, valor) {
    const x = doc.page.margins.left;
    const larguraRotulo = 140;
    const larguraValor = doc.page.width - doc.page.margins.right - x - larguraRotulo;
    const y = doc.y;
    const texto = valor === undefined || valor === null || valor === '' ? '-' : String(valor);

    doc.font('Helvetica-Bold').fontSize(11).fillColor(COR_SUAVE).text(rotulo, x, y, { width: larguraRotulo });
    const yRotulo = doc.y;
    doc.font('Helvetica').fontSize(11).fillColor(COR_TEXTO).text(texto, x + larguraRotulo, y, { width: larguraValor });
    doc.y = Math.max(yRotulo, doc.y) + 4;
    doc.x = x;
}

// Recebe os dados do currículo e gera um PDF organizado em seções.
export default function PDFCurriculo(curriculo, nomeArquivo = 'curriculo.pdf') {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: 'A4',
            margin: 50,
            info: { Title: `Currículo - ${curriculo.nome ?? ''}`, Author: curriculo.nome ?? '' }
        });
        const writeStream = fs.createWriteStream(nomeArquivo);
        doc.pipe(writeStream);

        const largura = doc.page.width;

        // Cabeçalho com faixa colorida
        doc.rect(0, 0, largura, 110).fill(COR_PRIMARIA);
        doc.font('Helvetica-Bold').fontSize(24).fillColor('#ffffff')
            .text(curriculo.nome || 'Currículo do Candidato', 50, 32, { width: largura - 100 });
        doc.font('Helvetica').fontSize(11).fillColor('#dbe4f0')
            .text(`${curriculo.email ?? ''}   |   ${curriculo.telefone ?? ''}`, 50, doc.y + 6, { width: largura - 100 });

        doc.y = 135;
        doc.x = 50;

        tituloSecao(doc, 'Dados pessoais');
        campo(doc, 'Data de nascimento', formatarData(curriculo.dataNascimento));
        if (curriculo.idade !== undefined) campo(doc, 'Idade', `${curriculo.idade} anos`);
        campo(doc, 'Gênero', curriculo.genero);
        campo(doc, 'E-mail', curriculo.email);
        campo(doc, 'Telefone', curriculo.telefone);

        tituloSecao(doc, 'Formação');
        campo(doc, 'Escolaridade', curriculo.formacao);
        campo(doc, 'Estudando', curriculo.estudando ? 'Sim' : 'Não');

        tituloSecao(doc, 'Objetivo profissional');
        campo(doc, 'Vaga', curriculo.vaga);
        campo(doc, 'Categoria', curriculo.categoria);

        tituloSecao(doc, 'Detalhes e informações extras');
        doc.font('Helvetica').fontSize(11).fillColor(COR_TEXTO)
            .text(curriculo.detalhesDescricao || 'Nenhuma informação adicional.', { align: 'justify', lineGap: 3 });

        // Rodapé
        const yRodape = doc.page.height - 40;
        doc.font('Helvetica').fontSize(9).fillColor(COR_SUAVE)
            .text(`Gerado em ${new Date().toLocaleDateString('pt-BR')}`, 50, yRodape, { width: largura - 100, align: 'center', lineBreak: false });

        doc.end();

        writeStream.on('finish', () => resolve(nomeArquivo));
        writeStream.on('error', (err) => reject(err));
    });
}
