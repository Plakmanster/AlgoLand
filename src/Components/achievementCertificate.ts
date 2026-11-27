import type { AvatarId } from "./AvatarCard";

export const avatarNames: Record<AvatarId, string> = {
  "explorer-max": "ExplorerMax", "tech-nova": "TechNova",
  "puzzle-luna": "PuzzleLuna", "wizard-of-logic": "WizardOfLogic",
};

export function awardFor(score: number | null) {
  if (score === null) return { level: "", title: "", message: "", color: "#a29aaf", light: "#e4dce8", dark: "#6e607d" };
  if (score >= 9) return { level: "Χρυσό τρόπαιο", title: "Μάστερ Αλγορίθμων", message: "Εξαιρετική δουλειά! Η λογική σου λάμπει!", color: "#e7ad32", light: "#fff0a2", dark: "#966016" };
  if (score >= 6) return { level: "Ασημένιο τρόπαιο", title: "Ιππότης Αλγορίθμων", message: "Πολύ καλή δουλειά! Συνέχισε να εξερευνάς!", color: "#b3becd", light: "#f8fcff", dark: "#62768d" };
  return { level: "Χάλκινο τρόπαιο", title: "Μαθητευόμενος Αλγορίθμων", message: "Μπράβο! Κάθε προσπάθεια μετράει!", color: "#c38348", light: "#ffe0aa", dark: "#874624" };
}

type CertificateData = { studentName: string; avatarId: AvatarId | null; score: number; completedAt: Date };

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// A single-page A4 landscape PDF with a high-resolution JPEG image.
// No network service, font download, or additional package is needed.
function imagePdf(jpeg: Uint8Array, width: number, height: number): Blob {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let length = 0;
  function append(value: string | Uint8Array) {
    const bytes = typeof value === "string" ? enc.encode(value) : value;
    chunks.push(bytes); length += bytes.length;
  }
  function object(id: number, body: string, stream?: Uint8Array) {
    offsets[id] = length;
    append(`${id} 0 obj\n${body}`);
    if (stream) { append("\nstream\n"); append(stream); append("\nendstream"); }
    append("\nendobj\n");
  }
  append("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
  object(4, `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  const commands = enc.encode("q\n841.89 0 0 595.28 0 0 cm\n/Im0 Do\nQ\n");
  object(5, `<< /Length ${commands.length} >>`, commands);
  const xref = length;
  append("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) append(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  append(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const buffer = new ArrayBuffer(length);
  const all = new Uint8Array(buffer); let pos = 0;
  for (const chunk of chunks) { all.set(chunk, pos); pos += chunk.length; }
  return new Blob([buffer], { type: "application/pdf" });
}

export async function downloadCertificate(data: CertificateData) {
  const award = awardFor(data.score);
  const hero = data.avatarId ? avatarNames[data.avatarId] : null;
  const [bot, avatar, parchment] = await Promise.all([
    loadImage("/assets/AlgoBot.png"),
    hero ? loadImage(`/assets/avatars/${hero}.png`) : Promise.resolve(null),
    loadImage("/assets/quiz-parchment.webp"),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 2400; canvas.height = 1697;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const ctx: CanvasRenderingContext2D = context;
  // Draw in a 1200 × 848.5 logical space for crisp 2x print output.
  ctx.scale(2, 2);
  const w = 1200, h = 848.5;
  // White A4 margins keep the irregular edges visible and print-friendly.
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
  if (!parchment) throw new Error("Parchment image unavailable");
  // Keep the illustrated curls, banner and flourishes in their original proportions.
  // Extend only the plain middle of the parchment to fit the A4 page.
  const pw = parchment.naturalWidth, ph = parchment.naturalHeight;
  const x = 24, y = 18, dw = 1152, dh = 812;
  const scale = dw / pw;
  const top = Math.round(ph * .28), bottom = Math.round(ph * .26);
  const topH = top * scale, bottomH = bottom * scale;
  ctx.drawImage(parchment, 0, 0, pw, top, x, y, dw, topH);
  ctx.drawImage(parchment, 0, top, pw, ph-top-bottom, x, y+topH, dw, dh-topH-bottomH);
  ctx.drawImage(parchment, 0, ph-bottom, pw, bottom, x, y+dh-bottomH, dw, bottomH);
  const gold = ctx.createLinearGradient(0, 0, w, h);
  gold.addColorStop(0, "#966221"); gold.addColorStop(.5, "#b17a2a"); gold.addColorStop(1, "#94601d");
  function text(value: string, x: number, y: number, size: number, maxWidth: number, color = "#49245e", weight = "bold", family = "Georgia, serif") {
    ctx.font = `${weight} ${size}px ${family}`;
    while (ctx.measureText(value).width > maxWidth && size > 12) { size--; ctx.font = `${weight} ${size}px ${family}`; }
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = color;
    ctx.fillText(value, x, y, maxWidth);
  }
  function image(img: HTMLImageElement | null, x: number, y: number, width: number, height: number) {
    if (!img) return;
    const scale = Math.min(width/img.naturalWidth,height/img.naturalHeight);
    const iw=img.naturalWidth*scale, ih=img.naturalHeight*scale;
    ctx.drawImage(img,x+(width-iw)/2,y+(height-ih)/2,iw,ih);
  }
  text("AlgoLand • Κάστρο της Γνώσης",600,109,23,320,"#4e2b15");
  text("ΔΙΠΛΩΜΑ ΕΠΙΤΕΥΓΜΑΤΟΣ",600,205,41,900);
  ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(350,233);ctx.lineTo(850,233);ctx.stroke();
  text("Απονέμεται στον / στην",600,258,25,850,"#5e3922","normal");
  text(data.studentName,600,302,55,840);
  ctx.strokeStyle="#9c6b2c";ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(315,337);ctx.lineTo(885,337);ctx.stroke();
  text("για την ολοκλήρωση των 10 δοκιμασιών του AlgoLand",600,365,25,880,"#5e3922","normal");
  text(award.title,600,407,39,850);
  ctx.save(); ctx.translate(600,499); ctx.scale(.69,.69); ctx.translate(-600,-574);
  const metal=ctx.createLinearGradient(520,510,680,650);metal.addColorStop(0,award.dark);metal.addColorStop(.28,award.light);metal.addColorStop(.62,award.color);metal.addColorStop(1,award.dark);
  ctx.fillStyle="#62327e";ctx.strokeStyle="#ad7a30";ctx.lineWidth=2;
  for (const side of [-1,1]) {ctx.save();ctx.translate(600,582);ctx.scale(side,1);ctx.beginPath();ctx.moveTo(6,12);ctx.lineTo(55,10);ctx.lineTo(73,95);ctx.lineTo(43,82);ctx.lineTo(20,103);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
  for (const side of [-1,1]) {
    ctx.save();ctx.translate(600,580);ctx.scale(side,1);ctx.strokeStyle=award.dark;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(5,82);ctx.quadraticCurveTo(105,72,109,-39);ctx.stroke();
    for(let i=0;i<6;i++){ctx.save();ctx.translate(43+i*12,72-i*i*3.8);ctx.rotate(.4+i*.16);ctx.fillStyle=award.color;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-18,-8,-12,-31);ctx.quadraticCurveTo(8,-20,0,0);ctx.moveTo(0,0);ctx.quadraticCurveTo(18,-8,12,-28);ctx.quadraticCurveTo(-5,-20,0,0);ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();
  }
  ctx.save();ctx.shadowColor="#5c321f55";ctx.shadowBlur=9;ctx.shadowOffsetY=5;
  ctx.fillStyle=metal;ctx.strokeStyle=award.dark;ctx.lineWidth=3;ctx.beginPath();
  for(let i=0;i<48;i++){const a=i*Math.PI/24;const r=i%2?67:73;const x=600+Math.cos(a)*r,y=574+Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.fillStyle=metal;ctx.strokeStyle=award.light;ctx.lineWidth=3;ctx.beginPath();ctx.arc(600,574,59,0,Math.PI*2);ctx.fill();ctx.stroke();
  text(`${data.score}/10`,600,574,36,100,"#49245e");
  ctx.restore();
  text(award.level,600,589,26,450);
  image(bot,146,422,210,166); image(avatar,844,422,210,166);
  text("AlgoBot",251,607,23,220);
  if(hero) text(hero.replace(/([a-z])([A-Z])/g, "$1 $2").replace("Of", "of"),949,607,23,220);
  text(`Ημερομηνία: ${data.completedAt.toLocaleDateString("el-GR")}`,600,625,21,530,"#5e3922","normal");
  text("Κάθε βήμα είναι μια νέα ανακάλυψη!",600,651,22,750);
  const jpeg = Uint8Array.from(atob(canvas.toDataURL("image/jpeg",.95).split(",")[1]), c => c.charCodeAt(0));
  const url = URL.createObjectURL(imagePdf(jpeg,canvas.width,canvas.height));
  const a = document.createElement("a"); a.href=url; a.download="AlgoLand-Diploma.pdf";
  document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url),60_000);
}
