const path=require('path');
const be=process.argv[2], fe=process.argv[3];
const nav=require(path.join(be,'model/navigator-data.js')).data;
const fnav=require(path.join(fe,'src/assets/js/navigator-data.js'));
const fs=require('fs');
fs.writeFileSync('navigator.json',JSON.stringify(nav));
fs.writeFileSync('navigator_frontend.json',JSON.stringify(fnav.data||fnav.default||fnav));
