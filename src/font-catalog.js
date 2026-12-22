import opentype from 'opentype.js';
import {isMalayalam} from './font-studio.js';
export const BUILTIN_FACES=[
 {id:'sans',family:'sans',familyName:'DejaVu Sans',label:'Regular',weight:400,italic:false,file:'DejaVuSans.ttf'},
 {id:'sans-bold',family:'sans',familyName:'DejaVu Sans',label:'Bold',weight:700,italic:false,file:'DejaVuSans-Bold.ttf'},
 {id:'sans-italic',family:'sans',familyName:'DejaVu Sans',label:'Oblique',weight:400,italic:true,file:'DejaVuSans-Oblique.ttf'},
 {id:'display',family:'sans',familyName:'DejaVu Sans',label:'Bold Oblique',weight:700,italic:true,file:'DejaVuSans-BoldOblique.ttf'},
 {id:'serif',family:'serif',familyName:'Instrument Serif',label:'Regular',weight:400,italic:false,file:'InstrumentSerif.ttf'},
 {id:'malayalam',family:'malayalam',familyName:'Noto Sans Malayalam',label:'Regular',weight:400,italic:false,file:'NotoSansMalayalam-Regular.ttf'},
 {id:'malayalam-bold',family:'malayalam',familyName:'Noto Sans Malayalam',label:'Bold',weight:700,italic:false,file:'NotoSansMalayalam-Bold.ttf'}
];
export const WEIGHT_NAMES={100:'Thin',200:'Extra Light',300:'Light',400:'Regular',500:'Medium',600:'Semibold',700:'Bold',800:'Extra Bold',900:'Black'};
export function fontName(font,key,fallback){const names=font.names?.windows?.[key]||font.names?.unicode?.[key]||font.names?.macintosh?.[key]||font.names?.[key];return typeof names==='string'?names:names?.en||Object.values(names||{})[0]||fallback;}
export class FontCatalog{
 constructor(){this.faces=[];this.pending=new Map();}
 async loadBuiltins(base=''){await Promise.all(BUILTIN_FACES.map(async definition=>{const response=await fetch(base+'fonts/'+definition.file);if(!response.ok)throw Error('A bundled reference font is missing. Reinstall TYPEVA.');const bytes=await response.arrayBuffer();this.add(bytes,definition);}));this.faces.sort((a,b)=>BUILTIN_FACES.findIndex(x=>x.id===a.id)-BUILTIN_FACES.findIndex(x=>x.id===b.id));}
 add(bytes,definition={}){const font=opentype.parse(bytes.slice(0));const familyName=String(definition.familyName||fontName(font,'fontFamily','Imported font')).slice(0,80),label=String(definition.label||fontName(font,'fontSubfamily','Regular')).slice(0,50);
  const family=definition.family||this.faces.find(face=>face.imported&&face.familyName===familyName)?.family||'imported-'+crypto.randomUUID(),weight=definition.weight||font.tables.os2?.usWeightClass||400,italic=definition.italic??!!((font.tables.os2?.fsSelection||0)&1||font.tables.post?.italicAngle||/italic|oblique/i.test(label));
  const id=definition.id||family+'-'+weight+(italic?'-italic':'-upright');const face={...definition,id,family,familyName,label,weight,italic,font,bytes,imported:!definition.file};this.faces=this.faces.filter(f=>f.id!==id);this.faces.push(face);return face;
 }
 get(id){return this.faces.find(f=>f.id===id);}
 resolve(setup){return this.faces.find(f=>f.family===setup.family&&f.weight===setup.weight&&f.italic===setup.italic)||null;}
 supports(face,char){return !!face&&face.font.charToGlyphIndex(char)!==0;}
 families(language,char){const sample=language==='ml'?'അ':'A',unique=[];for(const face of this.faces){if(unique.some(f=>f.id===face.family)||!this.supports(face,sample))continue;const faces=this.faces.filter(f=>f.family===face.family);unique.push({id:face.family,name:face.familyName,faces,supports:faces.some(f=>this.supports(f,char))});}return unique;}
 defaultFamily(language){return language==='ml'?'malayalam':'sans';}
 closest(setup){return this.faces.filter(f=>f.family===setup.family).sort((a,b)=>(a.italic===setup.italic?0:1000)+Math.abs(a.weight-setup.weight)-((b.italic===setup.italic?0:1000)+Math.abs(b.weight-setup.weight)))[0]||null;}
 async setPreviewFace(face){if(!face||typeof FontFace==='undefined')return;const family='TypevaReference-'+face.id;if(!this.pending.has(face.id))this.pending.set(face.id,new FontFace(family,face.bytes.slice(0)).load().then(font=>{document.fonts.add(font);return family;}));return this.pending.get(face.id);}
}
export function compatibleCharacter(face,char){return !!face&&face.font.charToGlyphIndex(char)!==0;}
