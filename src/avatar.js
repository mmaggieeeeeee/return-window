export const traits = {
  skin: { ivory:"#ffe0c4", honey:"#eab581", bronze:"#c48961", umber:"#965f42", espresso:"#684434" },
  hair: { crop:"Short crop", fringe:"Side fringe", curls:"Curls", bare:"Shaved", bob:"Chin-length bob", shoulder:"Shoulder-length waves", long:"Long straight hair", layers:"Long layers" },
  shade: { ink:"#352c36", chestnut:"#775043", gold:"#ce995a", lilac:"#a48dc2" },
  mood: { smile:"Smile", wink:"Wink", delight:"Delighted", wonder:"Surprised", calm:"Serene", grin:"Grinning" },
  accessory: { none:"None", glasses:"Round glasses", blush:"Rosy cheeks", hoops:"Gold hoops", clips:"Pearl barrettes", band:"Velvet headband", pendant:"Pendant necklace", tie:"Knit tie" },
  outfit: { tee:"Crewneck tee", hoodie:"Mint hoodie", blouse:"Collared blouse", knit:"Striped sweater", blazer:"Lilac blazer", polo:"Blue polo" }
};
export const defaultPortrait = "face:ivory:fringe:chestnut:smile:none:tee:female";
export function portraitTraits(icon) {
  if (typeof icon !== "string") return null;
  const [kind,...values] = icon.split(":");
  const entries = Object.entries(traits);
  const base = values.length >= 6 ? values.pop() : "classic";
  if (values.length === 5) values.push("tee");
  if (!["classic","female","male"].includes(base)) return null;
  if (kind !== "face" || values.length !== entries.length ||
      !entries.every(([,options],i)=>Object.hasOwn(options,values[i]))) return null;
  return { ...Object.fromEntries(entries.map(([key],i)=>[key,values[i]])), base:base === "classic" ? "female" : base };
}

export function portraitIcon(face){
  return ["face",...Object.keys(traits).map(key=>face[key]),face.base].join(":");
}
export function keyboardEmoji(value){
  return typeof value==="string" && value.length<=96 &&
    /^(?:\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20E3|\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?(?:[\u{E0020}-\u{E007E}]+\u{E007F})?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)*)$/u.test(value);
}
export function photoIcon(value){
  return typeof value==="string" && value.length<63000 && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value);
}
export function wardrobe(face,key){
  const hidden=face.base==="male"?["clips","blouse","band"]:["tie","polo"];
  return Object.fromEntries(Object.entries(traits[key]).filter(([k])=>!hidden.includes(k)||k===face[key]));
}
