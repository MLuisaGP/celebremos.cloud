// Adapted from the frozen v2.4 portraitRoom rules; no assets or global DOM state.
export function portraitGeometry(width,height,variant,ratio=1038/1355){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0||ratio<=0)throw new Error('Invalid portrait layout');
 const close=variant==='portrait-close';let w,h,x,y;
 if(width<=640){
  const fullWidth=Math.min(width,(height-30)*ratio);
  if(close){y=Math.max(22,height*.065);w=Math.max(fullWidth*1.25,(height-y+height*.10)*ratio);h=w/ratio;}
  else{w=fullWidth;h=w/ratio;y=Math.max(8,(height-h-8)*.90);}
  x=(width-w)/2;
 }else{
  const fullWidth=Math.min(width*.51,height*.94*ratio);
  w=close?Math.min(width*.73,fullWidth*1.33):fullWidth;h=w/ratio;
  x=width*.275-w/2;y=close?Math.max(height*.045,(height-h)*.30):Math.max(8,(height-h)*.5);
 }
 const fadeEnd=Math.max(1,Math.min(h,height-y));
 return {x,y,width:w,height:h,fadeStart:fadeEnd*.5,fadeEnd,mask:width<=640||close};
}
