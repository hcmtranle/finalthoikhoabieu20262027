const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Add import
code = code.replace(/import \{ Header \} from '.\/components\/Header';/, "import { Header } from './components/Header';\nimport { AllClassesPrintView } from './components/AllClassesPrintView';\nimport { printElementDirectly } from './utils/pdfExportHelper';");

// Add onPrintAll function inside App
const printAllFn = `
  const handlePrintAll = () => {
    printElementDirectly('allClassesPrintArea', 'TKB_Toan_Truong');
  };
`;
code = code.replace(/const showToast = /, printAllFn + '\n  const showToast = ');

// Add onPrintAll={handlePrintAll} to Header
code = code.replace(/currentSchedule=\{schedule\}/, 'currentSchedule={schedule}\n        onPrintAll={handlePrintAll}');

// Add <AllClassesPrintView schedule={schedule} /> at the bottom inside main content
code = code.replace(/<\/main>/, '  <AllClassesPrintView schedule={schedule} />\n      </main>');

fs.writeFileSync('src/App.tsx', code);
