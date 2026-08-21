const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

const newFooter = `<footer className="bg-slate-900 text-slate-400 text-center py-6 text-xs mt-auto border-t border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4">
          <p className="font-semibold text-slate-300 mb-1">
            Copyright: TRƯỜNG TIỂU HỌC NGUYỄN AN KHƯƠNG
          </p>
          <p className="mb-2">
            Hiệu trưởng: Hồ Thị Ngọc Diễm
          </p>
          <p className="text-slate-500">
            Hệ thống Thời khóa biểu tự động hóa & Lịch báo giảng của giáo viên - Version 1.0
          </p>
        </div>
      </footer>`;

code = code.replace(/<footer className="bg-slate-900 text-slate-400 text-center py-6 text-xs mt-auto border-t border-slate-800 no-print">[\s\S]*?<\/footer>/, newFooter);

// Also remove onPrint={handlePrint} from <Navigation />
code = code.replace(/onPrint=\{handlePrint\}/, '');

fs.writeFileSync('src/App.tsx', code);
