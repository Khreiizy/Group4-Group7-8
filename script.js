import { products } from "./products.js";
import { database } from "./firebase.js";

import {
    ref,
    onValue
}
from
"https://www.gstatic.com/firebasejs/12.16.0/firebase-database.js";




const productContainer =

document.getElementById(
"productContainer"
);



const searchInput =

document.getElementById(
"searchInput"
);





let stocks = {};





// =======================
// STOCK NAME MATCH FIX
// =======================


function normalizeName(name){


return String(name)

.trim()

.toLowerCase()

.replace(/\s+/g," ");


}





function findStockName(name){


return Object.keys(stocks).find(stockName=>{


return normalizeName(stockName)

===

normalizeName(name);



});


}







function displayProducts(list){



if(!productContainer)

return;





productContainer.innerHTML = "";







list.forEach(product=>{



let stock = 0;





let stockName =

findStockName(product.name);






if(stockName){


stock =

Number(

stocks[stockName].stock || 0

);



}








productContainer.innerHTML += `



<div class="product-card">






<div class="product-image">


<img

src="${product.image}"

alt="${product.name}"

loading="lazy"


>


</div>







<h3>

${product.name}

</h3>








<p>

${product.description}

</p>







<h2>

₱${product.price}

</h2>







<p>

<b>

Stock:

${stock}

</b>


</p>








${

stock > 0

?

`



<button

class="btn"

onclick="addCart('${product.name}',${product.price})"

>



<i class="fa-solid fa-cart-plus"></i>



Add Order



</button>



`

:

`



<button

class="btn"

disabled

style="

background:red;

cursor:not-allowed;

"



>


OUT OF STOCK


</button>



`

}








</div>



`;





});





}








// =======================
// REALTIME STOCK LISTENER
// =======================


onValue(



ref(

database,

"stocks"

),




(snapshot)=>{



stocks = {};





if(snapshot.exists()){


stocks =

snapshot.val();



}






displayProducts(

products

);




}

);








// =======================
// SEARCH
// =======================


if(searchInput){



searchInput.addEventListener(



"input",



()=>{





let value =


searchInput.value

.toLowerCase();







let filtered =


products.filter(product=>{





return product.name

.toLowerCase()

.includes(value);





});







displayProducts(

filtered

);





}



);



}

// =======================
// ADD TO CART STOCK FIX
// =======================


window.addCart = function(

name,

price

){





let cart =

JSON.parse(

localStorage.getItem("cart")

)

|| [];






let stockName =

findStockName(name);






let productStock = 0;






if(stockName){



productStock =

Number(

stocks[stockName].stock || 0

);



}








let existing =

cart.find(item=>


normalizeName(item.name)

===

normalizeName(name)



);









if(existing){





if(existing.quantity >= productStock){



if(window.showToast){


window.showToast(

"You reached the available stock.",

"error"

);


}



return;



}







existing.quantity++;





}

else{





if(productStock <= 0){





if(window.showToast){


window.showToast(

"Product is out of stock.",

"error"

);


}



return;



}









cart.push({



name:name.trim(),



price:Number(price),



quantity:1



});





}









localStorage.setItem(


"cart",


JSON.stringify(cart)


);








if(window.updateCartCount){


window.updateCartCount();


}








if(window.displayCart){


window.displayCart();


}








if(window.showToast){


window.showToast(


name+" added to cart! Continue shopping or proceed to Checkout to place your order. ",


"success"


);



}





};