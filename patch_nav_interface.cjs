const fs = require('fs');
let code = fs.readFileSync('src/components/Navigation.tsx', 'utf-8');

code = code.replace(/\s*onPrint:\s*\(\)\s*=>\s*void;/, '');
code = code.replace(/\s*onPrint,/, '');
fs.writeFileSync('src/components/Navigation.tsx', code);
