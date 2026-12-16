// 三方同步核对：本地文件 vs GitHub 仓库 main
// 用法: node scripts/sync-check.cjs
// 退出码 0=完全一致 1=有差异(漏推/未同步) 2=检查失败
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'..');
const SKIP_DIRS=new Set(['node_modules','.git','.signing','.venv','.tmp_mt','target','icons','assets']);
const LOCAL_ONLY=new Set(['open-mt.ps1','watchdog.ps1','启动MT-Music.bat','本地部署说明.txt','server/login-qr.js','server/test-interface.js','src-tauri/Cargo.lock']);
const SKIP_FILES=new Set(['server/.cookie','login-qr.png','ls_send.js','ls_send.py']);
const SKIP_EXT=new Set(['.apk','.exe','.log','.b64','.webp','.jpg','.png']);
function walk(dir,base=''){let out=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 if(e.isDirectory()){if(!SKIP_DIRS.has(e.name))out=out.concat(walk(path.join(dir,e.name),base+e.name+'/'));}
 else{const rel=base+e.name;if(!LOCAL_ONLY.has(rel)&&!rel.startsWith('mockup-')&&!SKIP_FILES.has(rel)&&!SKIP_EXT.has(path.extname(e.name).toLowerCase()))out.push(rel);}}return out;}
function gitBlobSha(buf){return crypto.createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');}
(async()=>{
 const local={};for(const f of walk(ROOT))local[f]=gitBlobSha(fs.readFileSync(path.join(ROOT,f)));
 const res=await fetch('https://api.github.com/repos/ggl3322/MT-MUSIC/git/trees/main?recursive=1',{headers:{'User-Agent':'mt-sync-check'}});
 if(!res.ok){console.log('GitHub API 失败',res.status,await res.text().then(t=>t.slice(0,200)));process.exit(2);}
 const tree=await res.json();const remote={};
 for(const t of tree.tree)if(t.type==='blob')remote[t.path]=t.sha;
 const onlyLocal=Object.keys(local).filter(f=>!(f in remote));
 const onlyRemote=Object.keys(remote).filter(f=>!(f in local)&&!SKIP_EXT.has(path.extname(f).toLowerCase())&&!f.startsWith('.github/')&&!f.startsWith('src-tauri/'));
 const diff=Object.keys(local).filter(f=>f in remote&&local[f]!==remote[f]);
 console.log(`本地 ${Object.keys(local).length} 个文件，仓库 ${Object.keys(remote).length} 个`);
 if(onlyLocal.length)console.log('本地有、仓库没有(漏推):\n  '+onlyLocal.join('\n  '));
 if(diff.length)console.log('内容不一致(改了没推/推了旧的):\n  '+diff.join('\n  '));
 if(onlyRemote.length)console.log('仓库有、本地没有(本地落后):\n  '+onlyRemote.join('\n  '));
 if(!onlyLocal.length&&!diff.length&&!onlyRemote.length){console.log('三方一致，没有漏推');process.exit(0);}
 process.exit(1);
})();
