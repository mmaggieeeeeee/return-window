import { traits } from "./avatar.js";

// Each silhouette is drawn in the same portrait coordinate system, from crown to shoulders.
const styles = {
  bare: ["", "M32 46 Q28 18 51 17 Q75 14 72 45 Q68 22 53 23 Q37 23 32 46Z"],
  crop: ["", "M30 49 Q26 38 31 27 L28 28 Q32 19 42 17 L38 16 Q50 10 61 16 Q77 16 73 48 L68 36 Q62 34 62 28 Q54 34 44 33 L48 28 Q33 38 34 46Z"],
  fringe: ["", "M30 52 Q21 27 39 18 Q59 5 70 23 Q79 33 71 52 Q70 36 62 27 Q59 38 39 43 Q46 37 49 31 Q36 44 30 52Z"],
  curls: ["", "M30 51 Q22 49 26 42 Q20 37 26 31 Q22 22 31 22 Q31 14 39 16 Q44 8 51 14 Q60 8 66 17 Q76 15 75 25 Q83 30 76 38 Q80 45 72 51 L68 39 Q60 41 60 32 Q53 39 49 32 Q42 40 37 35Z"],
  bob: ["M47 15 Q25 14 26 43 Q28 62 20 69 Q32 81 52 71 Q68 78 81 66 Q72 54 75 39 Q76 16 55 15Z","M28 58 Q20 20 47 14 Q74 8 75 46 L71 61 Q70 34 57 25 Q49 38 36 40Z"],
  shoulder: ["M50 15 Q25 12 25 44 Q26 56 20 66 Q13 79 25 83 Q33 87 20 92 Q41 97 51 80 Q65 95 84 86 Q72 82 80 71 Q83 64 76 52 Q79 14 50 15Z","M28 63 Q25 53 27 39 Q24 18 47 14 Q76 9 74 45 Q73 55 77 62 Q67 56 67 43 Q65 31 57 25 Q48 36 39 37 Q31 41 28 63Z"],
  long: ["M52 13 Q25 11 25 40 Q26 72 16 101 Q37 99 49 91 Q66 104 85 102 Q75 79 76 44 Q78 13 52 13Z","M27 87 Q30 64 27 46 Q22 12 51 13 Q76 10 75 42 Q72 66 79 88 Q66 68 68 48 Q70 32 53 23 Q48 34 39 40 Q32 50 32 63 Q32 78 27 87Z"],
  layers: ["M49 14 Q26 16 26 42 Q29 59 18 68 L24 67 Q24 85 12 96 Q30 95 36 85 L30 101 Q46 97 52 84 Q69 104 89 95 Q78 88 76 78 L85 82 Q74 65 76 43 Q79 15 49 14Z","M26 66 Q30 52 26 42 Q23 17 45 14 Q75 6 75 40 Q71 57 80 68 Q68 62 66 49 Q65 34 58 27 Q55 38 39 43 L45 36 Q32 43 31 58Z"]
};

export function drawPortrait(face) {
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=240;
  const ctx=canvas.getContext("2d");
  ctx.scale(2.4,2.4);
  ctx.lineCap=ctx.lineJoin="round";
  function fill(d,color){ctx.fillStyle=color;ctx.fill(new Path2D(d));}
  function line(d,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(new Path2D(d));}
  function gradient(a,b,c){
    const g=ctx.createLinearGradient(27,20,73,75);
    g.addColorStop(0,a);g.addColorStop(.46,b);g.addColorStop(1,c);return g;
  }
  const skin=traits.skin[face.skin], shade=traits.shade[face.shade];
  const hair=gradient(shade,shade, "#302735");
  const [back,front]=styles[face.hair];
  ctx.translate(9,-4);
  ctx.scale(.82,.82);
  if(back)fill(back,hair);
  fill("M42 65 Q45 80 39 82 L22 91 L18 102 H83 L77 91 L60 82 Q54 80 58 65Z",skin);
  fill("M42 72 Q49 78 58 70 L56 76 Q50 82 43 79Z","#673f4229");
  const shirt="M4 131 L11 101 Q14 88 38 81 Q48 95 62 81 Q85 87 90 101 L97 131Z";
  const fabric={polo:"#719eb5",tee:"#676b86",hoodie:"#86b5ae",blouse:"#efdbc9",knit:"#b48395",blazer:"#9184ac"};
  fill(shirt,fabric[face.outfit]);
  if(face.outfit==="polo"){fill("M36 81 L49 87 L45 93 L34 85Z M63 81 L50 87 L55 93 L66 85Z","#47758c");line("M50 87 V98","#43697c",1.5);}
  else if(face.outfit==="hoodie"){
    fill("M34 82 Q33 73 40 76 Q47 86 59 77 Q68 72 67 82 L54 94 L48 90 L45 94Z","#699c97");
    line("M45 91 L44 106 M55 91 L57 104","#fff2dc",1.5);
  }else if(face.outfit==="blouse"){
    fill("M38 80 L50 88 L43 96 L34 84Z M62 80 L50 88 L57 96 L66 84Z","#fffbf4");
    line("M50 90 V128","#ac8d85",1);
  }else if(face.outfit==="knit"){
    ctx.save();ctx.clip(new Path2D(shirt));
    for(const y of [96,104,112,120])line("M5 "+y+" Q50 "+(y+6)+" 95 "+y,"#f8e7d9",3);
    ctx.restore();
  }else if(face.outfit==="blazer"){
    fill("M37 81 Q49 94 62 81 L50 115Z","#fff1e3");
    fill("M35 81 L48 112 L34 100 L37 96 L29 92Z M64 81 L52 112 L67 99 L63 95 L71 91Z","#baabc9");
  }
  const jaw={female:"Q64 72 51 76 Q40 73 34 62",male:"L66 67 Q61 73 52 75 L40 71 L34 62",classic:"Q66 71 52 76 Q41 73 34 62"}[face.base];
  fill("M32 44 Q29 20 50 19 Q75 15 72 44 L70 57 "+jaw+"Z",skin);
  line("M36 45 Q41 42 46 44 M56 44 Q62 41 67 44",shade,1.5);
  if(face.mood==="calm"){
    line("M36 49 Q41 54 46 49 M56 49 Q61 54 67 48","#44363d",1.5);
  }else{
  line("M36 50 Q41 46 46 50 M56 50 Q62 46 67 49","#44363d",1.35);
  fill("M40 49 Q43 47 43 51 Q42 54 40 51Z","#403239");
  if(face.mood!=="wink")fill("M60 49 Q63 47 63 51 Q62 54 60 51Z","#403239");
  }
  line("M52 50 Q51 55 49 58 Q50 60 53 59","#804d496b",1);
  if(face.accessory==="blush")line("M36 56 L42 57 M60 57 L66 55","#c5737777",3);
  if(face.mood==="delight")fill("M44 64 Q51 66 59 63 Q53 75 44 64Z","#95565a");
  else if(face.mood==="wonder")fill("M48 65 C48 59 56 59 56 65 C56 71 48 71 48 65Z","#91525a");
  else if(face.mood==="grin"){fill("M42 63 Q52 66 61 62 Q54 76 42 63Z","#95565a");line("M46 65 Q52 67 57 64","#fff5ec",2);}
  else line("M45 65 Q52 68 58 63","#97595c",1.35);
  if(face.accessory==="glasses")line("M33 47 Q39 45 47 47 Q49 56 41 56 Q34 56 33 47Z M55 47 Q61 45 69 47 Q68 56 61 56 Q54 56 55 47Z M47 49 Q51 47 55 49","#514954",1.3);
  fill(front,hair);
  ctx.save();ctx.clip(new Path2D(front));
  for(const offset of [0,4,9]){
    ctx.save();ctx.translate(offset,0);
    line("M51 16 Q32 23 30 43 Q30 58 25 68 M54 16 Q68 20 71 36","#fff2da40",.85);
    ctx.restore();
  }
  ctx.restore();
  if(face.accessory==="hoops")line("M32 56 C22 64 37 70 34 58 M71 56 C81 64 66 70 69 58","#c5974d",2);
  if(face.accessory==="clips")line("M32 36 L40 32 M32 40 L40 36","#fff2db",2.4);
  if(face.accessory==="band")line("M29 40 C29 10 67 4 73 38","#ae718c",3.5);
  if(face.accessory==="pendant"){
    line("M39 81 Q49 102 62 81","#ca9e59",1.4);
    fill("M51 90 L54 94 L51 98 L48 94Z","#88c8c4");
  }
  if(face.accessory==="tie")fill("M46 86 L55 86 L52 92 L56 110 L51 115 L47 110 L50 92Z","#76516e");
  return canvas;
}
