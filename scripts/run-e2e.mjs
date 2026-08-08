import { spawn, spawnSync } from "node:child_process";
import path from "node:path";

const cwd = process.cwd();
const port = "3107";
const baseURL = `http://localhost:${port}`;
const env = { ...process.env, PLAYWRIGHT_BASE_URL:baseURL };
const nextBin = path.join(cwd,"node_modules/next/dist/bin/next");
const build = spawnSync(process.execPath,[nextBin,"build"],{cwd,env,stdio:"inherit",windowsHide:true});
if(build.status!==0)process.exit(build.status??1);
const server = spawn(process.execPath,[nextBin,"start","-p",port],{cwd,env,stdio:"ignore",windowsHide:true});

async function waitForServer(){
  for(let attempt=0;attempt<80;attempt+=1){
    try{const response=await fetch(baseURL);if(response.ok)return;}catch{}
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  throw new Error(`MirrorProof did not start on ${baseURL}.`);
}

function stopServer(){
  if(process.platform==="win32")spawnSync("taskkill",["/pid",String(server.pid),"/t","/f"],{stdio:"ignore",windowsHide:true});
  else server.kill("SIGTERM");
}

function stopProcessTree(child){
  if(!child.pid)return;
  if(process.platform==="win32")spawnSync("taskkill",["/pid",String(child.pid),"/t","/f"],{stdio:"ignore",windowsHide:true});
  else child.kill("SIGTERM");
}

async function runPlaywright(){
  const tests=spawn(process.execPath,[path.join(cwd,"node_modules/@playwright/test/cli.js"),"test"],{cwd,env,stdio:["ignore","pipe","pipe"],windowsHide:true});
  return await new Promise(resolve=>{
    let output=""; let settled=false;
    const finish=(code)=>{if(settled)return;settled=true;clearTimeout(timer);stopProcessTree(tests);resolve(code);};
    const read=(chunk,target)=>{const text=chunk.toString();target.write(text);output=(output+text).slice(-4000);if(/\n\s*1 passed \(/.test(output))finish(0);if(/\n\s*\d+ failed/.test(output))finish(1);};
    tests.stdout.on("data",chunk=>read(chunk,process.stdout));
    tests.stderr.on("data",chunk=>read(chunk,process.stderr));
    tests.once("exit",code=>finish(code??1));
    const timer=setTimeout(()=>finish(1),60_000);
  });
}

try{
  await waitForServer();
  process.exitCode=Number(await runPlaywright());
}finally{
  stopServer();
}
process.exit(process.exitCode??1);
