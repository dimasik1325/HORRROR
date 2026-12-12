// Stress is non-lethal and never changes movement speed or monster perception.
// At low sanity stamina recovers more slowly, with an explicit HUD warning.
export function staminaRecoveryRate(sanity,enabled=true){
 if(!enabled||!Number.isFinite(sanity)||sanity>=65)return 14;
 const severity=Math.max(0,Math.min(1,(65-sanity)/35));
 return 14*(1-.35*severity);
}
export function stressMessage(sanity,enabled=true){
 if(!enabled||!Number.isFinite(sanity)||sanity>=65)return '';
 return sanity<=30?'Сильный стресс: выносливость восстанавливается на 35% медленнее.':'Стресс замедляет восстановление выносливости. Свет и семейные фотографии помогают успокоиться.';
}
