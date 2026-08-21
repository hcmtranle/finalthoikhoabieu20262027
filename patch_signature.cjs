const fs = require('fs');
let code = fs.readFileSync('src/components/TeacherView.tsx', 'utf-8');

code = code.replace(/<div className="font-bold text-slate-900">Hồ Thị Ngọc Diễm<\/div>/g, '');

fs.writeFileSync('src/components/TeacherView.tsx', code);
