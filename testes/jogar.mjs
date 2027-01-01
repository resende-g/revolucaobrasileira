// Joga o jogo inteiro no Chrome sem janela: confere os controles e termina as três missões
// com um robô, em paralelo. Uso: node testes/jogar.mjs   (CHROME=caminho, se não achar sozinho)
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), espera = ms => new Promise(r => setTimeout(r, ms));
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(c => c && fs.existsSync(c));
if (!chrome) { console.error('Chrome não encontrado; defina CHROME.'); process.exit(2); }
let falhas = 0; const ok = (n, c) => { if (!c) falhas++; console.log((c ? 'ok     ' : 'FALHOU ') + n); };

async function abrir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'revbr-')), p = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--window-size=960,540', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  try {
    const url = await new Promise((r, j) => { let b = ''; p.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) r(m[0]); }); p.on('exit', () => j(new Error('Chrome fechou'))); });
    const aba = (await (await fetch(`http://127.0.0.1:${new URL(url).port}/json`)).json()).find(t => t.type === 'page'), ws = new WebSocket(aba.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    let id = 0; const pend = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { pend[m.id](m.result); delete pend[m.id]; } else if (m.method === 'Runtime.exceptionThrown') ok('exceção: ' + m.params.exceptionDetails.exception?.description, false); };
    const cmd = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
    const js = async expression => { const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
    const tecla = async (code, ms = 80) => { await cmd('Input.dispatchKeyEvent', { type: 'keyDown', code }); await espera(ms); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', code }); await espera(60); };
    const ate = async (x, ms = 9000) => { for (const t = Date.now(); Date.now() - t < ms; await espera(50)) if (await js(x)) return true; return false; };
    await cmd('Runtime.enable'); await cmd('Page.navigate', { url: pathToFileURL(path.join(raiz, 'index.html')).href });
    ok('carrega', await ate(`typeof Jogo!=='undefined'&&Jogo.est==='titulo'&&Jogo.t>25`)); await fn({ js, tecla, ate }); ws.close();
  } finally { p.kill(); await espera(300); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Chrome ainda soltando arquivos */ } }
}
const controles = ({ js, tecla, ate }) => (async () => {
  await tecla('Enter'); await ate(`Jogo.est==='historia'&&Jogo.t>25`); await tecla('Enter'); ok('começa a missão 1', await ate(`Jogo.est==='fase'&&J.chao`));
  ok('pente 15 e reserva 5 x 25', await js(`J.mun.deagle.p===15&&J.mun.deagle.r===125`)); const x = await js('J.x'); await tecla('KeyD', 400); ok('anda', await js('J.x') > x + 20);
  await tecla('KeyJ', 600); ok('atira sem travar', await js(`J.mun.deagle.p<15&&Jogo.est==='fase'`)); await tecla('KeyR'); ok('recarrega com 25', await ate('J.mun.deagle.p===25', 3000));
  await tecla('KeyL'); ok('joga molotov', await ate('J.molotov===9', 1500)); await tecla('Space', 30); ok('pula', await ate('!J.chao||J.y<215', 800)); await tecla('KeyP'); ok('pausa', await js('Jogo.pausado'));
})();
const ROBO = `function robo(){const E=Entrada,r={};E.mouse.modo=true;const al=M.inim.filter(i=>M.naTela(i.x,-6)).map(i=>({x:i.x,y:i.y-22}));if(M.chefe&&!M.chefe.fim){const c=M.chefe.caixas()[0];al.push({x:c.x+c.w/2,y:c.y+c.h/2})}
  al.sort((a,b)=>Math.abs(a.x-J.x)-Math.abs(b.x-J.x));const a=al[0],b=M.baus.find(b=>!b.aberto&&b.pousou&&!b.faltam()&&Math.abs(b.x-J.x)<330);
  if(a){const d=a.x-J.x,h=Math.abs(d);E.mouse.x=a.x-M.cam;E.mouse.y=a.y;r.tiro=M.t%5!==0;if(h<70)r[d>0?'esq':'dir']=true;else if(h>210)r[d>0?'dir':'esq']=true;if(M.t%240===0)r.bomba=true}
  else if(b){if(Math.abs(b.x-J.x)<12)r.usar=M.t%8===0;else r[b.x>J.x?'dir':'esq']=true}else{r.dir=true;E.mouse.x=J.x-M.cam+90;E.mouse.y=J.y-27}
  if(M.balas.some(q=>q.dono==='e'&&Math.abs(q.x-J.x)<40&&Math.abs(q.y-J.y+20)<24))r.pulo=true;return r}`;
const missao = n => async ({ js }) => {
  await js(`Jogo.manual=true;window.robo=${ROBO};J.novoJogo();if(${n}){J.armas=ORDEM.slice(0,${n}+2);for(const k of J.armas)J.mun[k]={p:ARMAS[k].pente,r:ARMAS[k].res}}Jogo.comecarFase(${n})`);
  const r = JSON.parse(await js(`(()=>{let c=0,q=0;for(;q<60*400;q++){Entrada.robo=robo();Jogo.passo();if(q%20===0)Jogo.desenhar();if(Jogo.est==='continuar'){c++;J.vidas=3;Jogo.est='fase';Jogo.renascer()}else if(Jogo.est!=='fase')break}return JSON.stringify({est:Jogo.est,s:M.t/60|0,c,baus:J.baus})})()`));
  ok(`missão ${n + 1} termina (${r.s} s de jogo, ${r.c} continuações, ${r.baus} baús)`, r.est === 'resultado' && r.baus >= FASES_BAUS[n]);
};
const FASES_BAUS = [4, 3, 3];
await Promise.all([abrir(controles), ...[0, 1, 2].map(n => abrir(missao(n)))]).catch(e => { console.error(e); falhas++; });
console.log(falhas ? falhas + ' falha(s)' : 'tudo certo'); process.exit(falhas ? 1 : 0);
