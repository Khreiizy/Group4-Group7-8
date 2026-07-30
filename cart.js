let cart =

JSON.parse(

localStorage.getItem("cart")

)

|| [];





function saveCart(){

localStorage.setItem(

"cart",

JSON.stringify(cart)

);

}





function ensureToast(){


let host =

document.getElementById(

"toastHost"

);





if(!host){


host = document.createElement("div");


host.id = "toastHost";



host.style.position = "fixed";

host.style.top = "20px";

host.style.right = "20px";

host.style.zIndex = "99999";



document.body.appendChild(host);


}



return host;


}







window.showToast =

function(msg,type="success"){



const host =

ensureToast();





const toast =

document.createElement("div");





toast.style.background =

type==="error"

?

"#dc2626"

:

type==="info"

?

"#2563eb"

:

"#16a34a";





toast.style.color="#fff";

toast.style.padding="12px 18px";

toast.style.marginBottom="10px";

toast.style.borderRadius="10px";

toast.style.fontFamily="Poppins,sans-serif";

toast.style.fontSize="14px";

toast.style.fontWeight="500";

toast.style.boxShadow="0 8px 20px rgba(0,0,0,.2)";

toast.style.opacity="0";

toast.style.transform="translateX(30px)";

toast.style.transition=".3s";





toast.textContent = msg;




host.appendChild(toast);







setTimeout(()=>{


toast.style.opacity="1";

toast.style.transform="translateX(0)";


},50);







setTimeout(()=>{


toast.style.opacity="0";

toast.style.transform="translateX(30px)";



setTimeout(()=>{


toast.remove();


},300);



},5000);





};









function updateCartCount(){



const count =

document.getElementById(

"cartCount"

);





if(!count)

return;







cart =

JSON.parse(

localStorage.getItem("cart")

)

|| [];







let total = 0;



cart.forEach(item=>{


total += Number(item.quantity);


});






count.textContent = total;



}









window.getCart =

function(){



return JSON.parse(

localStorage.getItem("cart")

)

|| [];



};









window.addCart =

function(name,price){



cart = getCart();





let item =

cart.find(

p=>p.name===name

);







if(item){



item.quantity++;



}

else{



cart.push({



name:name,


price:Number(price),


quantity:1



});



}







saveCart();



updateCartCount();



displayCart();







showToast(

name+" added to cart!",

"success"

);



};









window.removeCartItem =

function(name){



cart = getCart();






cart =

cart.filter(

item=>item.name!==name

);







saveCart();



updateCartCount();



displayCart();







showToast(

name+" removed.",

"info"

);



};









window.clearCart =

function(){



cart=[];



saveCart();



updateCartCount();



displayCart();







showToast(

"Cart cleared.",

"info"

);



};









window.updateQuantity =

function(name,qty){



cart = getCart();






let item =

cart.find(

p=>p.name===name

);






if(!item)

return;







qty = Number(qty);







if(qty<=0){



removeCartItem(name);



return;



}







item.quantity = qty;







saveCart();



updateCartCount();



displayCart();



};









function displayCart(){



cart = getCart();





const container =

document.getElementById(

"cartContainer"

);






if(!container)

return;







container.innerHTML="";






let total=0;







if(cart.length===0){



container.innerHTML=`


<div class="card">

<div class="product-info">

<h3>Your cart is empty</h3>

<p>Add products from the menu.</p>


</div>

</div>


`;






const totalEl =

document.getElementById(

"cartTotal"

);




if(totalEl){


totalEl.textContent="₱0.00";


}





localStorage.setItem(

"cartTotal",

0

);





return;



}









cart.forEach(item=>{



let sub =

Number(item.price) *

Number(item.quantity);




total += sub;







container.innerHTML += `



<div class="cart-item">



<div>

<h3>${item.name}</h3>

<p>

₱${Number(item.price).toFixed(2)}

x

${item.quantity}

</p>

</div>





<div>


<button onclick="updateQuantity('${item.name}',${item.quantity-1})">

-

</button>



<span>

${item.quantity}

</span>





<button onclick="updateQuantity('${item.name}',${item.quantity+1})">

+

</button>



</div>







<div>

<b>

₱${sub.toFixed(2)}

</b>

</div>







<button onclick="removeCartItem('${item.name}')">

<i class="fa-solid fa-trash"></i>

</button>



</div>



`;



});









const totalEl =

document.getElementById(

"cartTotal"

);






if(totalEl){


totalEl.textContent =

"₱"+total.toFixed(2);



}







localStorage.setItem(

"cartTotal",

total

);



}









// LIVE CART UPDATE FIX
// Detect cart changes from other pages/tabs

window.addEventListener(

"storage",

(event)=>{



if(event.key==="cart"){



cart =

JSON.parse(

event.newValue

)

|| [];




updateCartCount();



displayCart();



}



}

);









// Refresh cart when page becomes active

window.addEventListener(

"focus",

()=>{


cart = getCart();


updateCartCount();


displayCart();



}

);









document.addEventListener(

"DOMContentLoaded",

()=>{



updateCartCount();



displayCart();



}

);








window.displayCart =

displayCart;



window.updateCartCount =

updateCartCount;