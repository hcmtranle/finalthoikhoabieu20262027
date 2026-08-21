const fs = require('fs');
let code = fs.readFileSync('src/components/TeacherView.tsx', 'utf-8');

code = code.replace(/\{\/\* Lệnh In A4 Ngang \*\/\}[\s\S]*?<\/button>/, '');
fs.writeFileSync('src/components/TeacherView.tsx', code);
