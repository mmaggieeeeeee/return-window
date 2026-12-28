export function photoEditor(onChange){
  const root=document.createElement("div");
  const label=document.createElement("label"), file=document.createElement("input");
  label.textContent="Choose a profile photo";
  file.type="file";file.accept="image/*";label.append(file);root.append(label);
  const note=document.createElement("p"), stage=document.createElement("canvas");
  note.setAttribute("role","status");stage.hidden=true;stage.tabIndex=0;
  stage.setAttribute("aria-label","Crop position. Use arrow keys to move the square.");
  const size=document.createElement("input"), sizing=document.createElement("label");
  sizing.textContent="Crop size";size.type="range";size.min="10";size.max="100";size.value="80";
  sizing.append(size);sizing.hidden=true;root.append(note,stage,sizing);
  const result=document.createElement("canvas");result.width=result.height=160;
  let photo=null,x=0,y=0,side=0,drag=null,version=0;
  function paint(){
    const w=stage.width,h=stage.height;
    x=Math.max(0,Math.min(w-side,x));y=Math.max(0,Math.min(h-side,y));
    const ctx=stage.getContext("2d");ctx.drawImage(photo,0,0,w,h);
    ctx.fillStyle="rgba(27,21,35,.54)";ctx.fillRect(0,0,w,h);
    ctx.save();ctx.beginPath();ctx.rect(x,y,side,side);ctx.clip();ctx.drawImage(photo,0,0,w,h);ctx.restore();
    ctx.strokeStyle="white";ctx.lineWidth=2;ctx.strokeRect(x,y,side,side);
  }
  function save(){
    const ctx=result.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,160,160);
    const sx=photo.naturalWidth/stage.width,sy=photo.naturalHeight/stage.height;
    ctx.drawImage(photo,x*sx,y*sy,side*sx,side*sy,0,0,160,160);
    onChange(result.toDataURL("image/jpeg",.78));
  }
  file.onchange=async()=>{
    const selected=file.files[0];if(!selected)return;
    const current=++version,url=URL.createObjectURL(selected),img=new Image();
    photo=null;stage.hidden=sizing.hidden=true;onChange("");note.textContent="Opening photo…";
    try{
      img.src=url;await img.decode();if(current!==version)return;
      photo=img;const scale=640/Math.max(img.naturalWidth,img.naturalHeight);
      stage.width=Math.max(1,Math.round(img.naturalWidth*scale));stage.height=Math.max(1,Math.round(img.naturalHeight*scale));
      side=Math.min(stage.width,stage.height)*Number(size.value)/100;
      x=(stage.width-side)/2;y=(stage.height-side)/2;
      stage.hidden=sizing.hidden=false;note.textContent="Drag the square to frame your photo. The circle shows your profile image.";
      paint();save();
    }catch{if(current===version)note.textContent="This image could not be opened. Try a JPEG or PNG photo.";}
    finally{URL.revokeObjectURL(url);}
  };
  function point(e){const r=stage.getBoundingClientRect();return [(e.clientX-r.left)*stage.width/r.width,(e.clientY-r.top)*stage.height/r.height];}
  stage.onpointerdown=e=>{
    const [px,py]=point(e);const inside=px>=x&&px<=x+side&&py>=y&&py<=y+side;
    drag=inside?[px-x,py-y]:[side/2,side/2];stage.setPointerCapture(e.pointerId);move(e);
  };
  function move(e){if(!drag)return;const [px,py]=point(e);x=px-drag[0];y=py-drag[1];paint();save();}
  stage.onpointermove=move;stage.onlostpointercapture=()=>{drag=null;};
  stage.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();x+=d[0]*(e.shiftKey?10:1);y+=d[1]*(e.shiftKey?10:1);paint();save();};
  size.oninput=()=>{const prev=side;side=Math.min(stage.width,stage.height)*Number(size.value)/100;x+=(prev-side)/2;y+=(prev-side)/2;paint();save();};
  root.className="profile-photo-editor";return root;
}
