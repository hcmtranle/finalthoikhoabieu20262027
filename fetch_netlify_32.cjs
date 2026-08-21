const http = require('https');

http.get('https://finaltkn2627.netlify.app/', (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    const match = data.match(/<script type="module" crossorigin src="(.*?)"><\/script>/);
    if (match) {
      http.get('https://finaltkn2627.netlify.app' + match[1], (jsRes) => {
        let jsData = '';
        jsRes.on('data', (chunk) => jsData += chunk);
        jsRes.on('end', () => {
          const idxStart = jsData.indexOf('"3.2":{');
          const idxEnd = jsData.indexOf('"3.3":{', idxStart);
          const raw = jsData.substring(idxStart, idxEnd - 1);
          console.log(raw.replace(/\{/g, '{\n').replace(/,/g, ',\n'));
        });
      });
    }
  });
});
