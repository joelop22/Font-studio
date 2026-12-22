// Font Studio data stays independent of the DOM and the reference-font registry.
export const STYLE_DEFINITIONS=[
 {id:'regular',label:'Regular',weight:400,italic:false},
 {id:'bold',label:'Bold',weight:700,italic:false},
 {id:'italic',label:'Italic',weight:400,italic:true},
 {id:'bold-italic',label:'Bold Italic',weight:700,italic:true}
];
export const styleDefinition=id=>STYLE_DEFINITIONS.find(s=>s.id===id)||STYLE_DEFINITIONS[0];
const copy=value=>structuredClone(value);
export const isMalayalam=char=>[...String(char)].some(c=>c.codePointAt(0)>=0x0d00&&c.codePointAt(0)<=0x0d7f);
export const LANGUAGE_DEFINITIONS=[{id:'en',label:'English',first:'A',sample:'Made to be different.'},{id:'ml',label:'മലയാളം · Malayalam',first:'അ',sample:'മലയാളം കേരളം നമസ്കാരം'}];
export function setupDefaults(value={},legacy={}){
 const language=['en','ml'].includes(value.language)?value.language:(isMalayalam(legacy.activeChar)?'ml':'en');
 const family=typeof value.family==='string'&&/^[\w-]{1,100}$/.test(value.family)?value.family:legacy.referenceFace==='serif'?'serif':legacy.referenceFace==='imported'?'imported':language==='ml'?'malayalam':'sans';
 const weight=Number(value.weight);return {language,family,weight:Number.isFinite(weight)?Math.max(100,Math.min(900,Math.round(weight))):legacy.referenceFace==='display'?700:400,italic:typeof value.italic==='boolean'?value.italic:legacy.referenceFace==='display',start:['font','blank','ghost'].includes(value.start)?value.start:legacy.glyphStart==='blank'?'blank':'font',group:['all','letters','uppercase','lowercase','vowels','consonants','chillus','marks','numbers','punctuation','other'].includes(value.group)?value.group:'all',sample:typeof value.sample==='string'?value.sample.slice(0,160):LANGUAGE_DEFINITIONS.find(l=>l.id===language).sample};
}
export function ensureStudio(p){if(p.mode!=='font')return p;if(p.fontStudioVersion!==undefined&&p.fontStudioVersion!==1)throw Error('This font project needs a newer TYPEVA version.');p.fontStudioVersion=1;
 const legacy={...p.editorSettings,activeChar:p.activeChar};p.characterSetup=setupDefaults(p.characterSetup,legacy);
 if(!STYLE_DEFINITIONS.some(s=>s.id===p.activeStyle)){const name=(p.font?.style||'Regular').toLowerCase();p.activeStyle=name.includes('bold')&&name.includes('italic')?'bold-italic':name.includes('bold')?'bold':name.includes('italic')?'italic':'regular';}
 p.fontStyles||={};return p;
}
export function switchStyle(p,id){ensureStudio(p);if(!STYLE_DEFINITIONS.some(s=>s.id===id))throw Error('Choose an available project style.');if(id===p.activeStyle)return;
 const target=p.fontStyles[id]||{glyphs:{},editorGlyphs:{},kerning:{},label:styleDefinition(id).label};
 p.fontStyles[p.activeStyle]={glyphs:p.glyphs,editorGlyphs:p.editorGlyphs||{},kerning:p.kerning,label:p.font.style};delete p.fontStyles[id];
 p.activeStyle=id;p.glyphs=target.glyphs;p.editorGlyphs=target.editorGlyphs||{};p.kerning=target.kerning||{};p.font.style=target.label||styleDefinition(id).label;
 const glyph=p.glyphs[p.activeChar];p.items=glyph?(glyph.items?.length?copy(glyph.items):[{id:crypto.randomUUID(),type:'path',name:p.activeChar,char:p.activeChar,commands:copy(glyph.commands),x:0,y:0,scaleX:1,scaleY:1,rotation:0,fill:'#171719',stroke:'none',strokeWidth:0,opacity:1,visible:true,locked:false}]):[];p.glyphAdvanceWidth=glyph?.advanceWidth??800;
 const definition=styleDefinition(id);p.characterSetup.weight=definition.weight;p.characterSetup.italic=definition.italic;
}
export function copyStyle(p,target,{wholeStyle=false,replace=false}={}){ensureStudio(p);if(target===p.activeStyle)throw Error('Choose a different target style.');if(!STYLE_DEFINITIONS.some(s=>s.id===target))throw Error('Unknown target style.');
 const source=p.glyphs,chars=wholeStyle?Object.keys(source):[p.activeChar];if(!chars.some(char=>source[char]))throw Error('Draw a character before copying it.');const slot=p.fontStyles[target]||(p.fontStyles[target]={glyphs:{},editorGlyphs:{},kerning:{},label:styleDefinition(target).label});
 const occupied=chars.filter(char=>slot.glyphs[char]||slot.editorGlyphs?.[char]);if(occupied.length&&!replace)throw Error('The target style already contains edits. Choose Replace explicitly.');
 for(const char of chars){if(!source[char])continue;slot.glyphs[char]=copy(source[char]);slot.editorGlyphs[char]=true;}
 if(wholeStyle)slot.kerning=copy(p.kerning);return chars.filter(char=>source[char]).length;
}
export function styleCounts(p){ensureStudio(p);return STYLE_DEFINITIONS.map(s=>({...s,count:Object.keys(s.id===p.activeStyle?p.glyphs:p.fontStyles[s.id]?.glyphs||{}).length}));}
const groups={en:{uppercase:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',lowercase:'abcdefghijklmnopqrstuvwxyz',numbers:'0123456789',punctuation:'!?.,:;-+&@()[]{}"\'/%#=*'},ml:{vowels:'അആഇഈഉഊഋഌഎഏഐഒഓഔൠൡ',consonants:'കഖഗഘങചഛജഝഞടഠഡഢണതഥദധനപഫബഭമയരലവശഷസഹളഴറ',chillus:'ൺൻർൽൾൿ',marks:'ംഃാിീുൂൃൄെേൈൊോൌ്ൗൢൣ',numbers:'൦൧൨൩൪൫൬൭൮൯0123456789',punctuation:'!?.,:;-+&@()[]"\''}};
const knownMalayalam=Object.values(groups.ml).join('');groups.ml.other=Array.from({length:128},(_,i)=>String.fromCodePoint(0x0d00+i)).filter(char=>/\p{Script=Malayalam}/u.test(char)&&!knownMalayalam.includes(char)).join('');
const mlNames=Object.fromEntries([...groups.ml.vowels+groups.ml.consonants+groups.ml.chillus].map((char,i)=>[char,['A','AA','I','II','U','UU','VOCALIC R','VOCALIC L','E','EE','AI','O','OO','AU','VOCALIC RR','VOCALIC LL','KA','KHA','GA','GHA','NGA','CA','CHA','JA','JHA','NYA','TTA','TTHA','DDA','DDHA','NNA','TA','THA','DA','DHA','NA','PA','PHA','BA','BHA','MA','YA','RA','LA','VA','SHA','SSA','SA','HA','LLA','ZHA','RRA','CHILLU NN','CHILLU N','CHILLU RR','CHILLU L','CHILLU LL','CHILLU K'][i]]));
export const groupOptions=language=>[['all','All characters'],...Object.keys(groups[language]||groups.en).map(k=>[k,k==='other'?'Other signs':k[0].toUpperCase()+k.slice(1)])];
export const displayCharacter=char=>/^\p{M}$/u.test(char)?'◌'+char:char;
export function characters(language='en',group='all',query=''){
 const selected=groups[language]||groups.en,list=Object.entries(selected).filter(([key])=>group==='all'||key===group||group==='letters'&&!['numbers','punctuation'].includes(key));const entries=[];
 for(const [category,chars] of list)for(const char of chars){if(entries.some(e=>e.char===char))continue;const code=char.codePointAt(0).toString(16).toUpperCase().padStart(4,'0');const label=language==='ml'&&mlNames[char]?'MALAYALAM LETTER '+mlNames[char]:category==='uppercase'?'LATIN CAPITAL LETTER '+char:category==='lowercase'?'LATIN SMALL LETTER '+char.toUpperCase():category==='numbers'?'DIGIT '+char:category==='marks'?'MALAYALAM MARK U+'+code:'CHARACTER U+'+code;entries.push({char,code,label,category,display:displayCharacter(char)});}
 const q=query.trim().toUpperCase();return q?entries.filter(e=>e.char===query||e.label.includes(q)||e.code.includes(q.replace(/^U\+/,''))):entries;
}
