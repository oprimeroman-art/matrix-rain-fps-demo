import assert from 'node:assert/strict';
const noop=()=>{},ctx=new Proxy({measureText:t=>({width:t.length*8})},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)}),nodes=new Map();
globalThis.document={getElementById(id){if(!nodes.has(id))nodes.set(id,{hidden:true,textContent:'',width:480,height:480,addEventListener:noop,getContext:()=>ctx});return nodes.get(id);}};
const {ArcadePanel}=await import('../src/arcade.js?v=enteronly1');
const panel=new ArcadePanel();let spoken=[];panel.onAssistance=mode=>spoken.push(mode);
const key=(code,key='')=>panel.handleKey({code,key,preventDefault:noop});
const type=text=>{for(const keyValue of text)key('KeyX',keyValue);};
let completions=[];
const open=mode=>panel.open(mode,done=>completions.push(done));
open('dialup');key('Enter');assert(!panel.assistanceReady(),'Blank submits do not spend attempts');
type('ошибка');key('Enter');assert(!panel.assistanceReady());key('Escape');assert(panel.isOpen,'Escape must not dismiss modem');panel.close(false);assert.equal(completions.pop(),false);
open('dialup');type('???');key('Enter');assert(panel.assistanceReady());assert(nodes.get('arcadeAside').hidden,'No inline modem help');assert.deepEqual(spoken,['dialup']);
key('Escape');open('dialup');assert(nodes.get('arcadeAside').hidden,'The room, not the terminal, presents the help');assert.deepEqual(spoken,['dialup'],'Reopening does not restart the recording');
type('1234');key('Enter');assert(panel.state.completed);key('Enter');assert.equal(completions.pop(),true);
for(const command of ['ATDT0199']){
 const fresh=new ArcadePanel();fresh.open('dialup',noop);for(const char of command)fresh.handleKey({code:'KeyX',key:char,preventDefault:noop});fresh.handleKey({code:'Enter',preventDefault:noop});assert(fresh.state.completed,'First-attempt connection: '+command);fresh.close();
}
const noShortcut=new ArcadePanel();noShortcut.open('dialup',noop);
for(const digit of ['1','2']){noShortcut.handleKey({code:'Digit'+digit,key:digit,preventDefault:noop});noShortcut.handleKey({code:'Enter',preventDefault:noop});assert(!noShortcut.state.completed,'Digits are invalid before Ada speaks');}
noShortcut.close();
open('lan');key('Enter');assert(!panel.assistanceReady());key('Enter');assert(panel.assistanceReady());key('Digit1','1');assert(panel.lanConnected(),'Ada really joins the connectors');assert(panel.state.completed);key('Enter');
open('route');key('Enter');key('Enter');assert(panel.assistanceReady());key('Numpad1','1');assert.deepEqual(panel.state.network,[1,1,1]);assert(panel.state.completed);key('Enter');
open('bbs');key('Enter');key('Enter');assert(panel.assistanceReady());key('Digit3','3');assert(panel.state.opened&&!panel.state.over,'Shortcut opens the historical messages instead of skipping them');key('Enter');key('Enter');
open('homepage');key('Digit4','4');key('Enter');key('Digit2','2');assert(panel.assistanceReady());key('Digit3','3');assert.equal(panel.state.page,'guestbook');assert(!panel.state.over,'Ada guestbook entry must still be read');key('Enter');key('Enter');
console.log('PASS accessible Internet: errors, Russian input, persistent Ada help, expert commands, short controls, real solved states, readable archives');
for(const mode of ['snake','tetris','dialup','lan','route','bbs','homepage','terminal']){
 const p=new ArcadePanel();let callbacks=0;p.open(mode,()=>callbacks++);
 const before=JSON.stringify(p.state);
 p.handleKey({code:'Escape',preventDefault:noop});
 assert(p.isOpen&&callbacks===0,'Escape cannot dismiss '+mode);
 assert.equal(JSON.stringify(p.state),before,'Escape cannot mutate '+mode);
 if(mode==='homepage'){p.state.page='guestbook';p.handleKey({code:'Escape',preventDefault:noop});assert.equal(p.state.page,'guestbook');}
 if(mode!=='terminal'){
  p.finish('TEST COMPLETE',true);p.handleKey({code:'Space',preventDefault:noop});assert(p.isOpen,'Space cannot close result '+mode);
  p.handleKey({code:'Enter',preventDefault:noop});assert(!p.isOpen&&callbacks===1,'Enter closes result once '+mode);
 }else p.close();
}
console.log('PASS Enter-only: Escape changes no modal state; Space cannot dismiss results; Enter completes exactly once');
