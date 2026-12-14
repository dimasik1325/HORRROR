// A three-round, audio-and-text memory game. Progress saves only between
// rounds; the player can cancel a running round or leave the ward safely.
export const ECHO_PANEL={id:'echo-panel',kind:'echoPanel',floor:6,x:0,z:-6,label:'Запустить музыкальный код'};
export const ECHO_BUTTONS=[
 {id:'echo-low',kind:'echoButton',floor:6,x:-3,z:-3,index:0,name:'низкий'},
 {id:'echo-mid',kind:'echoButton',floor:6,x:0,z:-3,index:1,name:'средний'},
 {id:'echo-high',kind:'echoButton',floor:6,x:3,z:-3,index:2,name:'высокий'},
];
export const ECHO_PATTERNS=[[0,1,2],[2,0,1,2],[1,2,0,2,1]];
export const ECHO_BEAT=1.2,ECHO_NOISE=6,ECHO_HIDE_COOLDOWN_FACTOR=.75;
export const newEcho=()=>({round:0,solved:false});
export function validEcho(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===2&&Number.isInteger(s.round)&&s.round>=0&&s.round<=ECHO_PATTERNS.length&&typeof s.solved==='boolean'&&(s.solved===(s.round===ECHO_PATTERNS.length));}
export function useEchoPanel(s,active,{monsterNear}){
 if(active)return {state:s,active:null,event:'cancel'};
 if(s.solved)return {state:s,active:null,event:'solved'};
 if(monsterNear)return {state:s,active:null,event:'danger'};
 return {state:s,active:{phase:'demo',elapsed:0,step:-1,input:0},event:'start'};
}
export function tickEcho(s,active,dt){
 if(!active||active.phase!=='demo')return {state:s,active,event:null,note:null};
 const elapsed=active.elapsed+(Number.isFinite(dt)?Math.max(0,dt):0),pattern=ECHO_PATTERNS[s.round],step=Math.floor(elapsed/ECHO_BEAT);
 if(step>=pattern.length)return {state:s,active:{...active,phase:'input',elapsed,step:pattern.length},event:'input',note:null};
 return {state:s,active:{...active,elapsed,step},event:step!==active.step?'note':null,note:step!==active.step?pattern[step]:null};
}
export function pressEcho(s,active,index){
 if(!active)return {state:s,active,event:'inactive'};
 if(active.phase!=='input')return {state:s,active,event:'listen'};
 if(!Number.isInteger(index)||index<0||index>=ECHO_BUTTONS.length)return {state:s,active,event:'invalid'};
 const pattern=ECHO_PATTERNS[s.round];
 if(index!==pattern[active.input])return {state:s,active:{phase:'demo',elapsed:0,step:-1,input:0},event:'wrong'};
 const input=active.input+1;if(input<pattern.length)return {state:s,active:{...active,input},event:'correct'};
 const round=s.round+1,solved=round===ECHO_PATTERNS.length;
 return {state:{round,solved},active:null,event:solved?'solved':'round'};
}
export const echoHideCooldown=(seconds,s)=>seconds*(s.solved?ECHO_HIDE_COOLDOWN_FACTOR:1);
