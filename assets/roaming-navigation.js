import {route} from "./roaming-decisions.js"
const html=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const positioned=(d,r,ch)=>d.contents[r?.roByChapter?.[ch.id]]&&ch.contents.includes(r.roByChapter[ch.id])?r.roByChapter[ch.id]:null
export function chapter(d,r,ch){
 const id=positioned(d,r,ch)
 return id?route(d,id).slice(1):ch.resumeLink
}
export function status(d,r,ch){
 const m=d.roaming?.modules.find(v=>v.chapter===ch.id)
 if(!r||!d.roaming)return ''
 if(m&&r.badges?.includes(m.badge))return m.id===5?'✓ Cas validé':'✓ Module validé'
 const w=m&&r.roWork?.[m.exam]
 if(w?.draft)return 'Évaluation en cours · '+(w.draft.at+1)+'/'+d.contents[m.exam].questions.length
 if(w?.last)return 'À consolider'
 return ch.done&&!m?'Consulté':ch.chapterOpened||positioned(d,r,ch)?'En cours':'Disponible'
}
export function resume(d,r){
 if(!d?.roaming||!r)return ''
 const last=d.contents[r.roLast]?r.roLast:null
 const exams=d.roaming.modules.map(m=>m.exam)
 const pending=exams.find(x=>r.roWork?.[x]?.draft)
 const key=last||pending||'mlyoud'
 const w=r.roWork?.[key],c=d.contents[key]
 const n=d.roaming.modules.filter(m=>r.badges?.includes(m.badge)).length
 const done=n===5,part=Object.values(d.chapters).find(ch=>ch.contents.includes(key))
 const label=(w?.draft&&exams.includes(key)?'Décision '+(w.draft.at+1)+' sur '+c.questions.length+' · ':w?.last&&!w.draft?(exams.includes(key)?'Bilan · ':'Analyse · '):'')+c.title
 const ct=(last||pending?'Reprendre':'Commencer')
 return '<div class="ru-intro"><strong>'+(done?'Parcours terminé':html(part.title))+'</strong><span>'+n+' / 5 badges</span></div><a class="ru-primary" href="'+(done?'#/epoc/score/'+d.id:route(d,key))+'">'+(done?'Accéder à mon attestation':ct+' · '+html(label))+' →</a>'+(done?'<a href="'+route(d,key)+'">Revenir au dernier écran</a>':pending&&key!==pending?'<a href="'+route(d,pending)+'">Reprendre l’évaluation · '+html(d.contents[pending].title)+'</a>':'')
}
export const bridge=t=>({'PRÉPARER':'Le jeune a précisé ce qu’il attend du séjour. Comment vérifier avec lui qu’une piste répond à cet objectif ?','SUIVRE':'Les démarches sont réparties. Sur place, de quel appui le jeune aura-t-il besoin pour agir par lui-même ?','VALORISER':'Au retour, laissez le jeune raconter son expérience. Sur quel moment souhaite-t-il revenir ?','Conclusion':'Comment accompagner Samir de sa première idée jusqu’à sa candidature au retour ?'})[t]||'À suivre · '+t
export function media(v){
 if(!v||v.src.endsWith('loading'))return
 const parent=v.closest('.video-player')||v.parentElement
 if(!parent||parent.nextElementSibling?.classList.contains('ru-error'))return
 const box=document.createElement('p'),a=document.createElement('a')
 box.className='ru-error';box.setAttribute('role','status')
 box.textContent='Lecture indisponible ici. '
 a.href=v.currentSrc||v.src;a.target='_blank';a.rel='noopener';a.textContent='Ouvrir la vidéo MP4 dans un autre onglet ↗'
 box.appendChild(a);parent.after(box)
 v.addEventListener('loadedmetadata',()=>box.remove(),{once:true})
}
const tools={
 'preparer-v60-b09':[['pdf','P04 · Budget du séjour (PDF) ↗','fiches/P04-synthese-budget-calcul4u.pdf'],['ms05','Avec Sarah · Distinguer l’avance du reste à charge']],
 'suivre-v60-b12':[['suivre-v60-b06','Vert · Organiser le suivi convenu'],['suivre-v60-b15','Orange · Chercher un ajustement avec le jeune'],['suivre-v60-b13','Rouge · Définir les priorités d’intervention']],
 'valoriser-v60-b14':[['pdf','V04 · Parler de sa mobilité à un recruteur (PDF) ↗','fiches/V04-parler-de-ma-mobilite-a-un-recruteur.pdf'],['ms12','Avec Léo · Relier une activité à un métier']]
}
export function more(c,content){
 const video=c.type==='video',ref=c.id?.replace(/-au-tableau$/,'')
 const links=video&&ref!==c.id?[[ref,'Relire le repère '+c.subtitle.split(' ')[1]+' · '+c.title.replace(/^Au tableau · /,'')]]:tools[c.id]
 if(!links)return content
 return content+'<nav class="ru-jump swiper-no-swiping" aria-label="Ressources liées">'+links.map(([key,title,pdf])=>'<a '+(pdf?'href="'+pdf+'" target="_blank" rel="noopener"':'data-ru="'+key+'" href="#/epoc/play/ROAMING-2026-REFONTE/'+ref.split('-')[0]+'-v60-ch/content/'+key+'"')+'>'+html(title)+'</a>').join('')+'</nav>'
}
const get=k=>{try{return JSON.parse(sessionStorage.getItem('ru-'+k))}catch{return null}}
const put=(k,v)=>{try{sessionStorage.setItem('ru-'+k,JSON.stringify(v))}catch{}}
const host=slide=>slide?.querySelector('.rp-host')||[slide,...(slide?.querySelectorAll('.card-host,.card,.card-content,.html-content,.video-content')||[])].find(el=>el&&/(auto|scroll)/.test(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight)||slide
const controls='a,button,summary,input'
export function trail(container,from,to,back,pop){
 const stack=get('trail')||[],slide=container.querySelector('.swiper-slide-active')
 put('restore',null)
 if(pop&&stack.length&&stack[stack.length-1].from===to){put('restore',stack.pop());put('trail',stack);return}
 if(!back){put('trail',[]);return}
 if(stack.length&&stack[stack.length-1].to!==from)stack.length=0
 const entry={from,to,top:host(slide)?.scrollTop||0,opened:[...slide.querySelectorAll('details')].map(e=>e.open),focus:[...slide.querySelectorAll(controls)].indexOf(document.activeElement)}
 stack.push(entry);put('trail',stack.slice(-10))
}
export function arrive(container,d,r,id,go){
 const ch=Object.keys(d.chapters).find(k=>d.chapters[k].contents.includes(id))
 if(ch&&r){r.roLast=id;r.roByChapter={...r.roByChapter,[ch]:id}}
 if(!container)return
 container.querySelectorAll('.rp-return').forEach(v=>v.remove())
 const stack=get('trail')||[],mark=stack[stack.length-1],prev=d.contents[mark?.from]
 container.classList.toggle('ru-back',!!prev&&mark.to===id)
 if(prev&&mark.to===id){
 const btn=document.createElement('button')
 btn.type='button';btn.className='rp-return swiper-no-swiping'
 btn.textContent='← Retour '+(prev.roaming?(prev.roaming.kind==='practice'?'à mon analyse':'au bilan'):prev.type==='video'?'à la vidéo':'au repère')
 btn.onclick=e=>{e.stopPropagation();go(id,mark.from,false,true)}
 container.appendChild(btn)
 }
 if(!container.ruHandler){
 container.ruHandler=true
 container.addEventListener('click',e=>{
 const a=e.target.closest('a[data-ru]')
 if(a&&!e.ctrlKey&&!e.metaKey&&d.contents[a.dataset.ru]){e.preventDefault();e.stopPropagation();go(r.roLast,a.dataset.ru,true)}
 },true)
 }
 requestAnimationFrame(()=>{
 if(!container.isConnected||id!==r.roLast)return
 const slide=container.querySelector('.swiper-slide-active')
 if(!slide)return
 for(const el of container.querySelectorAll('.swiper-wrapper > .swiper-slide')){
 if(el.parentElement.parentElement!==container)continue
 el.inert=el!==slide
 }
 const restore=get('restore')
 if(restore?.from!==id)return
 const run=()=>{
 if(!slide.classList.contains('swiper-slide-active'))return
 slide.querySelectorAll('details').forEach((el,i)=>el.open=!!restore.opened[i])
 const el=slide.querySelectorAll(controls)[restore.focus]
 if(el)el.focus({preventScroll:true})
 host(slide).scrollTop=restore.top
 }
 run();requestAnimationFrame(run);put('restore',null)
 })
}
export function keyboard(e){if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();e.currentTarget.click()}}


if(!CSS.supports("selector(:has(*))")){
 const rules=["style[data-rv-bloc=\"028499799a\"]", "style[data-rv-cover=\"nnks8p\"]", ".assessment-specs", ".choices", "style[data-rv-bloc=\"9dcde2aa2e\"]", "style[data-rv-cover=\"reperer-v60-ch\"]", "style[data-rv-bloc=\"478fcd0677\"]", "style[data-rv-bloc=\"447de3ebcc\"]", "style[data-rv-cover=\"preparer-v60-ch\"]", "style[data-rv-bloc=\"afcb29479a\"]", "style[data-rv-bloc=\"5cee18c25f\"]", "style[data-rv-cover=\"suivre-v60-ch\"]", "style[data-rv-bloc=\"841f697a09\"]", "style[data-rv-bloc=\"3c1c937638\"]", "style[data-rv-cover=\"valoriser-v60-ch\"]", "style[data-rv-bloc=\"123ddc0824\"]", "style[data-rv-bloc=\"008c7cf228\"]", "style[data-rv-cover=\"nhk69c\"]", "style[data-rv-bloc=\"2ea2b54610\"]", "style[data-rv-cover=\"plusloin-ch\"]", "style[data-rv-lib]", ".rv63", ">.rv63", "style[data-rv-css=\"mlyoud\"]", "style[data-rv-css=\"intro-v62-preface-01\"]", "style[data-rv-css=\"intro-v90-role\"]", "style[data-rv-css=\"intro-v62-preface-02\"]", "style[data-rv-css=\"intro-v62-validation\"]", "style[data-rv-css=\"oh4aar\"]", "style[data-rv-css=\"84nknr\"]", "style[data-rv-css=\"reperer-v60-b01\"]", "style[data-rv-css=\"reperer-v60-b04\"]", "style[data-rv-css=\"reperer-v60-b07\"]", "style[data-rv-css=\"reperer-v60-b08\"]", "style[data-rv-css=\"reperer-v60-b10\"]", "style[data-rv-css=\"reperer-v73-entretien\"]", "style[data-rv-css=\"reperer-v74-nora\"]", "style[data-rv-css=\"reperer-v74-nora-c1-a\"]", "style[data-rv-css=\"reperer-v74-nora-c1-b\"]", "style[data-rv-css=\"reperer-v74-nora-c1-c\"]", "style[data-rv-css=\"reperer-v74-nora-c2-a\"]", "style[data-rv-css=\"reperer-v74-nora-c2-b\"]", "style[data-rv-css=\"reperer-v74-nora-c2-c\"]", "style[data-rv-css=\"reperer-v74-nora-bilan\"]", "style[data-rv-css=\"reperer-v60-b12\"]", "style[data-rv-css=\"reperer-v60-b22\"]", "style[data-rv-css=\"reperer-v93-outils\"]", "style[data-rv-css=\"reperer-v60-b21\"]", "style[data-rv-css=\"preparer-v60-b01\"]", "style[data-rv-css=\"preparer-v60-b05\"]", "style[data-rv-css=\"preparer-v62-dispositifs\"]", "style[data-rv-css=\"preparer-v83-erasmus\"]", "style[data-rv-css=\"preparer-v83-ces\"]", "style[data-rv-css=\"preparer-v83-autres\"]", "style[data-rv-css=\"preparer-v60-b07\"]", "style[data-rv-css=\"preparer-v60-b09\"]", "style[data-rv-css=\"preparer-v83-interculturel\"]", "style[data-rv-css=\"preparer-v60-b15\"]", "style[data-rv-css=\"preparer-v60-b18\"]", "style[data-rv-css=\"preparer-v60-b20\"]", "style[data-rv-css=\"preparer-v73-inclusion\"]", "style[data-rv-css=\"preparer-v74-malik\"]", "style[data-rv-css=\"preparer-v74-malik-c1-a\"]", "style[data-rv-css=\"preparer-v74-malik-c1-b\"]", "style[data-rv-css=\"preparer-v74-malik-c1-c\"]", "style[data-rv-css=\"preparer-v74-malik-c2-a\"]", "style[data-rv-css=\"preparer-v74-malik-c2-b\"]", "style[data-rv-css=\"preparer-v74-malik-c2-c\"]", "style[data-rv-css=\"preparer-v74-malik-bilan\"]", "style[data-rv-css=\"preparer-v60-b31\"]", "style[data-rv-css=\"preparer-v60-b29\"]", "style[data-rv-css=\"suivre-v60-b01\"]", "style[data-rv-css=\"suivre-v60-b05\"]", "style[data-rv-css=\"suivre-v60-b06\"]", "style[data-rv-css=\"suivre-v60-b11\"]", "style[data-rv-css=\"suivre-v60-b12\"]", "style[data-rv-css=\"suivre-v83-adaptation\"]", "style[data-rv-css=\"suivre-v60-b13\"]", "style[data-rv-css=\"suivre-v60-b14\"]", "style[data-rv-css=\"suivre-v60-b15\"]", "style[data-rv-css=\"suivre-v83-ml0\"]", "style[data-rv-css=\"suivre-v60-b17\"]", "style[data-rv-css=\"suivre-v74-clara\"]", "style[data-rv-css=\"suivre-v74-clara-c1-a\"]", "style[data-rv-css=\"suivre-v74-clara-c1-b\"]", "style[data-rv-css=\"suivre-v74-clara-c1-c\"]", "style[data-rv-css=\"suivre-v74-clara-c2-a\"]", "style[data-rv-css=\"suivre-v74-clara-c2-b\"]", "style[data-rv-css=\"suivre-v74-clara-c2-c\"]", "style[data-rv-css=\"suivre-v74-clara-bilan\"]", "style[data-rv-css=\"suivre-v60-b28\"]", "style[data-rv-css=\"suivre-v60-b27\"]", "style[data-rv-css=\"valoriser-v60-b01\"]", "style[data-rv-css=\"valoriser-v60-b06\"]", "style[data-rv-css=\"valoriser-v60-b07\"]", "style[data-rv-css=\"valoriser-v60-b12\"]", "style[data-rv-css=\"valoriser-v60-b13\"]", "style[data-rv-css=\"valoriser-v60-b14\"]", "style[data-rv-css=\"valoriser-v60-b15\"]", "style[data-rv-css=\"valoriser-v60-b19\"]", "style[data-rv-css=\"valoriser-v74-hugo\"]", "style[data-rv-css=\"valoriser-v74-hugo-c1-a\"]", "style[data-rv-css=\"valoriser-v74-hugo-c1-b\"]", "style[data-rv-css=\"valoriser-v74-hugo-c1-c\"]", "style[data-rv-css=\"valoriser-v74-hugo-c2-a\"]", "style[data-rv-css=\"valoriser-v74-hugo-c2-b\"]", "style[data-rv-css=\"valoriser-v74-hugo-c2-c\"]", "style[data-rv-css=\"valoriser-v74-hugo-bilan\"]", "style[data-rv-css=\"valoriser-v60-b30\"]", "style[data-rv-css=\"valoriser-v60-b29\"]", "style[data-rv-css=\"b19u84\"]", "style[data-rv-css=\"conclusion-v91-acquis\"]", "style[data-rv-css=\"conclusion-v74-avis\"]", "style[data-rv-css=\"plusloin-v93-boite\"]", "style[data-rv-css=\"conclusion-v76-atlas\"]", "style[data-rv-css=\"conclusion-v73-glossaire\"]", "style[data-rv-css=\"conclusion-v75-credits\"]", "style[data-rv-bloc=\"2ce9b01568\"]", "style[data-rv-bloc=\"ffd517438f\"]", "style[data-rv-bloc=\"5089c17a45\"]", "style[data-rv-bloc=\"fb05b7d013\"]", "style[data-rv-bloc=\"09fa18bdfa\"]", "style[data-rv-bloc=\"8370254ffc\"]", "details.v100-more", "style[data-rv-bloc=\"e22111fafc\"]", "style[data-rv-bloc=\"c3ef9bfc83\"]", "style[data-rv-bloc=\"d2be9e1f05\"]", "style[data-rv-bloc=\"805281ef2c\"]", "style[data-rv-bloc=\"ed814c3db7\"]", "style[data-rv-bloc=\"93ba254d1f\"]", "style[data-rv-bloc=\"a8d9420ea7\"]", "style[data-rv-bloc=\"943026eab8\"]", "style[data-rv-bloc=\"9a3718610e\"]", ".rv-aud[data-rv-mod=reperer]", "style[data-rv-bloc=\"03869ee7de\"]", "style[data-rv-bloc=\"adc13d9983\"]", ">.r5-k", "style[data-rv-bloc=\"1a04681946\"]", "style[data-rv-bloc=\"acbe4c160f\"]", "style[data-rv-bloc=\"858d49e6ad\"]", "style[data-rv-bloc=\"d5cf319b22\"]", ".rv-aud[data-rv-mod=preparer]", "style[data-rv-bloc=\"02fe71e736\"]", "style[data-rv-bloc=\"e5c837cb28\"]", ".rv-aud[data-rv-mod=suivre]", "style[data-rv-bloc=\"70f539a3be\"]", "style[data-rv-bloc=\"ec59f69072\"]", ".rv-aud[data-rv-mod=valoriser]", "style[data-rv-bloc=\"19c6d20f3e\"]", "style[data-rv-bloc=\"fdbf64640d\"]", "[data-rv-mod=reperer]", ".radio-checked", ".checkbox-checked", ".assessment-reader [data-rv-mod=reperer]", "style[data-rv-bloc=\"c9ede7d141\"]", "style[data-rv-bloc=\"9f4bf38d5a\"]", "[data-rv-mod=preparer]", ".assessment-reader [data-rv-mod=preparer]", "style[data-rv-bloc=\"4971e6ecaf\"]", "style[data-rv-bloc=\"0f76fd0a1c\"]", "[data-rv-mod=suivre]", ".assessment-reader [data-rv-mod=suivre]", "style[data-rv-bloc=\"e9ada489b4\"]", "style[data-rv-bloc=\"f29338ff27\"]", "[data-rv-mod=valoriser]", ".assessment-reader [data-rv-mod=valoriser]", "style[data-rv-bloc=\"7aa9f6ab86\"]", "style[data-rv-bloc=\"eadee2aee2\"]"]
 const l=document.createElement("link")
 l.rel="stylesheet";l.href="assets/css/roaming-compat.css";document.head.append(l)
 let frame=0
 const apply=()=>{
 frame=0
 const matched=new Map()
 rules.forEach((s,i)=>{
 const prop='ru-h'+i
 for(const el of document.querySelectorAll(s[0]==='>'?s.slice(1):s)){
 for(let p=el.parentElement;p;p=p.parentElement){
 if(!matched.has(p))matched.set(p,new Set())
 matched.get(p).add(prop)
 if(s[0]==='>')break
 }
 }
 })
 for(const [el,ps] of previous)for(const p of ps)if(!matched.get(el)?.has(p))el.classList.remove(p)
 for(const [el,ps] of matched)for(const p of ps)if(!el.classList.contains(p))el.classList.add(p)
 previous=matched
 }
 let previous=new Map()
 new MutationObserver(()=>{if(!frame)frame=requestAnimationFrame(apply)}).observe(document.body,{childList:true,subtree:true})
 apply()
}
