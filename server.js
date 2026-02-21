const express = require('express');
const multer = require('multer');
const mammoth = require('mammoth');
const PDFDocument = require('pdfkit');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const docxPath = req.file.path;

    // const result = await mammoth.extractRawText({ path: docxPath });
    // const text = result.value;

    const options = {
      convertImage: mammoth.images.inline(async element => {
        const buffer = await element.read("base64");
        return { src: "data:" + element.contentType + ";base64," + buffer };
      })
    };

    const result = await mammoth.convertToHtml({ path: docxPath }, options);
    const html = result.value;
    console.log(html);
    fs.writeFileSync("output.html", html);
    return res.json({ success: true, pdf: html });;

    // fs.writeFileSync("output.html", html);

    const pdfPath = `outputs/${Date.now()}.pdf`;
    const pdfDoc = new PDFDocument();
    pdfDoc.pipe(fs.createWriteStream(pdfPath));
    pdfDoc.font('Times-Roman').fontSize(12).text(text);
    pdfDoc.end();

    res.json({ success: true, pdf: pdfPath });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message })
  }
});

app.get('/', (req, res) => {
  res.send(`
    <form action="/upload" method="post" enctype="multipart/form-data">
      <input type="file" name="file" />
      <button type="submit">Upload</button>
    </form>
  `);
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));