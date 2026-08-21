const fs = require('fs');
let code = fs.readFileSync('src/utils/pdfExportHelper.ts', 'utf-8');

code = code.replace(/const clone = element\.cloneNode\(true\) as HTMLElement;/, "const clone = element.cloneNode(true) as HTMLElement;\n    clone.classList.remove('hidden');");

fs.writeFileSync('src/utils/pdfExportHelper.ts', code);
