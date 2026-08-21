import * as htmlToImage from 'html-to-image';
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
    // Render element thành PNG bằng html-to-image (hỗ trợ oklch và modern CSS)
    const imgData = await htmlToImage.toPng(element, {
      quality: 1.0,
      pixelRatio: 2, // 2x scale for sharp text
      backgroundColor: '#ffffff'
    });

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

    // Lấy kích thước ảnh để tính tỷ lệ
    const img = new Image();
    img.src = imgData;
    await new Promise((resolve) => {
      img.onload = resolve;
    });

    const imgWidth = img.width;
    const imgHeight = img.height;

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
    // Xóa container cũ nếu còn sót lại
    const oldContainer = document.getElementById('print-container-temp');
    if (oldContainer) {
      oldContainer.remove();
    }
    const oldStyle = document.getElementById('print-style-temp');
    if (oldStyle) {
      oldStyle.remove();
    }

    // Tạo một container mới chứa bản sao của element
    const printContainer = document.createElement('div');
    printContainer.id = 'print-container-temp';
    
    // Sao chép nội dung element
    const clone = element.cloneNode(true) as HTMLElement;
    clone.classList.remove('hidden');
    printContainer.appendChild(clone);
    document.body.appendChild(printContainer);

    // Chèn CSS chuyên dụng cho chế độ in
    const style = document.createElement('style');
    style.id = 'print-style-temp';
    style.textContent = `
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

      /* Ẩn container in trên màn hình thường */
      @media screen {
        #print-container-temp {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(style);

    // Đổi tiêu đề tài liệu tạm thời để tên file in/PDF đẹp hơn
    const originalTitle = document.title;
    document.title = titleName;

    // Gọi lệnh in của trình duyệt
    setTimeout(() => {
      window.print();
      
      // Phục hồi lại sau khi in (chờ một chút để hộp thoại in xuất hiện xong)
      setTimeout(() => {
        document.title = originalTitle;
        if (printContainer.parentNode) {
          printContainer.parentNode.removeChild(printContainer);
        }
        if (style.parentNode) {
          style.parentNode.removeChild(style);
        }
      }, 1000);
    }, 100);

  } catch (err) {
    console.warn("Thử phương thức in dự phòng:", err);
    window.print();
  }
}
