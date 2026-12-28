import {renderSVG,pathD,transform,itemBounds,validColor} from './core.js';

export async function download(data,name,type='application/octet-stream') {
 const blob=data instanceof Blob?data:new Blob([data],{type});
 if(window.__TAURI_INTERNALS__){
  const [{save},{writeFile}]=await Promise.all([import('@tauri-apps/plugin-dialog'),import('@tauri-apps/plugin-fs')]);
  const path=await save({defaultPath:name});if(!path)return false;
  await writeFile(path,new Uint8Array(await blob.arrayBuffer()));return true;
 }
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);return true;
}
export async function imageFrom(source){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('The image could not be decoded.'));image.src=source;});}
export async function raster(project,{width=project.width,transparent=true,includeContext=false}={}) {
 const height=Math.round(width*project.height/project.width);if(width*height>16000000)throw Error('Choose an export below 16 megapixels.');
 const svg=renderSVG(project,{transparent,includeContext}),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
 try{const image=await imageFrom(url),canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;canvas.getContext('2d').drawImage(image,0,0,width,height);return canvas;}finally{URL.revokeObjectURL(url);}
}
export async function png(project,options){const canvas=await raster(project,options);return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG export failed.')),'image/png'));}
export async function psd(project,{transparent=true,includeContext=false}={}) {
 if(project.width*project.height>9000000)throw Error('For layered PSD export, use an artboard below 9 megapixels.');
 const {initializeCanvas,writePsd}=await import('ag-psd');initializeCanvas((w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;});
 const composite=await raster(project,{transparent,includeContext}),children=[];
 if(!transparent){const c=document.createElement('canvas');c.width=project.width;c.height=project.height;c.getContext('2d').fillStyle=validColor(project.background,'#f5f2ec');c.getContext('2d').fillRect(0,0,c.width,c.height);children.push({name:'Background',canvas:c});}
 for(const item of project.items.filter(i=>i.visible!==false&&!i.layoutGuide&&(!i.context||includeContext))){
  const b=itemBounds(item),pad=Math.ceil((item.strokeWidth||0)*Math.max(item.scaleX,item.scaleY)/2)+3;
  const left=Math.max(0,Math.floor(b.x-pad)),top=Math.max(0,Math.floor(b.y-pad)),right=Math.min(project.width,Math.ceil(b.x+b.width+pad)),bottom=Math.min(project.height,Math.ceil(b.y+b.height+pad));
  if(right<=left||bottom<=top)continue;const c=document.createElement('canvas');c.width=right-left;c.height=bottom-top;
  const body=item.type==='image'?`<image href="${item.src}" width="${item.imageWidth}" height="${item.imageHeight}" transform="${transform(item)}" opacity="${item.opacity}"/>`:`<path d="${pathD(item.commands)}" transform="${transform(item)}" fill="${validColor(item.fill)}" stroke="${validColor(item.stroke,'none')}" stroke-width="${item.strokeWidth||0}" opacity="${item.opacity}"/>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}" viewBox="${left} ${top} ${c.width} ${c.height}">${body}</svg>`,url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  try{c.getContext('2d').drawImage(await imageFrom(url),0,0);children.push({name:item.name||item.char||'Path',left,top,canvas:c});}finally{URL.revokeObjectURL(url);}
 }
 return writePsd({width:project.width,height:project.height,canvas:composite,children},{generateThumbnail:false});
}
