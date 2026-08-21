const fs = require('fs');
let code = fs.readFileSync('src/components/TeacherView.tsx', 'utf-8');

const regex = /<div className="font-bold uppercase text-slate-900">BAN GIÁM HIỆU \/ TỔ TRƯỞNG CHUYÊN MÔN<\/div>\s*<div className="text-\[11px\] text-slate-500 italic">\(Duyệt và ký tên\)<\/div>/;
const replaceWith = `<div className="font-bold uppercase text-slate-900">BAN GIÁM HIỆU</div>
              <div className="font-bold uppercase text-slate-900 mb-16">HIỆU TRƯỞNG</div>
              <div className="font-bold text-slate-900">Hồ Thị Ngọc Diễm</div>`;

code = code.replace(regex, replaceWith);
fs.writeFileSync('src/components/TeacherView.tsx', code);
