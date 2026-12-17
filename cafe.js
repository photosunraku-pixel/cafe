const $ = selector => document.querySelector(selector);
const el = (parent, tag, text, cls) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  parent.append(node);
  return node;
};
const photo = (parent, index) => {
  const image = el(parent, 'img');
  image.alt = '';
  image.loading = 'lazy';
  image.src = photos[index];
  return image;
};
$('.links').prepend($('.social').cloneNode(true));
$('.links .phone').remove();
const links = {...cafe, phone:'tel:'+cafe.phone.replaceAll(' ',''), email:'mailto:'+cafe.email,
  address:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(cafe.address)};
document.querySelectorAll('[data-link]').forEach(a=>{
  const key = a.dataset.link;
  a.href = links[key];
  if (!a.hasChildNodes()) a.textContent = cafe[key];
});
$('#city').textContent = cafe.city;
for(const [day,time] of Object.entries(cafe.hours)){
  const card=el($('#days'),'div');
  el(card,'h3',day);
  el(card,'b',time);
  const line=el($('#hours'),'div',day);
  el(line,'b',time);
}
const galleries = ['drinks','donuts'].map((key,i)=>{
  const panel=el($('#Menu'),'section',null,'panel');
  const list=el(panel,'div');
  el(list,'h3','Our '+key);
  for(const [name,description,price] of cafe[key]){
    const row=el(list,'div',null,'row');
    const details=el(row,'div');
    el(details,'strong',name);
    el(details,'p',description);
    el(row,'span','₹'+price);
  }
  const gallery=el(el(panel,'div'),'div',null,'gallery');
  gallery.tabIndex=0;
  gallery.setAttribute('role','region');
  gallery.setAttribute('aria-label',key+' photos');
  for(let j=0;j<3;j++) photo(gallery,1+i*3+j);
  const controls=el(gallery.parentNode,'div',null,'dots');
  const buttons=Array.from(gallery.children,(_,j)=>{
    const button=el(controls,'button');
    button.setAttribute('aria-label','Show '+key+' photo '+(j+1));
    button.setAttribute('aria-pressed',String(j===0));
    button.onclick=()=>gallery.scrollTo({left:j*gallery.clientWidth,behavior:reduced?'instant':'smooth'});
    return button;
  });
  gallery.addEventListener('scroll',()=>{
    const current=Math.round(gallery.scrollLeft/gallery.clientWidth);
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===current)));
  },{passive:true});
  return {panel,gallery};
});
for(let i=7;i<13;i++) photo($('.circles'),i);
for(const [heading,review] of cafe.reviews){
  const card=el($('.track'),'article');
  el(card,'div','★★★★★');
  el(card,'strong',heading);
  el(card,'p',review);
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced){
  const track=$('.track');
  [...track.children].forEach(card=>{
    const copy=card.cloneNode(true);
    copy.setAttribute('aria-hidden','true');
    track.append(copy);
  });
  const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return;
    target.animate([{opacity:0,scale:'.89',translate:'0 24px'}, {opacity:1,scale:'1',translate:'0 0'}],{duration:650,easing:'ease-out'});
    observer.unobserve(target);
  }));
  document.querySelectorAll('#days>div,.row span,main h2,.panel h3').forEach(n=>observer.observe(n));
}
const clamp=n=>Math.min(1,Math.max(0,n));
const compact=matchMedia('(max-width:991px), (pointer:coarse) and (max-width:1200px)');
function update(){
  if(compact.matches) return;
  for(const {panel,gallery} of galleries){
    const box=panel.getBoundingClientRect();
    const progress=box.height<=innerHeight*.5?0:clamp((innerHeight*.25-box.top)/(box.height-innerHeight*.5));
    [...gallery.children].forEach((img,i)=>img.style.opacity=i===0?1:clamp((progress-i/3)*9+.5));
  }
  const box=$('#story').getBoundingClientRect();
  if(!reduced) $('.circles').style.transform='scale('+(.7+.65*clamp(-box.top/Math.max(1,box.height-innerHeight)))+')';
}
addEventListener('scroll',update,{passive:true});
addEventListener('resize',update);
update();
