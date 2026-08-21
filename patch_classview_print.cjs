const fs = require('fs');
let code = fs.readFileSync('src/components/ClassView.tsx', 'utf-8');

// The pattern looks like:
// {/* Lệnh In A4 Ngang */}
// <button
//   onClick={() => printElementDirectly('classTimetablePrintArea', `TKB_Lop_${selectedClass}`)}
//   className="px-3.5 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
//   title="In trực tiếp Thời khóa biểu Lớp (Khổ ngang A4 chuẩn 1 mặt giấy)"
// >
//   <span>🖨️</span>
//   <span>In A4 Ngang</span>
// </button>

code = code.replace(/\{\/\* Lệnh In A4 Ngang \*\/\}[\s\S]*?<\/button>/, '');
fs.writeFileSync('src/components/ClassView.tsx', code);
