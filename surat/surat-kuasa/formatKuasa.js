/**
 * Creates the document structure for a Power of Attorney letter.
 * @param {object} data - The form data object.
 * @returns {Array} An array of docx elements.
 */
function formatKuasa(data) {
    const { Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType } = docx;
    
    // Using a table for the two-column signature
    const signatureTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [4500, 4500],
        borders: docx.TableBorders.NONE,
        rows: [
            new TableRow({
                children: [
                    new TableCell({ children: [new Paragraph({ text: "PEMBERI KUASA", alignment: AlignmentType.CENTER })] }),
                    new TableCell({ children: [new Paragraph({ text: "PENERIMA KUASA", alignment: AlignmentType.CENTER })] }),
                ],
            }),
             new TableRow({
                children: [
                    new TableCell({ children: [new Paragraph({ text: " ", spacing: { after: 1200 } })] }),
                    new TableCell({ children: [new Paragraph({ text: " ", spacing: { after: 1200 } })] }),
                ],
            }),
             new TableRow({
                children: [
                    new TableCell({ children: [new Paragraph({ text: data.namaPemberi.toUpperCase(), bold: true, alignment: AlignmentType.CENTER })] }),
                    new TableCell({ children: [new Paragraph({ text: data.namaPenerima.toUpperCase(), bold: true, alignment: AlignmentType.CENTER })] }),
                ],
            }),
        ],
    });

    return [
        new Paragraph({ text: "SURAT KUASA", bold: true, underline: {}, alignment: AlignmentType.CENTER, spacing: { after: 400 } }),
        new Paragraph({ text: "Yang bertanda tangan di bawah ini :", spacing: { after: 200 } }),
        new Paragraph({ children: [ new TextRun({ text: `Nama\t\t: ${data.namaPemberi.toUpperCase()}` })] }),
        new Paragraph({ children: [ new TextRun({ text: `Alamat\t\t: ${data.alamatPemberi}` })] }),
        new Paragraph({ children: [ new TextRun({ text: `No. KTP\t\t: ${data.ktpPemberi}` })] , spacing: { after: 200 } }),
        new Paragraph({ text: "Selanjutnya disebut Pemberi Kuasa", spacing: { after: 400 } }),
        new Paragraph({ text: "Dengan ini memberikan kuasa kepada:", spacing: { after: 200 } }),
        new Paragraph({ children: [ new TextRun({ text: `Nama\t\t: ${data.namaPenerima.toUpperCase()}` })] }),
        new Paragraph({ children: [ new TextRun({ text: `Alamat\t\t: ${data.alamatPenerima}` })] }),
        new Paragraph({ children: [ new TextRun({ text: `No. KTP\t\t: ${data.ktpPenerima}` })] , spacing: { after: 200 } }),
        new Paragraph({ text: "Selanjutnya disebut Penerima Kuasa", spacing: { after: 200 } }),
        new Paragraph({ text: `Yang mempunyai hubungan ${data.hubungan} dari Pemberi Kuasa.`, spacing: { after: 400 } }),
        new Paragraph({ text: "KHUSUS", bold: true, alignment: AlignmentType.CENTER, spacing: { after: 200 } }),
        new Paragraph({ text: `Untuk sewaktu-waktu bertindak atas nama PEMBERI KUASA melakukan ${data.tujuanKuasa} di ${data.lokasiKuasa}.`, alignment: AlignmentType.JUSTIFY }),
        new Paragraph({ text: "Surat kuasa ini berlaku secara efektif sejak ditandatangani dan akan terus berlaku hingga urusan tersebut selesai.", spacing: { after: 400 }, alignment: AlignmentType.JUSTIFY }),
        new Paragraph({ text: "Demikian surat kuasa ini dibuat untuk dapat dipergunakan sebagaimana seharusnya.", spacing: { after: 400 } }),
        new Paragraph({ text: `${data.tempatSurat}, ${new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}`, spacing: { after: 400 } }),
        signatureTable,
    ];
}