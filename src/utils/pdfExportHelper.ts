import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * Xuất Bảng Thời khóa biểu / Báo giảng thành file PDF khổ ngang A4 (1 trang duy nhất)
 */
export async function exportClassTimetableToPdf(elementId: string, titleName: string): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    alert("Không tìm thấy bảng thời khóa biểu để xuất PDF!");
    return;
  }

  try {
    // Render element thành canvas chất lượng cao
    const canvas = await html2canvas(element, {
      scale: 2, // 2x scale for sharp text & crisp lines
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: element.scrollWidth
    });

    const imgData = canvas.toDataURL('image/png');

    // Khởi tạo file PDF A4 khổ ngang (Landscape: 297mm x 210mm)
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = 297;
    const pdfHeight = 210;
    const margin = 8; // 8mm margin
    const availableWidth = pdfWidth - margin * 2;
    const availableHeight = pdfHeight - margin * 2;

    const imgWidth = canvas.width;
    const imgHeight = canvas.height;

    // Tính tỷ lệ co giãn để vừa khít 1 trang A4 ngang
    const ratio = Math.min(availableWidth / imgWidth, availableHeight / imgHeight);
    const renderWidth = imgWidth * ratio;
    const renderHeight = imgHeight * ratio;

    // Căn giữa trang giấy A4
    const posX = margin + (availableWidth - renderWidth) / 2;
    const posY = margin + (availableHeight - renderHeight) / 2;

    pdf.addImage(imgData, 'PNG', posX, posY, renderWidth, renderHeight, undefined, 'FAST');
    const safeTitle = titleName.replace(/[^a-zA-Z0-9_\u00C0-\u1EF9]/g, '_');
    pdf.save(`TKB_${safeTitle}_A4_Ngang.pdf`);
  } catch (error) {
    console.error("Lỗi xuất PDF:", error);
    // Fallback: Mở in trực tiếp
    printElementDirectly(elementId, titleName);
  }
}

/**
 * Lệnh In trực tiếp hỗ trợ cả môi trường iFrame và trình duyệt độc lập
 */
export function printElementDirectly(elementId: string, titleName: string = "Thời Khóa Biểu"): void {
  const element = document.getElementById(elementId);
  if (!element) {
    window.print();
    return;
  }

  try {
    // Tạo iframe ẩn chuyên biệt cho lệnh in để không bị ảnh hưởng bởi iFrame sandbox
    const printFrame = document.createElement('iframe');
    printFrame.style.position = 'fixed';
    printFrame.style.right = '0';
    printFrame.style.bottom = '0';
    printFrame.style.width = '0';
    printFrame.style.height = '0';
    printFrame.style.border = '0';
    document.body.appendChild(printFrame);

    const frameDoc = printFrame.contentWindow?.document || printFrame.contentDocument;
    if (!frameDoc) {
      window.print();
      return;
    }

    // Thu thập toàn bộ style hiện có của trang web
    let stylesHtml = '';
    const styleElements = document.querySelectorAll('style, link[rel="stylesheet"]');
    styleElements.forEach(s => {
      stylesHtml += s.outerHTML;
    });

    frameDoc.open();
    frameDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${titleName}</title>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          ${stylesHtml}
          <style>
            @page {
              size: A4 landscape;
              margin: 8mm 10mm;
            }
            body {
              background: white !important;
              color: black !important;
              font-family: system-ui, -apple-system, sans-serif;
              margin: 0;
              padding: 0;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .no-print, button {
              display: none !important;
            }
            table {
              width: 100% !important;
              border-collapse: collapse !important;
            }
            th, td {
              border-color: #94a3b8 !important;
            }
          </style>
        </head>
        <body class="p-2">
          ${element.outerHTML}
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.focus();
                window.print();
              }, 250);
            };
          </script>
        </body>
      </html>
    `);
    frameDoc.close();

    // Dọn dẹp sau khi in
    setTimeout(() => {
      if (printFrame.parentNode) {
        printFrame.parentNode.removeChild(printFrame);
      }
    }, 4000);
  } catch (err) {
    console.warn("Thử phương thức in dự phòng:", err);
    window.print();
  }
}
