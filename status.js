import { database } from "./firebase.js";

import {
ref,
onValue,
update,
get
}
from
"https://www.gstatic.com/firebasejs/12.16.0/firebase-database.js";


// =========================
// CONFIG
// =========================

const CANCEL_TIME =
3 * 60 * 1000;



let timerIntervals = {};

let activeOrders = {};




// =========================
// ELEMENTS
// =========================

const orderContainer =

document.getElementById(
"orderContainer"
);



const orderHistoryList =

document.getElementById(
"orderHistoryList"
);





// =========================
// TOAST
// =========================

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







// =========================
// ORDER HISTORY STORAGE
// =========================

function getOrderHistory(){


return JSON.parse(

localStorage.getItem(

"orderHistory"

)

)

|| [];

}



function saveOrderHistory(history){


localStorage.setItem(

"orderHistory",

JSON.stringify(history)

);


}





function addOrderToHistory(id){


let history =

getOrderHistory();



history = history.filter(

item => item.id !== id

);



history.unshift({

id:id,

createdAt:Date.now()

});



saveOrderHistory(history);



}






// =========================
// STATUS CLASS
// =========================

function statusClass(status){


return (

status ||

"Pending"

)

.toLowerCase();


}





// =========================
// TIMER FORMAT
// =========================

function formatTimer(ms){


let total =

Math.max(

0,

Math.ceil(ms / 1000)

);



let min =

Math.floor(total / 60);



let sec =

total % 60;



return `${min}:${String(sec).padStart(2,"0")}`;


}






// =========================
// REVIEW CHECK
// =========================

function getReviewedOrders(){


return JSON.parse(

localStorage.getItem(

"reviewedOrders"

)

)

|| [];

}





function isReviewed(id){


return getReviewedOrders()

.includes(id);


}







// =========================
// CAN CANCEL CHECK
// =========================

function canCancel(order){



if(!order.createdAt)

return false;



if(

order.status==="Completed"

||

order.status==="Cancelled"

)

return false;




return (

Date.now()

-

Number(order.createdAt)

)

<

CANCEL_TIME;


}






// =========================
// RESTORE STOCK
// =========================

async function restoreStock(order){


try{



if(order.stockReturned)

return;



if(!order.items)

return;





const snap =

await get(

ref(

database,

"stocks"

)

);





if(!snap.exists())

return;





const stocks =

snap.val();



let updates = {};






order.items.forEach(item=>{



const stockName =

Object.keys(stocks)

.find(name=>


name.trim().toLowerCase()

===

String(item.name)

.trim()

.toLowerCase()

);





if(stockName){


updates[

"stocks/"+stockName+"/stock"

]

=

Number(

stocks[stockName].stock || 0

)

+

Number(

item.quantity || 0

);



}



});






if(Object.keys(updates).length){



await update(

ref(database),

updates

);



await update(

ref(

database,

"orders/"+order.id

),

{

stockReturned:true

}

);



}



}

catch(error){


console.error(

"Stock Restore Error:",

error

);



}



}


// =========================
// CANCEL ORDER
// =========================

window.cancelOrder =

async function(id){


const snap =

await get(

ref(

database,

"orders/"+id

)

);



if(!snap.exists()){


toast(

"Order not found or Has been deleted by the Admin.",

"error"

);


return;


}



const order={

id:id,

...snap.val()

};





if(!canCancel(order)){


toast(

"Cancellation time expired.",

"error"

);


return;


}





if(!confirm("Cancel this order?"))

return;





await restoreStock(order);





await update(

ref(

database,

"orders/"+id

),

{

status:"Cancelled",

updatedAt:Date.now()

}

);





toast(

"Order cancelled successfully.",

"success"

);



};







// =========================
// LIVE CANCEL TIMER
// =========================

function startCancelTimer(order){



const timer =

document.getElementById(

"cancelTimer-"+order.id

);





if(!timer)

return;






if(timerIntervals[order.id]){


clearInterval(

timerIntervals[order.id]

);


}







function updateTimer(){



const remaining =

CANCEL_TIME

-

(

Date.now()

-

Number(order.createdAt)

);






if(remaining<=0){


timer.textContent="Expired";



clearInterval(

timerIntervals[order.id]

);



return;


}






timer.textContent =

formatTimer(remaining);



}







updateTimer();





timerIntervals[order.id] =

setInterval(

updateTimer,

1000

);



}







// =========================
// RENDER ORDERS
// =========================

function renderOrders(){



if(!orderContainer)

return;





const orders =

Object.values(activeOrders);





if(orders.length===0){



orderContainer.innerHTML=`


<div class="card">


<h3>

No Active Order

</h3>


<p>

Place an order first.

</p>


</div>


`;

return;


}







orderContainer.innerHTML =

orders.map(order=>{



let items="";





(order.items || [])

.forEach(item=>{


items += `


<p>

${item.name}

x${item.quantity}

</p>


`;


});






let payment="";





if(order.payment){


payment=`


<hr>


<h3>

Payment Receipt

</h3>




<p>

<b>Payment Method:</b>

${order.payment.method || "Cash"}

</p>




<p>

<b>Cash Received:</b>

₱${Number(order.payment.received || 0).toFixed(2)}

</p>



<p>

<b>Change:</b>

₱${Number(order.payment.change || 0).toFixed(2)}

</p>



`;



}





let cancelBox="";




if(canCancel(order)){



cancelBox=`


<div class="completed-review-box">


<h3>

Cancel Order

</h3>




<p>

Time Remaining:

<span id="cancelTimer-${order.id}">

3:00

</span>

</p>





<button

class="review-btn"

onclick="cancelOrder('${order.id}')"

>

Cancel Order

</button>



</div>


`;



}






let completedBox="";





if(order.status==="Completed"){



if(isReviewed(order.id)){


completedBox=`


<div class="completed-review-box">


<h3>

Order Completed

</h3>



<p>

Thank you for your review.

</p>



</div>


`;



}

else{


completedBox=`


<div class="completed-review-box">


<h3>

Order Completed

</h3>




<p>

Your order is ready.

</p>




<button

class="review-btn"

onclick="openReview('${order.id}')"

>


<i class="fa-solid fa-star"></i>

Leave Review


</button>



</div>


`;



}



}






if(order.status==="Cancelled"){


completedBox=`


<div class="completed-review-box">


<h3>

Order Cancelled

</h3>




<p>

Your order has been cancelled.

</p>



</div>


`;



}




return `


<div class="order-card" id="order-${order.id}">


<h2>

Order #

${order.id.slice(-8).toUpperCase()}

</h2>


<p>

<b>Name:</b>

${order.customerName || "N/A"}

</p>




<p>

<b>Grade / Section:</b>

${order.studentInfo || "N/A"}

</p>




<p>

<b>Building:</b>

${order.buildingName || "N/A"}

</p>




<p>

<b>Contact:</b>

${order.contactNumber || "N/A"}

</p>




<p>

<b>Status:</b>


<span class="status ${statusClass(order.status)}">

${order.status || "Pending"}

</span>


</p>




<hr>




<h3>

Products

</h3>




${items}





<h3>

Total:

₱${Number(order.total || 0).toFixed(2)}

</h3>




${payment}




${cancelBox}




${completedBox}





</div>



`;



}).join("");





orders.forEach(order=>{


if(canCancel(order)){


startCancelTimer(order);


}



});



}








// =========================
// LIVE MULTIPLE ORDER LISTENER
// =========================

function listenToOrders(){



const history =

getOrderHistory();





if(history.length===0){


renderOrders();

return;


}






history.forEach(item=>{



onValue(

ref(

database,

"orders/"+item.id

),



(snapshot)=>{



if(snapshot.exists()){



activeOrders[item.id]={


id:snapshot.key,


...snapshot.val()


};



}

else{


delete activeOrders[item.id];


}




renderOrders();



}



);



});



}







// =========================
// CHECK NEW ORDER
// =========================

function checkNewOrder(){



const params =

new URLSearchParams(

window.location.search

);





const orderId =

params.get("order");





if(orderId){



addOrderToHistory(orderId);



}



}






// =========================
// LOAD ORDER HISTORY
// =========================

async function loadOrderHistory(){



if(!orderHistoryList)

return;





const history =

getOrderHistory();





if(history.length===0){



orderHistoryList.innerHTML=

"<p>No previous orders.</p>";



return;


}





orderHistoryList.innerHTML="";





for(const item of history){



const snap =

await get(

ref(

database,

"orders/"+item.id

)

);





if(!snap.exists())

continue;





const order={


id:item.id,


...snap.val()


};




orderHistoryList.innerHTML += `


<div class="card">


<h3>

Order #

${order.id.slice(-8).toUpperCase()}

</h3>




<p>

<b>Status:</b>

${order.status}

</p>




<p>

<b>Total:</b>

₱${Number(order.total||0).toFixed(2)}

</p>




<button

class="review-btn"

onclick="viewOrder('${order.id}')"

>

View

</button>



</div>



`;



}



}







// =========================
// VIEW ORDER WITH SCROLL FIX
// =========================

window.viewOrder =

async function(id){



const snap =

await get(

ref(

database,

"orders/"+id

)

);





if(!snap.exists()){


toast(

"Order not found.",

"error"

);


return;


}





activeOrders[id]={


id:id,


...snap.val()


};





renderOrders();






setTimeout(()=>{



const target =

document.getElementById(

"order-"+id

);





if(target){


target.scrollIntoView({

behavior:"smooth",

block:"center"

});


}



},200);



};



// =========================
// OPEN REVIEW
// =========================

window.openReview =

async function(id){



const snap =

await get(

ref(

database,

"orders/"+id

)

);





if(!snap.exists())

return;





const order={


id:id,


...snap.val()


};





localStorage.setItem(

"reviewOrder",

JSON.stringify(order)

);





window.location.href="review.html";



};






// =========================
// START SYSTEM
// =========================

checkNewOrder();

listenToOrders();

loadOrderHistory();