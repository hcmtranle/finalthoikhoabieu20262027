const fs = require('fs');
let code = fs.readFileSync('src/components/Header.tsx', 'utf-8');

// Remove: <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-bold uppercase tracking-wider">\n                  V2.4 (tkbnak2627V2)\n                </span>
const badgeRegex = /<span className="text-\[10px\].*?V2\.4.*?<\/span>/s;
code = code.replace(badgeRegex, '');

// Update Tải Zip (tkbnak2627V2) to Tải Zip
code = code.replace(/Tải Zip \(tkbnak2627V2\)/g, 'Tải Zip');
code = code.replace(/Tải gói mã nguồn hoàn chỉnh tkbnak2627V2\.zip để đưa lên GitHub branch mới/g, 'Tải gói mã nguồn hoàn chỉnh dạng .zip');

// Add onPrintAll prop to interface
code = code.replace(/currentSchedule: FullSchedule;\n\}/, 'currentSchedule: FullSchedule;\n  onPrintAll: () => void;\n}');
code = code.replace(/currentSchedule\n\}\) => \{/, 'currentSchedule,\n  onPrintAll\n}) => {');

// Add Xuất PDF button next to Tải Zip
const printButton = `{isAdmin && (
              <button
                onClick={onPrintAll}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold border border-blue-400/40 shadow-md transition flex items-center gap-1.5"
                title="Xuất PDF khổ ngang tất cả các lớp toàn trường"
              >
                <span>🖨️</span>
                <span>In / Xuất PDF Toàn Trường</span>
              </button>
            )}`;

code = code.replace(/\{isAdmin && \(\s*<button\s*onClick=\{handleDownloadZip\}/, printButton + '\n            {isAdmin && (\n              <button\n                onClick={handleDownloadZip}');

fs.writeFileSync('src/components/Header.tsx', code);
