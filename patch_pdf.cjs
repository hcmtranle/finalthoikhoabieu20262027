const fs = require('fs');
let code = fs.readFileSync('src/utils/pdfExportHelper.ts', 'utf-8');

const printCss = `
      @media print {
        /* Ẩn toàn bộ giao diện hiện tại */
        body > *:not(#print-container-temp):not(script):not(style) {
          display: none !important;
        }
        
        /* Chỉ hiển thị container in */
        #print-container-temp {
          display: block !important;
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          margin: 0;
          padding: 0;
          background: white;
          color: black;
          page-break-inside: avoid;
        }

        /* Ẩn các nút bấm bên trong bản in */
        #print-container-temp .no-print,
        #print-container-temp button {
          display: none !important;
        }

        /* Ép vừa khít 1 trang A4 ngang */
        @page {
          size: A4 landscape;
          margin: 5mm;
        }

        /* Thu nhỏ các thành phần để vừa 1 mặt giấy */
        #print-container-temp table {
          page-break-inside: avoid !important;
        }
        #print-container-temp tr {
          page-break-inside: avoid !important;
          page-break-after: auto !important;
        }
      }
`;

code = code.replace(/@media print \{[\s\S]*?size: A4 landscape;\s+margin: 8mm 10mm;\s+\}\s+\}/, printCss.trim());
fs.writeFileSync('src/utils/pdfExportHelper.ts', code);
