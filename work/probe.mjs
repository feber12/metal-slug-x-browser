import sharp from 'sharp';
const key=(r,g,b)=> (Math.abs(r-153)<24&&Math.abs(g-217)<24&&Math.abs(b-234)<24);
async function components(file,region){
 const {data,info}=await sharp(file).extract(region).raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h,channels:c}=info; const seen=new Uint8Array(w*h); const boxes=[];
 const opaque=i=>{const a=data[i+c-1]; if(a<16)return false; const r=data[i],g=data[i+1],b=data[i+2]; return !key(r,g,b);};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const idx=y*w+x; if(seen[idx]||!opaque(idx*c))continue;
  let minx=x,maxx=x,miny=y,maxy=y,area=0; const stack=[idx]; seen[idx]=1;
  while(stack.length){const p=stack.pop(); const px=p%w,py=(p/w)|0; area++; minx=Math.min(minx,px);maxx=Math.max(maxx,px);miny=Math.min(miny,py);maxy=Math.max(maxy,py);
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=px+dx,ny=py+dy; if(nx<0||ny<0||nx>=w||ny>=h)continue; const ni=ny*w+nx; if(!seen[ni]&&opaque(ni*c)){seen[ni]=1;stack.push(ni);}}}
  if(area>40)boxes.push({x:minx+region.left,y:miny+region.top,w:maxx-minx+1,h:maxy-miny+1,area});
 }
 boxes.sort((a,b)=>a.y-b.y||a.x-b.x); console.log(file,region,boxes.slice(0,20));
}
await components('uploads/image.png',{left:0,top:680,width:220,height:110});
await components('uploads/image.png',{left:0,top:770,width:220,height:70});
