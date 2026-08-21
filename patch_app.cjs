const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// 1. Add fetching logic inside useEffect
const useEffectFetch = `
  useEffect(() => {
    fetch('/api/schedule')
      .then(res => res.json())
      .then(data => {
        if (data && data.schedule) {
          setSchedule(data.schedule);
          // Sync it to localStorage as well just in case
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data.schedule));
        }
      })
      .catch(err => console.error("Could not fetch schedule from server:", err));
  }, []);
`;

// Insert after the state declarations
code = code.replace(/const \[toastMessage, setToastMessage\] = useState<string \| null>\(null\);/, useEffectFetch + '\n  const [toastMessage, setToastMessage] = useState<string | null>(null);');

// 2. Update saveSchedule to also POST to /api/schedule
const newSaveSchedule = `
  const saveSchedule = (newSched: FullSchedule) => {
    setSchedule(newSched);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newSched));
      // Save to server so it's globally persistent
      fetch('/api/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ schedule: newSched })
      }).catch(err => console.error("Error saving schedule to server:", err));
    } catch (e) {
      console.error("LocalStorage save error:", e);
    }
  };
`;

code = code.replace(/const saveSchedule = \([^}]+\) => \{[\s\S]*?catch \(e\) \{[^}]+\}\n  \};/, newSaveSchedule.trim());

fs.writeFileSync('src/App.tsx', code);
