const fs = require('fs');

let code = fs.readFileSync('src/utils/excelHelper.ts', 'utf8');

const replacement = `
            // Nếu không ghi GV, tự động gán theo cấu hình lớp
            if (!tId) {
              if (matchedCode === "TA" && cInfo?.taTeacher) {
                tId = cInfo.taTeacher;
                tName = TEACHERS_CONFIG[cInfo.taTeacher]?.short || "GV Tiếng Anh";
              } else if (matchedCode === "GDTC" && cInfo?.gdtcTeacher) {
                tId = cInfo.gdtcTeacher;
                tName = TEACHERS_CONFIG[cInfo.gdtcTeacher]?.short || "GV Thể dục";
              } else if (matchedCode === "NT(ÂN)" && cInfo?.anTeacher) {
                tId = cInfo.anTeacher;
                tName = TEACHERS_CONFIG[cInfo.anTeacher]?.short || "Cô Châu (Âm nhạc)";
              } else if (matchedCode === "TH" && cInfo?.thTeacher) {
                tId = cInfo.thTeacher;
                tName = TEACHERS_CONFIG[cInfo.thTeacher]?.short || "Thầy Thái (Tin học)";
              } else if (matchedCode === "HĐTN(CC)") {
                tId = "t_tpt_nhi";
                tName = "Cô Yến Nhi (TPT)";
              } else if (matchedCode === "TA(T-K)") {
                if (cInfo?.grade === 1) tId = "t_tatk_avs";
                else if (cInfo?.grade >= 2) tId = "t_tatk_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV TA(T-K)";
              } else if (matchedCode === "TA(BN)") {
                if (cInfo?.grade <= 2) tId = "t_tabn_1";
                else if (cInfo?.grade <= 4) tId = "t_tabn_2";
                else tId = "t_tabn_3";
                tName = TEACHERS_CONFIG[tId]?.short || "GV TA(BN)";
              } else if (matchedCode === "CDS") {
                if (cInfo?.grade <= 2) tId = "t_cds_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV CDS";
              } else if (matchedCode === "CLB Stem") {
                tId = "t_stem_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV Stem";
              } else if (matchedCode === "CLB KNS") {
                tId = "t_kns_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV KNS";
              } else if (matchedCode === "CLB Toán TD") {
                tId = "t_toantuduy_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV Toán TD";
              } else if (matchedCode === "IC3") {
                tId = "t_ic3_1";
                tName = TEACHERS_CONFIG[tId]?.short || "GV IC3";
              } else if (["TV", "Toán", "ĐĐ", "TNXH", "KH", "LSĐL", "HĐTN(CĐ)", "HĐTN(SHL)", "NT(MT)", "CN"].includes(matchedCode)) {
                tId = defaultGVCNId;
                tName = defaultGVCNName;
              } else {
                tId = defaultGVCNId;
                tName = defaultGVCNName;
              }
            }
`;

code = code.replace(/\/\/ Nếu không ghi GV, tự động gán theo cấu hình lớp[\s\S]*?\} else \{\n                tId = defaultGVCNId;\n                tName = defaultGVCNName;\n              \}\n            \}/, replacement.trim());

fs.writeFileSync('src/utils/excelHelper.ts', code);
