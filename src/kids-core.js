(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.OIsymKidsCore=factory();})(typeof globalThis!=='undefined'?globalThis:window,function(){
'use strict';
const groups=[
 ['rutina','Mi rutina','today',10,'#b67742',false,'Tender mi cama|Preparar mi mochila|Ordenar mi escritorio|Guardar mis juguetes|Doblar mi ropa|Preparar la ropa de mañana|Regar una planta|Organizar mis libros|Limpiar mi mesa|Preparar mis materiales|Guardar mis zapatos|Revisar mi agenda|Separar papel para reciclar|Organizar mis lápices|Preparar mi estuche|Ayudar a poner la mesa'],
 ['lectura','Lectura e idiomas','tasks',15,'#8662bd',true,'Leer un cuento|Leer una novela|Leer un cómic|Leer un poema|Leer una fábula|Inventar un cuento|Escribir un diario|Escribir una carta|Buscar palabras nuevas|Practicar ortografía|Contar una historia|Leer en voz alta|Practicar inglés|Aprender palabras en francés|Hacer una sopa de letras|Escribir una descripción|Practicar trabalenguas|Crear un personaje'],
 ['mates','Matemáticas','insights',15,'#4b86c1',true,'Sumas|Restas|Multiplicaciones|Divisiones|Tablas de multiplicar|Fracciones|Decimales|Geometría|Medir longitudes|Leer la hora|Contar monedas de juguete|Resolver un problema|Patrones numéricos|Clasificar figuras|Comparar cantidades|Practicar cálculo mental|Hacer un rompecabezas|Jugar sudoku sencillo|Simetría|Dibujar una gráfica'],
 ['ciencia','Ciencia y naturaleza','goals',15,'#40876d',true,'Observar las nubes|Identificar hojas|Dibujar el ciclo del agua|Aprender sobre planetas|Observar insectos a distancia|Aprender sobre animales|Clasificar piedras|Explorar mapas|Aprender sobre el clima|Dibujar una flor|Investigar dinosaurios|Aprender sobre el océano|Identificar constelaciones|Hacer un diario de naturaleza|Aprender sobre el sonido|Explorar imanes escolares|Aprender sobre los ecosistemas|Investigar el cuerpo humano'],
 ['arte','Arte y música','activities',20,'#ca6785',true,'Dibujar|Colorear|Pintar con acuarelas|Hacer origami sencillo|Crear un collage|Hacer una historieta|Diseñar una tarjeta|Modelar con plastilina|Crear un patrón de colores|Practicar piano|Practicar violín|Practicar guitarra|Practicar flauta|Practicar ritmo|Escuchar una pieza musical|Inventar una melodía|Cantar|Hacer un dibujo digital|Crear una portada|Diseñar un marcapáginas'],
 ['juego','Juego y creatividad','dashboard',20,'#bd8d37',false,'Construir con bloques|Jugar un juego de mesa|Armar un rompecabezas|Jugar memoria|Inventar un juego|Jugar con muñecos|Construir una ciudad de papel|Jugar a adivinar|Hacer una búsqueda de colores en casa|Resolver un laberinto|Jugar a las palabras|Dibujar un mapa imaginario|Crear una historia de aventuras|Jugar ajedrez|Jugar damas|Jugar dominó'],
 ['bienestar','Bienestar y descanso','timer',10,'#5d9a98',false,'Descansar|Tomar agua|Desayunar|Comer|Cenar|Cepillarme los dientes|Lavarme las manos|Prepararme para dormir|Escuchar música tranquila|Respirar con calma|Hablar con mi familia|Tiempo libre|Pasear con un adulto|Bailar por diversión|Jugar al aire libre con supervisión|Estirar suavemente|Leer por placer|Tomar una pausa'],
 ['escuela','Escuela y proyectos','calendar',20,'#6579c8',true,'Hacer tarea de matemáticas|Hacer tarea de español|Repasar historia|Repasar geografía|Estudiar ciencias|Practicar vocabulario|Organizar apuntes|Preparar una exposición|Leer el libro de clase|Resolver ejercicios|Preparar un proyecto escolar|Revisar mi tarea|Escribir un resumen|Crear tarjetas de estudio|Practicar programación|Diseñar una presentación|Investigar un tema|Preparar preguntas para clase'],
 ['familia','Familia y convivencia','profiles',15,'#c08064',false,'Jugar con mi familia|Hablar sobre mi día|Leer juntos|Hacer una actividad en familia|Ayudar a guardar la compra|Preparar una tarjeta de agradecimiento|Visitar a mis abuelos con mi familia|Ordenar un espacio juntos|Elegir un cuento juntos|Preparar una merienda con un adulto|Cuidar una planta juntos|Compartir ideas para el fin de semana']
];
const CATEGORIES=groups.map(([id,name,icon,minutes,color,eligible])=>({id,name,icon,minutes,color,eligible}));
const CATALOG=groups.flatMap(([category,name,icon,minutes,color,eligible,names])=>names.split('|').map((title,i)=>({id:category+'-'+(i+1),title,category,minutes,eligible,icon,color})));
const REWARDS=[{id:'comet',name:'Cometa violeta',cost:3,color:'#8264c9',symbol:'comet'},{id:'garden',name:'Jardín de menta',cost:5,color:'#459b82',symbol:'garden'},{id:'sunset',name:'Cielo de durazno',cost:7,color:'#d78c57',symbol:'sunset'},{id:'ocean',name:'Océano de colores',cost:9,color:'#4e8bc4',symbol:'ocean'},{id:'lavender',name:'Cielo lavanda',cost:0,color:'#8f73c0',symbol:'lavender'},{id:'lagoon',name:'Laguna turquesa',cost:0,color:'#51a8aa',symbol:'lagoon'},{id:'peach',name:'Tarde de miel',cost:0,color:'#d9a153',symbol:'peach'},{id:'meadow',name:'Pradera fresca',cost:0,color:'#7ca85c',symbol:'meadow'}];
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
const validDate=x=>typeof x==='string'&&datePattern.test(x)&&Number.isFinite(Date.parse(x+'T12:00:00'));
const str=(x,n=140)=>typeof x==='string'?x.trim().slice(0,n):'';
const whole=(x,min,max,fallback)=>Number.isFinite(Number(x))?Math.min(max,Math.max(min,Math.floor(Number(x)))):fallback;
const unique=(arr,key,max)=>{const seen=new Set();return arr.filter(v=>v&&v[key]&&!seen.has(v[key])&&seen.add(v[key])).slice(0,max);};
function normalize(raw){
 const v=raw&&typeof raw==='object'?raw:{},p=v.parent&&typeof v.parent==='object'?v.parent:{};
 const pin=p.pin&&/^[a-f0-9]{32}$/.test(p.pin.salt||'')&&/^[a-f0-9]{64}$/.test(p.pin.hash||'')?{salt:p.pin.salt,hash:p.pin.hash}:null;
 const custom=unique((Array.isArray(v.custom)?v.custom:[]).filter(x=>x&&str(x.id,80)&&str(x.title)).map(x=>({id:str(x.id,80),title:str(x.title),category:CATEGORIES.some(c=>c.id===x.category)?x.category:'escuela',minutes:whole(x.minutes,5,120,15),eligible:x.eligible===true})), 'id',100);
 const exercises=unique((Array.isArray(v.exercises)?v.exercises:[]).filter(x=>x&&str(x.id,80)&&str(x.question,300)&&['choice','text','truefalse','order','match'].includes(x.type)).map(x=>({id:str(x.id,80),type:x.type,question:str(x.question,300),options:(Array.isArray(x.options)?x.options:[]).map(o=>str(o,120)).filter(Boolean).slice(0,8),answer:str(x.answer,300),hint:str(x.hint,200),explanation:str(x.explanation,300)})).filter(x=>x.answer),'id',100);
 const credits=unique((Array.isArray(v.credits)?v.credits:[]).filter(x=>x&&str(x.taskId,100)&&validDate(x.date)).map(x=>({taskId:str(x.taskId,100),date:x.date,amount:1})),'taskId',3000);
 const rewardIds=new Set([...REWARDS,...SHOP].map(x=>x.id));
 const unlocked=[...new Set((Array.isArray(v.unlocked)?v.unlocked:[]).filter(x=>rewardIds.has(x)))];
 const days=[...new Set((Array.isArray(v.days)?v.days:[]).filter(validDate))].sort().slice(-3000);
 return {enabled:v.enabled===true,parent:{pin,allowAdd:p.allowAdd!==false,rewards:p.rewards!==false,allowed:Array.isArray(p.allowed)?[...new Set(p.allowed.filter(x=>CATEGORIES.some(c=>c.id===x)))]:CATEGORIES.map(c=>c.id)},custom,exercises,credits,unlocked,days,
 protectedDays:[...new Set((Array.isArray(v.protectedDays)?v.protectedDays:[]).filter(validDate))].sort().slice(-1000),
 portrait:SHOP.some(r=>r.id===v.portrait)&&unlocked.includes(v.portrait)?v.portrait:'',
 art:unlocked.includes(v.art)?v.art:'',};
}
function fold(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
function search(k,q='',category='all',parent=false){
 k=normalize(k);const query=fold(q).trim().split(/\s+/).filter(Boolean);
 return [...CATALOG,...k.custom].filter(x=>(parent||k.parent.allowed.includes(x.category))&&(category==='all'||category===x.category)&&query.every(w=>fold(x.title+' '+(CATEGORIES.find(c=>c.id===x.category)?.name||'')).includes(w)));
}
const SHOP=['Draco','Luna','Sombra','Merlín'].map((name,i)=>({name,id:'cast'+(19+i),cost:4+i,index:19+i}));
function purchase(raw,id,today,move){
 const k=normalize(raw);
 if(!k.parent.rewards)return null;
 if(id==='shield'){
  const gap=move(today,-1);
  if(balance(k)<3||k.days.includes(gap)||k.protectedDays.includes(gap)||!k.days.includes(move(today,-2)))return null;
  k.protectedDays.push(gap);
 }else{
  const item=SHOP.find(r=>r.id===id);
  if(!item)return null;
  if(!k.unlocked.includes(id)){
    if(balance(k)<item.cost)return null;
    k.unlocked.push(id);
  }
  k.portrait=k.portrait===id?'':id;
 }
 return k;
}
function streak(k,today,move){
 const all=new Set([...k.days,...k.protectedDays]);
 let d=all.has(today)?today:move(today,-1),n=0;
 while(all.has(d)&&n<4000){n++;d=move(d,-1);}
 return n;
}
function balance(k){k=normalize(k);return Math.max(0,k.credits.length-3*k.protectedDays.length-k.unlocked.reduce((sum,id)=>sum+([...REWARDS,...SHOP].find(r=>r.id===id)?.cost||0),0));}
function noteCompletion(raw,task,date){
 const k=normalize(raw);if(!task?.id||!validDate(date))return k;
 if(!k.days.includes(date)&&k.days.length<3000)k.days.push(date);k.days.sort();
 const category=task.kidsCategory;
 const allowed=task.kidsEligible===true&&CATEGORIES.some(c=>c.id===category&&c.eligible);
 if(k.parent.rewards&&allowed&&k.credits.length<3000&&!k.credits.some(c=>c.taskId===task.id)&&k.credits.filter(c=>c.date===date).length<3)k.credits.push({taskId:task.id,date,amount:1});
 return k;
}
function redeem(raw,id){const k=normalize(raw),r=REWARDS.find(x=>x.id===id);if(!r||!k.parent.rewards||k.unlocked.includes(id)||balance(k)<r.cost)return null;k.unlocked.push(id);k.art=id;return k;}
function weeklyDays(k,date){const end=Date.parse(date+'T12:00:00');return normalize(k).days.filter(d=>{const ms=Date.parse(d+'T12:00:00');return ms<=end&&ms>=end-6*86400000;}).length;}
const BRAIN=[
 {id:'b1',type:'choice',question:'¿Qué número sigue? 2, 4, 6, 8…',options:['9','10','12'],answer:'10',hint:'Suma dos cada vez.',explanation:'La diferencia entre números vecinos es 2.'},
 {id:'b2',type:'choice',question:'¿Qué figura tiene tres lados?',options:['Círculo','Triángulo','Cuadrado'],answer:'Triángulo',hint:'Su nombre comienza con tri.',explanation:'Un triángulo tiene tres lados.'},
 {id:'b3',type:'text',question:'¿Cuánto es 7 + 5?',options:[],answer:'12',hint:'Puedes empezar en 7 y contar cinco más.',explanation:'7 + 5 = 12.'},
 {id:'b4',type:'truefalse',question:'La Luna refleja la luz del Sol.',options:['Verdadero','Falso'],answer:'Verdadero',hint:'Piensa de dónde viene su luz.',explanation:'La superficie lunar refleja luz solar.'},
 {id:'b5',type:'choice',question:'¿Cuál de estas palabras rima con gato?',options:['Sol','Pato','Mesa'],answer:'Pato',hint:'Escucha la última parte de cada palabra.',explanation:'Gato y pato terminan en -ato.'},
 {id:'b6',type:'order',question:'Ordena estos números de menor a mayor.',options:['9','2','5'],answer:'2|5|9',hint:'Empieza por el número más pequeño.',explanation:'2 es menor que 5, que es menor que 9.'},
 {id:'b7',type:'match',question:'Relaciona cada animal con su grupo.',options:['Perro= Mamífero','Águila= Ave','Salmón= Pez'],answer:'Perro= Mamífero|Águila= Ave|Salmón= Pez',hint:'Piensa en cómo se desplazan.',explanation:'Cada animal pertenece a uno de estos grupos.'},
 {id:'b8',type:'choice',question:'¿Qué objeto sirve para medir el tiempo?',options:['Regla','Reloj','Lupa'],answer:'Reloj',hint:'Tiene números u horas.',explanation:'El reloj indica el tiempo.'},
 {id:'b9',type:'text',question:'¿Cuántos lados tiene un cuadrado?',options:[],answer:'4',hint:'Dibuja uno en tu mente.',explanation:'Tiene cuatro lados iguales.'},
 {id:'b10',type:'choice',question:'Completa el patrón: azul, rojo, azul, rojo…',options:['Verde','Azul','Amarillo'],answer:'Azul',hint:'Se alternan dos colores.',explanation:'Después del rojo vuelve el azul.'},
 {id:'b11',type:'choice',question:'¿Cuál es el doble de 6?',options:['10','12','14'],answer:'12',hint:'Suma 6 + 6.',explanation:'Doblar significa sumar dos veces la misma cantidad.'},
 {id:'b12',type:'truefalse',question:'Las plantas necesitan luz para crecer.',options:['Verdadero','Falso'],answer:'Verdadero',hint:'Piensa en una planta cerca de una ventana.',explanation:'La luz ayuda a las plantas a producir energía.'}
];
function check(exercise,answer){return fold(answer).replace(/\s*([|=])\s*/g,'$1').trim()===fold(exercise.answer).replace(/\s*([|=])\s*/g,'$1').trim();}
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const unhex=s=>Uint8Array.from(s.match(/../g)||[],v=>parseInt(v,16));
async function digest(pin,salt,crypto){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
 return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations:210000},key,256)));
}
async function createPin(pin,crypto){if(!/^\d{6,12}$/.test(pin))throw Error('Usa entre 6 y 12 números.');if(!crypto?.subtle)throw Error('El dispositivo no ofrece almacenamiento criptográfico compatible.');const salt=hex(crypto.getRandomValues(new Uint8Array(16)));return {salt,hash:await digest(pin,salt,crypto)};}
async function verifyPin(pin,record,crypto){if(!record||!/^\d{6,12}$/.test(pin)||!crypto?.subtle)return false;const hash=await digest(pin,record.salt,crypto);let diff=0;for(let i=0;i<hash.length;i++)diff|=hash.charCodeAt(i)^record.hash.charCodeAt(i);return diff===0;}
return {SHOP,purchase,streak,CATEGORIES,CATALOG,REWARDS,BRAIN,normalize,search,balance,noteCompletion,redeem,weeklyDays,check,createPin,verifyPin};
});