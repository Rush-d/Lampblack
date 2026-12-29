/* ---------- the wardrobe: twelve small numbers make a wizard, and they are all a friend's phone is sent ---------- */
const WEAR=[['Body',1,['Clean face','Bearded','Woman'],[[0,SKINS]]],['Hair',2,['Swept','Long','Buns','Cropped','Bald'],[[3,HAIRC]]],['Clothes',4,['Warden','Traveller','Scout','Strapped'],[[5,DYES]]],['Cloak',7,['None','Cape','Torn cape','Long coat','Coat, mantle'],[[8,DYES]]],['Hat',9,['None','Hood','Pointed','Wide brim','Circlet','Horns'],[]],['Wand',10,['Ash','Vine','Bone','Crystal','Thorn'],[[11,LIGHTS]]]],LMAX=[6,3,5,8,4,8,1,5,8,6,5,5],LOOK0=[1,0,0,1,0,0,0,4,1,0,1,0],NAMES=['Wren','Sorrel','Bram','Isolde','Corvin','Maren','Odile','Rook'];
const okLook=L=>LMAX.map((n,i)=>{const v=Array.isArray(L)?L[i]|0:LOOK0[i];return v>=0&&v<n?v:0}),okName=s=>String(s??'').replace(/[^\p{L}\p{N} .'-]/gu,'').trim().slice(0,12);
let studio=-1;const THC=8,THR=4,worn={},worn_={};
// a rival never carries the same light as you do, or you could not tell whose shot it is
const wear=(id,L)=>{L=okLook(L);worn[id]=L.join();worn_[id]=L;KNOW[id].k=LIGHTS[L[11]]};
