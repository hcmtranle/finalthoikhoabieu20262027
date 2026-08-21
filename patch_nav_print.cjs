const fs = require('fs');
let code = fs.readFileSync('src/components/Navigation.tsx', 'utf-8');

const regex = /<button\s+onClick=\{onPrint\}[\s\S]*?<\/button>/;
code = code.replace(regex, '');
fs.writeFileSync('src/components/Navigation.tsx', code);
