

function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;                       // nav not present (e.g. login page)

  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  const count = cart.reduce((s, i) => s + i.qty, 0);

  badge.textContent = count ? count : "";   // leave empty for 0
  badge.dataset.count = count;              // CSS hiding hook
}

/* run immediately so the badge is correct on page load */
updateCartBadge();

const imgs = document.querySelectorAll('.header-slider ul img');
const pre_btn = document.querySelector('.control_prev');
const next_btn = document.querySelector('.control_next');

let n = 0;
function changeSlider(){
    for (let i = 0; i < imgs.length; i++) {
        imgs[i].style.display='none';
        
    }
     imgs[n].style.display='block';   
}
changeSlider();
pre_btn.addEventListener('click', (e) =>{
    if(n>0){
        n--
    }else{
        n= imgs.length-1;
    }
    changeSlider();
})
next_btn.addEventListener('click', (e) =>{
    if(n<imgs.length-1){
        n++;
    }else{
        n= 0;
    }
    changeSlider();
})
const scrollContainer= document.querySelectorAll('.products'); 
for (const item of scrollContainer) {
    item.addEventListener('wheel', (evt)=>{
        evt.preventDefault();
        item.scrollLeft +=evt.deltaY; 
    });
}
const addBtn = document.getElementById("add-to-cart-btn");
if (addBtn) {
addBtn.addEventListener("click", () => {
  /* … existing code that pushes/merges the item … */
  localStorage.setItem("cart", JSON.stringify(cart));

  updateCartBadge();        // 🔔 refresh the icon immediately
  alert("Added to cart!");
 }) };

