// These are optional, persistent discoveries, distinct from the existing 50 mementos.
export const TUNNEL_NOTES=[
 {id:'tunnel-note-entry',floor:5,x:4,z:2,title:'Записка у люка',text:'Сестра: «Если насос заработал, значит, ты нашёл наш старый путь. Не верь тому, кто зовёт тебя из темноты моим голосом».'},
 {id:'tunnel-note-pipes',floor:5,x:6,z:-6,title:'Запись на трубе',text:'Отец: «Дом удерживает Хранителя, но не создаёт его. Я запер здесь не чудовище, а дверь, через которую оно приходит».'},
 {id:'tunnel-note-gate',floor:5,x:-4,z:-10,title:'Схема решётки',text:'Сестра: «Колесо слева от решётки поднимает её вручную. Я оставила следы к лесу, чтобы ты знал, куда идти».'},
];
const ids=new Set(TUNNEL_NOTES.map(n=>n.id));
export const validTunnelNotes=notes=>Array.isArray(notes)&&new Set(notes).size===notes.length&&notes.every(id=>ids.has(id));
export function collectTunnelNote(notes,id){return ids.has(id)&&!notes.includes(id)?[...notes,id]:notes;}
