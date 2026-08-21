const http = require('https');

http.get('https://finaltkn2627.netlify.app/', (res) => {
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    const match = data.match(/<script type="module" crossorigin src="(.*?)"><\/script>/);
    if (match) {
      console.log('Found JS file:', match[1]);
      http.get('https://finaltkn2627.netlify.app' + match[1], (jsRes) => {
        let jsData = '';
        jsRes.on('data', (chunk) => jsData += chunk);
        jsRes.on('end', () => {
          if (jsData.includes('"3.2":')) {
            console.log('Found 3.2 in JS bundle. Trying to extract part of it...');
            const idx = jsData.indexOf('"3.2":');
            console.log(jsData.substring(idx, idx + 500));
          } else {
            console.log('Could not find "3.2": in JS bundle.');
          }
        });
      });
    } else {
      console.log('Could not find JS module link in HTML.');
    }
  });
});
