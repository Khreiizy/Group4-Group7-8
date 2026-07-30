import {database} from "./firebase.js";

import {
ref,
onValue,
update,
remove,
set,
get
}
from
"https://www.gstatic.com/firebasejs/12.16.0/firebase-database.js";

import {PRODUCT_NAMES} from "./products.js";


// ======================
// LOCK TIMER
// ======================

const LOCK_DURATION_MS =
3 * 60 * 1000;



// ======================
// TOAST SYSTEM
// ======================

function toast(message,type="success"){

if(window.showToast){

window.showToast(
message,
type
);

return;

}


let host =
document.getElementById(
"toastHost"
);


if(!host){

host=document.createElement("div");

host.id="toastHost";

host.style.position="fixed";
host.style.top="20px";
host.style.right="20px";
host.style.zIndex="99999";

document.body.appendChild(host);

}


let box=document.createElement("div");

box.textContent=message;


box.style.background =

type==="error"

?

"#dc2626"

:

type==="info"

?

"#2563eb"

:

"#16a34a";


box.style.color="#fff";

box.style.padding="14px 22px";

box.style.marginBottom="10px";

box.style.borderRadius="12px";

box.style.fontFamily="Poppins,sans-serif";

box.style.fontWeight="600";


host.appendChild(box);


setTimeout(()=>{

box.remove();

},2500);


}



// ======================
// FORMAT TIMER
// ======================

function formatCountdown(ms){

let seconds =

Math.max(

0,

Math.ceil(ms/1000)

);


let minutes =

Math.floor(seconds/60);


seconds %= 60;


return `${minutes}:${String(seconds).padStart(2,"0")}`;

}



// ======================
// STATUS CLASS
// ======================

function statusSlug(status){

return (

status ||

"Pending"

)

.toLowerCase();

}



// ======================
// LOCK CHECK
// ======================

function isLocked(order){


if(!order.createdAt)

return false;



if(

order.status==="Completed"

||

order.status==="Cancelled"

){

return true;

}



return (

Date.now()

-

Number(order.createdAt)

)

<

LOCK_DURATION_MS;


}



// ======================
// ELEMENTS
// ======================


const orderContainer =

document.getElementById(

"ordersContainer"

);



const stocksContainer =

document.getElementById(

"stocksContainer"

);



let allOrders=[];

let allStocks={};

let timer=null;



// ======================
// STOCK SYSTEM
// ======================


onValue(

ref(database,"stocks"),

(snapshot)=>{


allStocks =

snapshot.exists()

?

snapshot.val()

:

{};



renderStocks();


}

);



function renderStocks(){


if(!stocksContainer)

return;



stocksContainer.innerHTML="";


PRODUCT_NAMES.forEach(name=>{


let qty =

allStocks[name]?.stock || 0;



stocksContainer.innerHTML += `


<div class="card">


<div class="product-info">


<h3>${name}</h3>



<input

class="stock-input"

type="number"

min="0"

id="stock-${name}"

value="${qty}"

>



<button

class="btn"

onclick="saveStock('${name}')"

>


<i class="fa-solid fa-box"></i>


Save Stock


</button>


</div>


</div>


`;

});


}




window.saveStock =

async function(name){


let input =

document.getElementById(

"stock-"+name

);


if(!input)

return;



let qty =

Number(input.value);



if(qty < 0)

qty=0;




await set(

ref(

database,

"stocks/"+name

),

{

stock:qty

}

);



toast(

"Stock Updated!"

);


};



// ======================
// LIVE ORDERS
// ======================


onValue(

ref(database,"orders"),

(snapshot)=>{


allOrders=[];



if(snapshot.exists()){


snapshot.forEach(child=>{


allOrders.push({

id:child.key,

...child.val()


});


});


}




allOrders.sort(

(a,b)=>

(b.createdAt || 0)

-

(a.createdAt || 0)

);




renderOrders(allOrders);


updateStats();


}


);

// ======================
// RENDER ORDERS
// ======================

function renderOrders(orders){


if(!orderContainer)

return;




if(orders.length===0){


orderContainer.innerHTML=`

<div class="card">

<div class="product-info">

<h3>
No Orders Yet
</h3>


<p>
Waiting for customer orders...
</p>


</div>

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





let payment =

order.payment || {};





let locked =

isLocked(order);





let actionBox="";




// COMPLETED

if(order.status==="Completed"){


actionBox=`

<div class="completed-review-box">


<i class="fa-solid fa-check"></i>


<h3>
Order Completed
</h3>



<p>
Status is final. Receipt can still be deleted.
</p>




<button

class="btn"

onclick="deleteOrder('${order.id}')"

>


<i class="fa-solid fa-trash"></i>


Delete Receipt


</button>


</div>


`;

}




// CANCELLED

else if(order.status==="Cancelled"){


actionBox=`

<div class="completed-review-box">


<i class="fa-solid fa-ban"></i>


<h3>
Order Cancelled
</h3>


<p>
Cancelled order. Receipt can still be deleted.
</p>




<button

class="btn"

onclick="deleteOrder('${order.id}')"

>


<i class="fa-solid fa-trash"></i>


Delete Receipt


</button>


</div>


`;

}





// LOCKED

else if(locked){


actionBox=`

<div class="completed-review-box">


<i class="fa-solid fa-lock"></i>


<h3>
Order Locked
</h3>



<p>
Admin actions disabled.
</p>



<p id="timer-${order.id}">

${formatCountdown(

LOCK_DURATION_MS -

(

Date.now()

-

Number(order.createdAt)

)

)}

</p>



</div>


`;

}




// NORMAL ACTION

else{


actionBox=`

<div class="order-actions">


<select id="status-${order.id}">


<option value="Pending"

${order.status==="Pending"?"selected":""}

>

Pending

</option>



<option value="Preparing"

${order.status==="Preparing"?"selected":""}

>

Preparing

</option>



<option value="Completed"

${order.status==="Completed"?"selected":""}

>

Completed

</option>



<option value="Cancelled"

${order.status==="Cancelled"?"selected":""}

>

Cancelled

</option>


</select>




<button

class="btn"

onclick="updateOrder('${order.id}')"

>

Update

</button>




<button

class="btn"

onclick="deleteOrder('${order.id}')"

>

Delete

</button>



</div>

`;

}





return `


<div class="order-card">


<h3>

Order #

${order.id.slice(-8).toUpperCase()}

</h3>




<p>

<b>Customer:</b>

${order.customerName || "N/A"}

</p>




<p>

<b>Grade / Section:</b>

${order.studentInfo || "N/A"}

</p>




<p>

<b>Building Name:</b>

${order.buildingName || "N/A"}

</p>




<p>

<b>Contact:</b>

${order.contactNumber || "N/A"}

</p>





<p>

<b>Status:</b>


<span class="status ${statusSlug(order.status)}">

${order.status || "Pending"}

</span>


</p>




<hr>



<h3>
Products
</h3>



${items}





<h3>
Payment Details
</h3>




<p>

<b>Method:</b>

${payment.method || "Cash"}

</p>




<p>

<b>Cash:</b>

₱${Number(payment.received || 0).toFixed(2)}

</p>




<p>

<b>Change:</b>

₱${Number(payment.change || 0).toFixed(2)}

</p>





<h3>

Total:

₱${Number(order.total || 0).toFixed(2)}

</h3>




${actionBox}



</div>



`;



}).join("");





if(

orders.some(order=>{

return isLocked(order)

&&

order.status !== "Completed"

&&

order.status !== "Cancelled";


})

){


startTimer();


}


}



// ======================
// DASHBOARD TIMER FIX
// ======================


function startTimer(){


if(timer){

clearInterval(timer);

}




timer = setInterval(()=>{


allOrders.forEach(order=>{


if(

order.status==="Completed"

||

order.status==="Cancelled"

)

return;




let element =

document.getElementById(

"timer-"+order.id

);




if(element){



let remaining =


LOCK_DURATION_MS

-

(

Date.now()

-

Number(order.createdAt)

);





if(remaining <= 0){


element.innerHTML="Unlocked";


clearInterval(timer);


renderOrders(allOrders);


}

else{


element.innerHTML=

formatCountdown(remaining);


}


}



});



},1000);



}


// ======================
// UPDATE ORDER STATUS
// ======================

window.updateOrder =

async function(id){


if(!id){

toast(
"Order ID missing",
"error"
);

return;

}



const select =

document.getElementById(

"status-"+id

);



if(!select){

toast(
"Status selector missing",
"error"
);

return;

}



try{


const snapshot =

await get(

ref(

database,

"orders/"+id

)

);



if(!snapshot.exists()){


toast(
"Order not found",
"error"
);


return;


}



const order =

snapshot.val();



if(

order.status==="Completed"

){


toast(
"Completed order cannot be changed.",
"error"
);


return;


}



if(

order.status==="Cancelled"

){


toast(
"Cancelled order cannot be changed.",
"error"
);


return;


}





await update(

ref(

database,

"orders/"+id

),

{

status:

select.value

}

);




toast(

"Order status updated!",

"success"

);



}

catch(error){


console.error(

"Update Error:",

error

);



toast(

"Failed to update order.",

"error"

);


}



};




// ======================
// DELETE ORDER / RECEIPT
// ======================


window.deleteOrder =

async function(id){



if(!id){

toast(

"Order ID missing",

"error"

);

return;

}




const confirmDelete =

confirm(

"Delete this receipt/order permanently?"

);



if(!confirmDelete)

return;




try{


await remove(

ref(

database,

"orders/"+id

)

);



toast(

"Receipt deleted successfully!",

"info"

);



}

catch(error){


console.error(

"Delete Error:",

error

);



toast(

"Delete failed.",

"error"

);



}



};




// ======================
// DASHBOARD STATS FIX
// ======================

window.updateStats = function(){


let total =

allOrders.length;



let pending =

allOrders.filter(order=>

order.status==="Pending"

).length;



let preparing =

allOrders.filter(order=>

order.status==="Preparing"

).length;



let completed =

allOrders.filter(order=>

order.status==="Completed"

).length;



let cancelled =

allOrders.filter(order=>

order.status==="Cancelled"

).length;




let revenue =

allOrders

.filter(order=>

order.status==="Completed"

)

.reduce(

(sum,order)=>

sum + Number(order.total || 0),

0

);





const totalBox =

document.getElementById(

"statTodayOrders"

);



const pendingBox =

document.getElementById(

"statPending"

);



const preparingBox =

document.getElementById(

"statPreparing"

);



const completedBox =

document.getElementById(

"statCompleted"

);



const cancelledBox =

document.getElementById(

"statCancelled"

);



const revenueBox =

document.getElementById(

"statRevenue"

);





if(totalBox)

totalBox.textContent = total;



if(pendingBox)

pendingBox.textContent = pending;



if(preparingBox)

preparingBox.textContent = preparing;



if(completedBox)

completedBox.textContent = completed;



if(cancelledBox)

cancelledBox.textContent = cancelled;



if(revenueBox)

revenueBox.textContent =

"₱"+revenue.toFixed(2);



};







// =========================
// TOP PRODUCT SALES SYSTEM
// BASED ON COMPLETED ORDERS ONLY
// =========================

onValue(

ref(database,"orders"),

(snapshot)=>{


const bestBox =

document.getElementById(

"statBestSeller"

);



if(!bestBox)

return;




if(!snapshot.exists()){


bestBox.textContent="—";

return;


}




const products = {};





snapshot.forEach(child=>{


const order = child.val();


// ONLY COMPLETED ORDERS COUNT

if(order.status !== "Completed")

return;





(order.items || [])

.forEach(item=>{


const name = item.name || "Unknown";



if(!products[name]){


products[name]={

quantity:0,

orders:0

};


}



products[name].quantity +=

Number(item.quantity || 0);



products[name].orders += 1;



});



});







let topProduct="—";

let highest=0;




Object.entries(products)

.forEach(([name,data])=>{


if(data.quantity > highest){


highest = data.quantity;



topProduct =

`${name}<br>

Sold: ${data.quantity} products

<br>

Orders: ${data.orders}`;

}



});





bestBox.innerHTML = topProduct;



}

);




// =========================
// RECENT REVIEWS SYSTEM
// =========================


onValue(

ref(database,"reviews"),

(snapshot)=>{


const container =

document.getElementById(

"recentReviews"

);


const reviewSection =

document.getElementById(

"recentReviewsSection"

);



if(!container)

return;



container.innerHTML="";



if(!snapshot.exists()){


if(reviewSection)

reviewSection.style.display="none";



const avg =

document.getElementById(

"statAvgRating"

);



const total =

document.getElementById(

"statTotalReviews"

);



if(avg)

avg.textContent="0 ★";



if(total)

total.textContent="0";



return;


}





if(reviewSection)

reviewSection.style.display="block";





let reviews=[];



snapshot.forEach(child=>{


reviews.push({

id:child.key,

...child.val()

});


});





reviews.sort((a,b)=>

(b.createdAt||0)

-

(a.createdAt||0)

);





const totalReviews =

reviews.length;



const totalRating =

reviews.reduce(

(sum,review)=>

sum + Number(review.rating||0),

0

);



const averageRating =

totalReviews

?

(totalRating/totalReviews).toFixed(1)

:

"0.0";





const avgBox =

document.getElementById(

"statAvgRating"

);



const totalBox =

document.getElementById(

"statTotalReviews"

);





if(avgBox)

avgBox.textContent=

averageRating+" ★";



if(totalBox)

totalBox.textContent=

totalReviews;





reviews.slice(0,5)

.forEach(review=>{


let stars="";



for(let i=1;i<=5;i++){


stars +=

i<=Number(review.rating)

?

`<i class="fa-solid fa-star"></i>`

:

`<i class="fa-regular fa-star"></i>`;

}



container.innerHTML += `


<div class="review-item">


<h3>

${review.customerName||"Anonymous"}

</h3>


<p>

<b>Section:</b>

${review.studentInfo||"N/A"}

</p>


<p>

<b>Products:</b>

${(review.products||[]).join(", ")}

</p>


<div class="review-stars">

${stars}

</div>


<p>

${review.feedback||""}

</p>


<small>

${new Date(review.createdAt).toLocaleString()}

</small>


</div>


`;



});



}

);