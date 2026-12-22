import {affine,pathItem,fitItems} from './core.js';
const fonts=new WeakMap();let engine;
export async function loadShaper(){return engine||(engine=import('harfbuzzjs'));}
export async function prepareShaper(face){if(!face)return;const hb=await loadShaper();if(!fonts.has(face)){const blob=new hb.Blob(face.bytes),hbFace=new hb.Face(blob),font=new hb.Font(hbFace);font.setScale(1000,1000);fonts.set(face,{font,blob,face:hbFace});}return fonts.get(face).font;}
export function shapeText(hb,font,text,language='en'){const buffer=new hb.Buffer();buffer.addText(text);buffer.guessSegmentProperties();buffer.setLanguage(language);hb.shape(font,buffer);return buffer.getGlyphInfosAndPositions();}
export async function shapedPreview(face,text,glyphs={},options={}){if(!face)throw Error('Select an available reference face for word preview.');const hb=await loadShaper(),font=await prepareShaper(face),shaped=shapeText(hb,font,String(text).slice(0,160),options.language||'en');return composeShaped(face,shaped,glyphs,options);}
export function composeShaped(face,shaped,glyphs,{width=1400,height=500,size=200}={}){
 const replacements=new Map();for(const [char,g] of Object.entries(glyphs)){const index=face.font.charToGlyphIndex(char);if(index&&!replacements.has(index))replacements.set(index,{glyph:g,char});}
 const items=[];let x=0,y=0,edited=0,reference=0,missing=0;
 for(const info of shaped){if(info.codepoint===0)missing++;const replacement=replacements.get(info.codepoint),source=face.font.glyphs.get(info.codepoint);if(!source)continue;const scale=1000/face.font.unitsPerEm,commands=replacement?replacement.glyph.commands:affine(source.path.commands,[scale,0,0,-scale,0,800]);
  if(commands.length){items.push(pathItem(commands,{name:replacement?replacement.char+' · edited':'Reference glyph '+info.codepoint,char:replacement?.char||'',x:(x+(info.xOffset||0))*size/1000,y:-(y+(info.yOffset||0))*size/1000,scaleX:size/1000,scaleY:size/1000}));if(replacement)edited++;else reference++;}
  x+=info.xAdvance||0;y+=info.yAdvance||0;
 }
 fitItems(items,width,height,90);return {items,edited,reference,missing};
}
