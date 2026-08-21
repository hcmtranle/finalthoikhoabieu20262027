const fs = require('fs');

let code = fs.readFileSync('src/components/QuickEditCellModal.tsx', 'utf8');

const replacement = `
  // Tự động gợi ý GV khi đổi môn
  const handleSubjectChange = (subCode: string) => {
    setSelectedSubject(subCode);
    if (subCode === "TA" && cInfo?.taTeacher) {
      setSelectedTeacherId(cInfo.taTeacher);
    } else if (subCode === "GDTC" && cInfo?.gdtcTeacher) {
      setSelectedTeacherId(cInfo.gdtcTeacher);
    } else if (subCode === "NT(ÂN)" && cInfo?.anTeacher) {
      setSelectedTeacherId(cInfo.anTeacher);
    } else if (subCode === "TH" && cInfo?.thTeacher) {
      setSelectedTeacherId(cInfo.thTeacher);
    } else if (subCode === "HĐTN(CC)") {
      setSelectedTeacherId("t_tpt_nhi");
    } else if (subCode === "TA(T-K)") {
      if (cInfo?.grade === 1) setSelectedTeacherId("t_tatk_avs");
      else if (cInfo?.grade >= 2) setSelectedTeacherId("t_tatk_1"); 
    } else if (subCode === "TA(BN)") {
      if (cInfo?.grade <= 2) setSelectedTeacherId("t_tabn_1");
      else if (cInfo?.grade <= 4) setSelectedTeacherId("t_tabn_2");
      else setSelectedTeacherId("t_tabn_3");
    } else if (subCode === "CDS") {
      if (cInfo?.grade <= 2) setSelectedTeacherId("t_cds_1");
    } else if (subCode === "CLB Stem") {
      setSelectedTeacherId("t_stem_1");
    } else if (subCode === "CLB KNS") {
      setSelectedTeacherId("t_kns_1");
    } else if (subCode === "CLB Toán TD") {
      setSelectedTeacherId("t_toantuduy_1");
    } else if (subCode === "IC3") {
      setSelectedTeacherId("t_ic3_1");
    } else if (["TV", "Toán", "ĐĐ", "TNXH", "KH", "LSĐL", "HĐTN(CĐ)", "HĐTN(SHL)", "NT(MT)", "CN"].includes(subCode)) {
      setSelectedTeacherId(cInfo?.gvcn || "");
    }
  };
`;

code = code.replace(/  \/\/ Tự động gợi ý GV khi đổi môn[\s\S]*?setSelectedTeacherId\(cInfo\?\.gvcn \|\| ""\);\n    \}\n  \};/, replacement.trim());

fs.writeFileSync('src/components/QuickEditCellModal.tsx', code);
