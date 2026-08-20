import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * Xuất Thời khóa biểu Lớp học thành file PDF khổ ngang A4 (1 trang duy nhất)
 */
export async function exportClassTimetableToPdf(elementId: string, className: string): Promise<void> {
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
    pdf.save(`TKB_Lop_${className}_A4_Ngang.pdf`);
  } catch (error) {
    console.error("Lỗi xuất PDF:", error);
    // Fallback: Mở hộp thoại in nếu trình duyệt chặn canvas
    window.print();
  }
}

/**
 * Kích hoạt lệnh In trực tiếp
 */
export function triggerDirectPrint(): void {
  window.print();
}
