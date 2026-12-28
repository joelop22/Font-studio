import opentype from 'opentype.js';
import svgpath from 'svgpath';
import {editorProjectData,strokeData} from './editor-state.js';
import {ensureStudio,setupDefaults,STYLE_DEFINITIONS,styleDefinition} from './font-studio.js';
import {validateTextPaths} from './text-path.js';

// Preserve immutable image strings across undo states instead of re-serialising them.
export const clone = value => value === null || typeof value !== 'object' ? value : Array.isArray(value) ? value.map(clone) : Object.fromEntries(Object.entries(value).map(([key,item]) => [key,clone(item)]));
export const uid = () => globalThis.crypto.randomUUID();
export const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!?.,:;-+&@()';
export const finite = (v, fallback = 0) => Number.isFinite(Number(v)) ? Number(v) : fallback;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, finite(v)));
export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function newProject(mode = 'word', name = mode === 'font' ? 'Untitled font' : 'Untitled lettering') {
  return {schema:'typeva',version:1,id:uid(),name,mode,width:1600,height:900,background:'#f5f2ec',items:[],glyphs:{},kerning:{},font:{family:'TYPEVA Custom',style:'Regular'},editorGlyphs:{},guides:[],activeChar:'A',createdAt:Date.now(),updatedAt:Date.now()};
}
export function validateCommands(commands) {
  if (!Array.isArray(commands) || commands.length > 30000) throw Error('This path is too large or invalid.');
  return commands.map(c => {
    if (!c || !['M','L','C','Q','Z'].includes(c.type)) throw Error('Unsupported vector command.');
    const o={type:c.type};
    for (const key of c.type==='C'?['x1','y1','x2','y2','x','y']:c.type==='Q'?['x1','y1','x','y']:c.type==='Z'?[]:['x','y']) {
      if (!Number.isFinite(c[key]) || Math.abs(c[key])>1000000) throw Error('Invalid vector coordinates.');o[key]=c[key];
    }return o;
  });
}
export function validColor(color, fallback='#171719') { return /^#[0-9a-f]{6}$/i.test(color) || color==='none' ? color : fallback; }
export function validateProject(input) {
  if (!input || input.schema!=='typeva' || ![1,2].includes(input.version) || !['word','font'].includes(input.mode)) throw Error('Choose a TYPEVA .typeva project (version 1 or 2).');
  if (!Array.isArray(input.items) || input.items.length>500) throw Error('A project supports up to 500 objects.');
  const p=newProject(input.mode,String(input.name||'Imported project').slice(0,100));p.version=input.version;
  p.id=typeof input.id==='string' && /^[\w-]{1,80}$/.test(input.id)?input.id:uid();
  p.width=clamp(input.width,100,8000);p.height=clamp(input.height,100,8000);p.background=validColor(input.background,'#f5f2ec');
  p.createdAt=finite(input.createdAt,Date.now());p.updatedAt=finite(input.updatedAt,Date.now());p.activeChar=String(input.activeChar||'A').slice(0,2);
  p.font={family:String(input.font?.family||'TYPEVA Custom').slice(0,80),style:String(input.font?.style||'Regular').slice(0,40)};
  p.items=input.items.map(item=>validateItem(item));if(new Set(p.items.map(i=>i.id)).size!==p.items.length)throw Error('Project objects need unique identities.');if(p.mode==='word'){p.textPaths=validateTextPaths(input.textPaths,p.items);if(p.textPaths.length||p.items.some(i=>i.layoutGuide))p.version=2;}
  p.glyphs=validateGlyphMap(input.glyphs);
  for (const [pair,value] of Object.entries(input.kerning||{}).slice(0,5000)) if([...pair].length===2)p.kerning[pair]=clamp(value,-1000,1000);
  if (input.referenceImage && typeof input.referenceImage==='string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(input.referenceImage) && input.referenceImage.length<24000000)p.referenceImage=input.referenceImage;
  Object.assign(p,editorProjectData(input));
  p.referenceOpacity=clamp(input.referenceOpacity??0.25,0,1);p.glyphAdvanceWidth=clamp(input.glyphAdvanceWidth??800,0,5000);p.textSource=String(input.textSource||'ESTELLA').slice(0,80);p.typeface=['display','sans','serif','imported'].includes(input.typeface)?input.typeface:'display';if(p.mode==='font'){p.fontStudioVersion=input.fontStudioVersion;p.activeStyle=input.activeStyle;p.characterSetup=input.characterSetup;ensureStudio(p);p.fontStyles={};for(const definition of STYLE_DEFINITIONS){const slot=input.fontStyles?.[definition.id];if(!slot||definition.id===p.activeStyle)continue;const glyphs=validateGlyphMap(slot.glyphs),editorGlyphs={};for(const [char,visited] of Object.entries(slot.editorGlyphs||{}).slice(0,2048))if([...char].length===1&&visited===true)editorGlyphs[char]=true;const kerning={};for(const [pair,value] of Object.entries(slot.kerning||{}).slice(0,5000))if([...pair].length===2)kerning[pair]=clamp(value,-1000,1000);p.fontStyles[definition.id]={glyphs,editorGlyphs,kerning,label:String(slot.label||definition.label).slice(0,40)};}}return p;
}
export function validateGlyphMap(value={}){const result={};const entries=Object.entries(value||{});if(entries.length>2048)throw Error('Too many glyphs.');for(const [char,g] of entries){if([...char].length!==1)throw Error('Glyph mapping must be a single Unicode character.');const glyph={commands:validateCommands(g.commands),advanceWidth:clamp(g.advanceWidth,0,5000)};if(Array.isArray(g.items)&&g.items.length<=500)glyph.items=g.items.filter(i=>i.type==='path').map(validateItem);result[char]=glyph;}return result;}
export function validateItem(item) {
  const image=item.type==='image';
  if(image && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(item.src||'') || item.src.length>24000000))throw Error('Only embedded PNG, JPEG and WebP images are supported.');
  const out={id:typeof item.id==='string'&&/^[\w-]{1,80}$/.test(item.id)?item.id:uid(),type:image?'image':'path',name:String(item.name||'Path').slice(0,100),char:String(item.char||'').slice(0,2),x:clamp(item.x??0,-50000,50000),y:clamp(item.y??0,-50000,50000),scaleX:clamp(item.scaleX??1,0.01,100),scaleY:clamp(item.scaleY??1,0.01,100),rotation:clamp(item.rotation??0,-3600,3600),fill:validColor(item.fill),stroke:validColor(item.stroke,'none'),strokeWidth:clamp(item.strokeWidth??0,0,1000),opacity:clamp(item.opacity??1,0,1),locked:!!item.locked,lockPosition:!!item.lockPosition,lockScale:!!item.lockScale,visible:item.visible!==false};
  out.nodeModes=Object.fromEntries(Object.entries(item.nodeModes||{}).filter(([k,v])=>/^\d+$/.test(k)&&['corner','smooth','symmetric'].includes(v)).slice(0,30000));
  if(item.strokeData)out.strokeData=strokeData(item.strokeData);
  if(item.cornerRounding){const value=item.cornerRounding;out.cornerRounding={commands:validateCommands(value.commands),radius:clamp(value.radius,0,10000),indices:Array.isArray(value.indices)?value.indices.filter(n=>Number.isInteger(n)&&n>=0&&n<30000).slice(0,30000):null,nodeModes:Object.fromEntries(Object.entries(value.nodeModes||{}).filter(([k,v])=>/^\d+$/.test(k)&&['corner','smooth','symmetric'].includes(v))),lockedNodes:Array.isArray(value.lockedNodes)?value.lockedNodes.filter(k=>/^\d+:(x|x1|x2):(y|y1|y2)$/.test(k)):[]};}
  if(typeof item.pathTextId==='string'&&/^[\w-]{1,80}$/.test(item.pathTextId))out.pathTextId=item.pathTextId;out.layoutGuide=!!item.layoutGuide;
  out.lockedNodes=Array.isArray(item.lockedNodes)?item.lockedNodes.filter(k=>/^\d+:(x|x1|x2):(y|y1|y2)$/.test(k)).slice(0,30000):[];
  if(image){out.src=item.src;out.imageWidth=clamp(item.imageWidth,1,8000);out.imageHeight=clamp(item.imageHeight,1,8000);out.context=true;}else out.commands=validateCommands(item.commands||[]);
  return out;
}
export const pathItem = (commands,extra={}) => ({id:uid(),type:'path',name:'Path',commands:clone(commands),x:0,y:0,scaleX:1,scaleY:1,rotation:0,fill:'#171719',stroke:'none',strokeWidth:0,opacity:1,visible:true,locked:false,...extra});
export function rect(x,y,w,h){return [{type:'M',x,y},{type:'L',x:x+w,y},{type:'L',x:x+w,y:y+h},{type:'L',x,y:y+h},{type:'Z'}];}
export function ellipse(x,y,w,h){const k=.55228475,cx=x+w/2,cy=y+h/2,rx=w/2,ry=h/2;return [{type:'M',x:cx+rx,y:cy},{type:'C',x1:cx+rx,y1:cy+k*ry,x2:cx+k*rx,y2:cy+ry,x:cx,y:cy+ry},{type:'C',x1:cx-k*rx,y1:cy+ry,x2:cx-rx,y2:cy+k*ry,x:cx-rx,y:cy},{type:'C',x1:cx-rx,y1:cy-k*ry,x2:cx-k*rx,y2:cy-ry,x:cx,y:cy-ry},{type:'C',x1:cx+k*rx,y1:cy-ry,x2:cx+rx,y2:cy-k*ry,x:cx+rx,y:cy},{type:'Z'}];}
export function pathD(commands){return commands.map(c=>c.type==='Z'?'Z':c.type+ (c.type==='C'?[c.x1,c.y1,c.x2,c.y2,c.x,c.y]:c.type==='Q'?[c.x1,c.y1,c.x,c.y]:[c.x,c.y]).map(n=>Math.round(n*1000)/1000).join(' ')).join(' ');}
export function affine(commands,m){return commands.map(c=>{const o={type:c.type};for(const [x,y] of [['x','y'],['x1','y1'],['x2','y2']])if(x in c){o[x]=m[0]*c[x]+m[2]*c[y]+m[4];o[y]=m[1]*c[x]+m[3]*c[y]+m[5];}return o;});}
export function itemMatrix(i){const a=i.rotation*Math.PI/180;return [Math.cos(a)*i.scaleX,Math.sin(a)*i.scaleX,-Math.sin(a)*i.scaleY,Math.cos(a)*i.scaleY,i.x,i.y];}
export const transform = item => `matrix(${itemMatrix(item).join(' ')})`;
export function bounds(commands){const p=new opentype.Path();p.commands=clone(commands);const b=p.getBoundingBox();return {x:b.x1,y:b.y1,width:Math.max(0,b.x2-b.x1),height:Math.max(0,b.y2-b.y1)};}
export function itemBounds(item){return bounds(affine(item.type==='image'?rect(0,0,item.imageWidth,item.imageHeight):item.commands,itemMatrix(item)));}
export function fitItems(items,width,height,padding=80){const visible=items.filter(i=>i.visible!==false&&i.type!=='image'&&!i.layoutGuide);if(!visible.length)return;
 const bs=visible.map(itemBounds),minX=Math.min(...bs.map(b=>b.x)),minY=Math.min(...bs.map(b=>b.y)),maxX=Math.max(...bs.map(b=>b.x+b.width)),maxY=Math.max(...bs.map(b=>b.y+b.height));
 const s=Math.min((width-padding*2)/Math.max(maxX-minX,1),(height-padding*2)/Math.max(maxY-minY,1),4);
 items.filter(i=>i.visible!==false&&i.type!=='image').forEach(i=>{i.x=(i.x-minX)*s+(width-(maxX-minX)*s)/2;i.y=(i.y-minY)*s+(height-(maxY-minY)*s)/2;i.scaleX*=s;i.scaleY*=s;});return [s,0,0,s,-minX*s+(width-(maxX-minX)*s)/2,-minY*s+(height-(maxY-minY)*s)/2];}
export function parsePath(d,transforms=''){const p=svgpath(d).transform(transforms).abs().unshort().unarc();if(p.err)throw Error(p.err);let x=0,y=0,sx=0,sy=0;const out=[];
 for(const s of p.segments){const t=s[0];let c;if(t==='M'||t==='L'){c={type:t,x:s[1],y:s[2]};}else if(t==='H')c={type:'L',x:s[1],y};else if(t==='V')c={type:'L',x,y:s[1]};else if(t==='C')c={type:'C',x1:s[1],y1:s[2],x2:s[3],y2:s[4],x:s[5],y:s[6]};else if(t==='Q')c={type:'Q',x1:s[1],y1:s[2],x:s[3],y:s[4]};else if(t==='Z'){out.push({type:'Z'});x=sx;y=sy;continue;}else throw Error('Unsupported path command: '+t);
 x=c.x;y=c.y;if(t==='M'){sx=x;sy=y;}out.push(c);
 }return validateCommands(out);
}
export const glyphCanvasWidth=project=>Math.max(1000,Math.min(5000,Number(project.glyphAdvanceWidth)||1000));
export function fontGlyph(font,char){const g=font.charToGlyph(char);if(g.index===0&&char!==' ')return null;const scale=1000/font.unitsPerEm;return {commands:affine(g.path.commands,[scale,0,0,-scale,0,800]),advanceWidth:(g.advanceWidth??font.unitsPerEm*.5)*scale};}
export function compose(text,font,{width=1600,height=900,size=240,tracking=0,glyphs={},kerning={}}={}) {
 const result=[];let x=0;let prev='';
 for(const char of [...text].slice(0,80)){const g=glyphs[char]||fontGlyph(font,char);if(!g)throw Error(`The selected font has no ${char} glyph.`);
 x+=(kerning[prev+char]||0)*size/1000;
 if(char!==' ')result.push(pathItem(g.commands,{name:char,char,x,y:0,scaleX:size/1000,scaleY:size/1000}));x+=(g.advanceWidth+tracking)*size/1000;prev=char;
 }fitItems(result,width,height,100);return result;
}
export function collectLetters(items){const glyphs={};for(const i of items){if(!i.char||[...i.char].length!==1||i.type!=='path')continue;
 const path=affine(i.commands,[...itemMatrix({...i,x:0,y:0})]);const b=bounds(path),s=700/Math.max(b.height,1);glyphs[i.char]={commands:affine(path,[s,0,0,s,50-b.x*s,800-(b.y+b.height)*s]),advanceWidth:Math.max(100,b.width*s+100)};
 }return glyphs;
}
export function closedContours(commands){let open=false;for(const c of commands){if(c.type==='M'){if(open)return false;open=true;}if(c.type==='Z')open=false;}return !open;}
export function buildFont(project){const chars=Object.keys(project.glyphs).filter(c=>c!==' ').sort((a,b)=>a.codePointAt(0)-b.codePointAt(0));if(!chars.length)throw Error('Draw or collect at least one glyph first.');
 const family=project.font.family.trim();if(!family)throw Error('Enter a font family name.');
 const notdef=new opentype.Path();notdef.moveTo(50,0);notdef.lineTo(50,700);notdef.lineTo(550,700);notdef.lineTo(550,0);notdef.close();notdef.moveTo(100,50);notdef.lineTo(500,50);notdef.lineTo(500,650);notdef.lineTo(100,650);notdef.close();
 const glyphs=[new opentype.Glyph({name:'.notdef',advanceWidth:600,path:notdef}),new opentype.Glyph({name:'space',unicode:32,advanceWidth:300,path:new opentype.Path()})];
 for(const char of chars){const g=project.glyphs[char];validateCommands(g.commands);if(!g.commands.length||!closedContours(g.commands))throw Error(`Close the contours of “${char}” before exporting.`);const path=new opentype.Path();path.commands=affine(g.commands,[1,0,0,-1,0,800]);glyphs.push(new opentype.Glyph({name:'uni'+char.codePointAt(0).toString(16).toUpperCase().padStart(4,'0'),unicode:char.codePointAt(0),advanceWidth:Math.round(g.advanceWidth),path}));}
 const font=new opentype.Font({familyName:family,styleName:project.font.style||'Regular',unitsPerEm:1000,ascender:800,descender:-200,glyphs,weightClass:project.activeStyle?styleDefinition(project.activeStyle).weight:400,italicAngle:project.activeStyle&&styleDefinition(project.activeStyle).italic?-12:0});
 return font.toArrayBuffer();
}
export const FLOURISHES=[
 {name:'Sweep',commands:[{type:'M',x:0,y:65},{type:'C',x1:160,y1:0,x2:370,y2:90,x:600,y:0},{type:'C',x1:430,y1:135,x2:170,y2:35,x:0,y:80},{type:'Z'}]},
 {name:'Curl',commands:[{type:'M',x:0,y:100},{type:'C',x1:110,y1:100,x2:180,y2:0,x:260,y:0},{type:'C',x1:380,y1:0,x2:330,y2:180,x:220,y:115},{type:'C',x1:330,y1:145,x2:330,y2:15,x:250,y:20},{type:'C',x1:170,y1:25,x2:130,y2:125,x:0,y:115},{type:'Z'}]},
 {name:'Ribbon',commands:[{type:'M',x:0,y:40},{type:'C',x1:170,y1:-25,x2:340,y2:105,x:500,y:40},{type:'L',x:480,y:80},{type:'C',x1:320,y1:140,x2:160,y2:10,x:20,y:75},{type:'L',x:55,y:55},{type:'Z'}]}
];
export function renderSVG(project,{transparent=true,includeContext=false}={}){const background=transparent?'':`<rect width="100%" height="100%" fill="${validColor(project.background,'#f5f2ec')}"/>`;
 const objects=project.items.filter(i=>i.visible!==false&&!i.layoutGuide&&(!i.context||includeContext)).map(i=>i.type==='image'?`<image href="${esc(i.src)}" width="${i.imageWidth}" height="${i.imageHeight}" transform="${transform(i)}" opacity="${i.opacity}"/>`:`<path d="${pathD(i.commands)}" transform="${transform(i)}" fill="${validColor(i.fill)}" stroke="${validColor(i.stroke,'none')}" stroke-width="${finite(i.strokeWidth)}" opacity="${i.opacity}"/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${project.width}" height="${project.height}" viewBox="0 0 ${project.width} ${project.height}">${background}${objects}</svg>`;
}
