const fs = require('fs');
const path = require('path');
const os = require('os');
const { PDFDocument, StandardFonts } = require('pdf-lib');

async function GenPdf(req, res){
    try {
        const osData = req.osData;
        const pdfPath = path.join(__dirname, './assets/model.pdf');
        const existingPdfBytes = fs.readFileSync(pdfPath);
        const pdfDoc =  await PDFDocument.load(existingPdfBytes);
        const pages = pdfDoc.getPages();
        const firstPage = pages[0];
        const { height } = firstPage.getSize();
        const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const dataFormatted = formatStringBR(osData.dateIssue);
        console.log(dataFormatted)

        //-------------------------------------------------------------------//

        firstPage.drawText(dataFormatted.dd, { x: 445, y: 750, size: 10, font: helveticaFont });
        firstPage.drawText(dataFormatted.mm, { x: 480, y: 750, size: 10, font: helveticaFont });
        firstPage.drawText(dataFormatted.year, { x: 512, y: 750, size: 10, font: helveticaFont });

        firstPage.drawText(osData.name, { x: 115, y: height / 2 + 258, size: 10, font: helveticaFont });
        firstPage.drawText(osData.device, { x: 80, y: height / 2 + 148, size: 10, font: helveticaFont });

        if(osData.isGuaranted === true){
            firstPage.drawText('x', { x: 430, y: height / 2 + 154, size: 10, font: helveticaFont });
        }else if(osData.isGuaranted === false){
            firstPage.drawText('x', { x: 491, y: height / 2 + 154, size: 10, font: helveticaFont });
        }

        firstPage.drawText(osData.clientDeport, { x: 80, y: height / 2 + 90, size: 10, font: helveticaFont });

        let initialYService = 407;

        for (let service of osData.services){
            firstPage.drawText(service.name, { x: 75, y:  initialYService, size: 10, font: helveticaFont });
            firstPage.drawText(service.price, { x: 250, y:  initialYService, size: 10, font: helveticaFont });
            initialYService-=25;
        }
        
        let initialYPayment = 407;
        for(let payment of osData.payments){
            if(payment.mode == 'Crédito'){
                firstPage.drawText(payment.mode, { x: 380, y: initialYPayment, size: 10, font: helveticaFont });
                firstPage.drawText(payment.installments, { x: 415, y: initialYPayment, size: 10, font: helveticaFont });
                firstPage.drawText(payment.value, { x: 476, y: initialYPayment, size: 10, font: helveticaFont });
            }
            firstPage.drawText(payment.mode, { x: 380, y: initialYPayment, size: 10, font: helveticaFont });
            firstPage.drawText(payment.value, { x: 476, y: initialYPayment, size: 10, font: helveticaFont });
            initialYPayment-=25;
        }
        firstPage.drawText(osData.totalValue, { x: 476, y: 334, size: 10, font: helveticaFont });


        //------------------------------------------------------------------//

        const desktopPath = path.join(os.homedir(), 'Desktop', 'Garantias');
        if (!fs.existsSync(desktopPath)) {
            fs.mkdirSync(desktopPath, { recursive: true });
        }

        // Nome do arquivo de saída
        const outputFileName = 'garantia ' + osData.name + " " + osData.device + " " + `${dataFormatted.dd}-${dataFormatted.mm}-${dataFormatted.year}` +'.pdf';
        const outputPath = path.join(desktopPath, outputFileName);

        // Salvar PDF
        const pdfBytes = await pdfDoc.save();
        fs.writeFileSync(outputPath, pdfBytes);

        console.log('✅ PDF salvo com sucesso!');
        res.status(200).json({
            isSucess: true,
            message: 'PDF gerado com sucesso'
        });
    } catch (e){
        console.log(e);
        res.status(400).json({isSucess: false})
    }
}

function formatStringBR(dateString) {
  const [year, month, day] = dateString.split('-');
  // Garante dois dígitos para dia e mês
  const dd = day.padStart(2, '0');
  const mm = month.padStart(2, '0');
  return {dd, mm, year};
}

module.exports = {GenPdf}