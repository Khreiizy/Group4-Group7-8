import { database } from "./firebase.js";

import {
ref,
push,
set,
get,
update
}
from
"https://www.gstatic.com/firebasejs/12.16.0/firebase-database.js";


const form =
document.getElementById("checkoutForm");


const paymentMethod =
document.getElementById("paymentMethod");


const cashReceived =
document.getElementById("cashReceived");


const paymentTotal =
document.getElementById("paymentTotal");


const paymentCash =
document.getElementById("paymentCash");


const paymentChange =
document.getElementById("paymentChange");


let placingOrder = false;




function toast(message,type="success"){


if(window.showToast){

window.showToast(
message,
type
);


}

else{

alert(message);

}


}







function getCart(){


return JSON.parse(

localStorage.getItem("cart")

)

|| [];

}








function getTotal(){


let total = 0;



getCart().forEach(item=>{


total +=

Number(item.price)

*

Number(item.quantity);



});



return total;


}










function updatePayment(){


let total = getTotal();




if(paymentTotal){


paymentTotal.textContent =

"₱"+total.toFixed(2);


}






let cash =

Number(
cashReceived?.value
)

||0;





if(paymentCash){


paymentCash.textContent =

"₱"+cash.toFixed(2);


}






let change =

cash-total;





if(paymentChange){


paymentChange.textContent =


change >= 0


?


"₱"+change.toFixed(2)


:


"₱0.00";



}



}








if(paymentMethod){


paymentMethod.addEventListener(

"change",

()=>{


const cashBox =

document.getElementById(
"cashBox"
);





if(paymentMethod.value==="Cash"){


if(cashBox)

cashBox.style.display="block";


}

else{


if(cashBox)

cashBox.style.display="none";


}




updatePayment();



}

);


}








if(cashReceived){


cashReceived.addEventListener(

"input",

updatePayment

);


}








window.addEventListener(

"load",

updatePayment

);








// =======================
// ORDER RECOVERY
// =======================


window.addEventListener("load",()=>{


const recovery =

JSON.parse(

localStorage.getItem(
"pendingOrderRecovery"
)

);



if(!recovery)

return;





if(recovery.id){



localStorage.setItem(

"currentOrder",

JSON.stringify({

id:recovery.id,

createdAt:Date.now()

})

);





localStorage.removeItem(

"pendingOrderRecovery"

);




}



});









function normalizeName(name){


return String(name)

.trim()

.toLowerCase()

.replace(/\s+/g," ");



}










async function deductStock(cart){


try{


const snapshot = await get(

ref(database,"stocks")

);






if(!snapshot.exists()){


return false;


}






const stocks = snapshot.val();


let updates = {};







for(const item of cart){



let stockKey =

Object.keys(stocks).find(key=>{


return normalizeName(key)

===

normalizeName(item.name);



});







if(!stockKey){


console.log(

"Stock not found:",

item.name

);


return false;


}







let available =

Number(

stocks[stockKey].stock || 0

);







let needed =

Number(

item.quantity || 0

);







if(available < needed){


console.log(

"Not enough stock",

item.name

);


return false;


}







updates[

"stocks/"+stockKey+"/stock"

]

=

available-needed;



}








await update(

ref(database),

updates

);





return true;



}

catch(error){


console.error(

"Stock Error:",

error

);


return false;



}



}









// =======================
// PLACE ORDER
// =======================


if(form){


form.addEventListener(

"submit",

async(e)=>{


e.preventDefault();






if(placingOrder){

return;

}







const cart = getCart();







if(cart.length===0){


toast(

"Your cart is empty",

"error"

);


return;


}









const total = getTotal();








if(paymentMethod && paymentMethod.value !== "Cash"){


toast(

"Select Cash Payment",

"error"

);


return;


}








const cash =

Number(

cashReceived?.value

)

||0;







if(cash < total){


toast(

"Insufficient cash",

"error"

);


return;


}








placingOrder=true;








const button =

form.querySelector(

"button[type='submit']"

);






if(button){


button.disabled=true;


button.innerHTML="Processing...";


}










const stockOK =

await deductStock(cart);







if(!stockOK){



toast(

"Sorry, some products are out of stock.",

"error"

);





placingOrder=false;






if(button){


button.disabled=false;


button.innerHTML="Place Order";


}



return;



}









const change =

cash-total;









const orderRef =

push(

ref(

database,

"orders"

)

);






const orderId =

orderRef.key;










const order = {


id:orderId,





customerName:

document.getElementById(

"customerName"

).value,








studentInfo:

document.getElementById(

"studentInfo"

).value,







// BUILDING NAME ADDED

buildingName:

document.getElementById(

"buildingName"

)?.value || "",







contactNumber:

document.getElementById(

"contactNumber"

).value,








note:

document.getElementById(

"orderNote"

).value,







items:cart,







total:total,







payment:{


method:"Cash",


received:cash,


change:change


},







status:"Pending",







createdAt:Date.now()



};









// SAVE FIREBASE


await set(

orderRef,

order

);










// SAVE CURRENT ORDER


localStorage.setItem(

"currentOrder",

JSON.stringify({

id:orderId,

createdAt:Date.now()

})

);


// =======================
// SAVE ORDER HISTORY
// =======================

let history =

JSON.parse(

localStorage.getItem("orderHistory")

)

|| [];

history = history.filter(item => item.id !== orderId);

history.unshift({

id: orderId,

createdAt: Date.now()

});

localStorage.setItem(

"orderHistory",

JSON.stringify(history)

);









localStorage.setItem(

"pendingOrderRecovery",

JSON.stringify({

id:orderId,

status:"processing"

})

);







localStorage.setItem(

"hasOrderHistory",

"true"

);








localStorage.removeItem(

"cart"

);








if(window.updateCartCount){


window.updateCartCount();


}








toast(

"Order placed successfully!",

"success"

);











// THANK YOU SCREEN


const thankScreen =

document.getElementById(

"thankYouScreen"

);



const thankVoice =

document.getElementById(

"thankyouVoice"

);








if(thankScreen && thankVoice){



thankScreen.style.display="flex";



thankVoice.currentTime=0;





thankVoice.play().catch(()=>{


window.location.href =

"order-status.html?order="+orderId;


});







thankVoice.onended = ()=>{


window.location.href =

"order-status.html?order="+orderId;


};




}

else{



setTimeout(()=>{


window.location.href =

"order-status.html?order="+orderId;



},1000);



}









}

);


}