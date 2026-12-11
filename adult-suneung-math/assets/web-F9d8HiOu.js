async function r(a){try{if(navigator.share)return await navigator.share({text:a}),"native"}catch{}try{return await navigator.clipboard.writeText(a),"copied"}catch{return"failed"}}const n={kind:"web",ads:!1,async init(){},share(a,t){return r(`${a}
${location.origin}${location.pathname}${t?`#${t}`:""}`)},onBack(){return()=>{}},close(){}};export{n as webPlatform};
