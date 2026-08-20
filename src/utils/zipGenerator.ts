import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { FullSchedule } from '../types/tkb';

/**
 * Tạo file ZIP chứa toàn bộ dự án phiên bản V2 (tkbnak2627V2.zip) để tải về
 */
export async function downloadProjectZip(currentSchedule: FullSchedule) {
  const zip = new JSZip();

  // Đọc nội dung các file hiện có qua fetch hoặc tạo trực tiếp
  try {
    // 1. initial_schedule.json cập nhật theo schedule hiện tại
    const scheduleExport = {
      version: "V2.4-tkbnak2627V2",
      school_info: {
        name: "Trường Tiểu học Nguyễn An Khương",
        district: "UỶ BAN NHÂN DÂN PHƯỜNG ĐÔNG HƯNG THUẬN",
        principal: "Hồ Thị Ngọc Diễm",
        year: "2026 - 2027",
        scale: "29 Lớp học (Khối 1 - 5) | 57 Giáo viên",
        admin_pass: "Tram@0211"
      },
      days: ["T2", "T3", "T4", "T5", "T6"],
      schedule: currentSchedule
    };
    zip.file("initial_schedule.json", JSON.stringify(scheduleExport, null, 2));

    // 2. Fetch data.js, solver.js, app.js, style.css, README.md, netlify.toml, index.html
    const fileList = ['data.js', 'solver.js', 'app.js', 'style.css', 'README.md', 'netlify.toml'];
    for (const f of fileList) {
      try {
        const res = await fetch(`/${f}`);
        if (res.ok) {
          const text = await res.text();
          zip.file(f, text);
        }
      } catch (err) {
        console.warn(`Could not fetch ${f} for zip:`, err);
      }
    }

    // Tạo file README nâng cấp cho branch tkbnak2627V2
    const readmeContent = `# HỆ THỐNG THỜI KHÓA BIỂU TỰ ĐỘNG — PHIÊN BẢN V2.4 (tkbnak2627V2)
## TRƯỜNG TIỂU HỌC NGUYỄN AN KHƯƠNG — PHƯỜNG ĐÔNG HƯNG THUẬN
---
### 🌟 CÁC TÍNH NĂNG MỚI ĐƯỢC BỔ SUNG TRONG PHIÊN BẢN tkbnak2627V2:
1. **Upload Thời Khóa Biểu cho Lớp Cụ Thể (Admin):**
   - Hỗ trợ tải file mẫu Excel (.xlsx), chỉnh sửa và Upload đè trực tiếp cho bất kỳ lớp nào trong 29 lớp.
   - Lưu trữ tức thì vào hệ thống LocalStorage / State.
   - Cho phép chỉnh sửa nhanh từng ô tiết ngay trên giao diện trực quan.

2. **Cập Nhật Cho Lịch Báo Giảng Của Giáo Viên Bộ Môn:**
   - Nút bấm đồng bộ thông minh: Quét toàn bộ 29 lớp và tự động tái cấu trúc Lịch Báo Giảng tuần chi tiết cho 57 giáo viên (9 GV bộ môn, 18 GV liên kết, 29 GVCN).
   - Tự động phát hiện và cảnh báo các tiết bị trùng lịch giáo viên.
   - Hỗ trợ In A4 và Xuất Excel trọn bộ Lịch Báo Giảng của toàn bộ Tổ Bộ môn.

3. **Giao Diện Thân Thiện & Đẹp Mắt Cho Tiểu Học:**
   - Gam màu pastel ấm áp, tươi sáng, icon môn học sinh động (📖, 📐, 🇬🇧, ⚽, 🎨, 🎵, 💻...).
   - Đạt chuẩn 16/16 quy tắc sư phạm Bộ GD&ĐT (Khóa cứng cặp 2 tiết Tiếng Anh, giãn cách ngày các môn 2 tiết/tuần, ưu tiên môn học...).

---
### 🚀 HƯỚNG DẪN TẠO BRANCH MỚI GITHUB VỚI TÊN \`tkbnak2627V2\`:
1. Giải nén file \`tkbnak2627V2.zip\`.
2. Mở repository trên GitHub, tạo branch mới có tên **\`tkbnak2627V2\`**.
3. Kéo thả toàn bộ các file trong thư mục đã giải nén vào branch mới và bấm **Commit changes**.
4. Khi cần khôi phục lại phiên bản cũ, Thầy chỉ cần switch branch về nhánh cũ trên GitHub.
`;
    zip.file("README.md", readmeContent);

    // Tạo blob và download
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "tkbnak2627V2.zip");
  } catch (err) {
    console.error("Lỗi đóng gói zip:", err);
  }
}
