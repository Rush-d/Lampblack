/* ---------- start ---------- */
const fail=e=>{console.error(e);$('load').classList.remove('off');$('msg').textContent='This browser could not start WebGPU or WebGL2. Try a current Chrome, Edge, Safari or Firefox.'};
const swap=async k=>{try{await boot(k)}catch(e){console.error(e);if(k=='gpu')await boot('gl').catch(fail);else fail(e)}};
const dbg=self.__lb;if(dbg)Object.defineProperties(dbg,Object.getOwnPropertyDescriptors({sim,render,hud,P,S,FEEL,OPT,begin,ending,toTitle,load,BOUTS,PH_,W3,view,boot,inpD,tap,spell,roll,guard_,rampart,storm_,hurt,begin_,setLook,lashEta,KNOW,worn,roomUI,closeRoom,wear,pose,act,WEAR,LMAX,castBy,shoot,turnBack,opened,SPL,chest,focus_,host_,join_,lobby,SND,BANK,audio:()=>audio(),cnt:()=>Object.keys(inst).map(k=>[k,inst[k].n,M[k].n/3]),get NET(){return NET},get me(){return me},get foes(){return foes},get shots(){return shots},get puffs(){return puffs},get phase(){return phase},get T(){return T},get B(){return B},get tris(){return tris},get strs(){return strs},setPW:v=>PW=v,stop(){running=0}}));
if(dbg)self.__pe=()=>peer;
if(!dbg?.manual)swap(navigator.gpu?'gpu':'gl').then(()=>requestAnimationFrame(loop));
