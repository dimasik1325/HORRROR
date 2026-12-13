// Cached TV targets and image buffers avoid traversing the whole house and
// allocating a fresh pixel array every refresh. Reduced-scare mode is steady.
export function updateTV(screens,reducedScares=false,random=Math.random){
 for(const screen of screens){
  const canvas=screen.screenCanvas,context=screen.context || (screen.context=canvas.getContext('2d'));
  if(reducedScares){
   if(!screen.steady){context.fillStyle='#151a1b';context.fillRect(0,0,canvas.width,canvas.height);screen.screenTex.needsUpdate=true;screen.steady=true;}
   continue;
  }
  screen.steady=false;
  const image=screen.image || (screen.image=context.createImageData(canvas.width,canvas.height));
  for(let i=0;i<image.data.length;i+=4){const v=random()*255;image.data[i]=v;image.data[i+1]=v;image.data[i+2]=v;image.data[i+3]=255;}
  context.putImageData(image,0,0);
  if(random()<.02){context.fillStyle='#000';context.fillRect(40,20,48,56);context.fillStyle='#fff';context.fillRect(52,36,8,8);context.fillRect(68,36,8,8);}
  screen.screenTex.needsUpdate=true;
 }
}
