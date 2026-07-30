import { database } from "./firebase.js";

import{
ref,
push,
set,
onValue,
update
}
from
"https://www.gstatic.com/firebasejs/12.16.0/firebase-database.js";

const form =
document.getElementById("reviewForm");

const reviewsContainer =
document.getElementById("reviewsContainer");

const stars =
document.querySelectorAll(".star");

const reviewName =
document.getElementById("reviewName");

const reviewSection =
document.getElementById("reviewSection");

const orderedProducts =
document.getElementById("orderedProducts");

let selectedRating=0;

let reviewOrder=
JSON.parse(
localStorage.getItem("reviewOrder")
);

// =====================
// CHECK REVIEW
// =====================

function getReviewedOrders(){

return JSON.parse(
localStorage.getItem("reviewedOrders")
)||[];

}

function alreadyReviewed(){

if(!reviewOrder)
return true;

return getReviewedOrders().includes(
reviewOrder.id
);

}

// =====================
// LOAD ORDER INFO
// =====================

if(reviewOrder){

if(reviewName)
reviewName.value=
reviewOrder.customerName||"";

if(reviewSection)
reviewSection.value=
reviewOrder.studentInfo||"";

if(orderedProducts){

let html="";

(reviewOrder.items||[]).forEach(item=>{

html+=`

<p>

${item.name} x${item.quantity}

</p>

`;

});

orderedProducts.innerHTML=html;

}

if(alreadyReviewed()){

form.innerHTML=`

<div class="card">

<h2>

⭐ Already Reviewed

</h2>

<p>

You already submitted a review for this completed order.

</p>

</div>

`;

}

}

// =====================
// STAR RATING
// =====================

stars.forEach(star=>{

star.addEventListener("click",()=>{

selectedRating=
Number(star.dataset.rate);

stars.forEach(s=>{

s.style.color=

Number(s.dataset.rate)<=selectedRating

?

"#f59e0b"

:

"#ccc";

});

});

});

// =====================
// SUBMIT REVIEW
// =====================

if(form){

form.addEventListener("submit",async(e)=>{

e.preventDefault();

if(!reviewOrder){

alert("No completed order found.");

return;

}

if(alreadyReviewed()){

alert("You already reviewed this order.");

return;

}

if(selectedRating===0){

alert("Please select a rating.");

return;

}

const feedback=

document.getElementById(
"reviewMessage"
).value.trim();

const reviewRef=

push(
ref(database,"reviews")
);

await set(reviewRef,{

orderId:reviewOrder.id,

customerName:
reviewOrder.customerName,

studentInfo:
reviewOrder.studentInfo,

products:
(reviewOrder.items||[]).map(item=>item.name),

items:
reviewOrder.items||[],

rating:selectedRating,

feedback:feedback,

createdAt:Date.now()

});

// MARK ORDER AS REVIEWED

let reviewed=
getReviewedOrders();

if(!reviewed.includes(reviewOrder.id)){

reviewed.push(reviewOrder.id);

localStorage.setItem(

"reviewedOrders",

JSON.stringify(reviewed)

);

}

// OPTIONAL FIREBASE FLAG

try{

await update(

ref(
database,
"orders/"+reviewOrder.id
),

{

reviewed:true

}

);

}catch(error){

console.log(error);

}

localStorage.removeItem(
"reviewOrder"
);

alert(
"Thank you for your review!"
);

location.reload();

});

}

// =====================
// LIVE REVIEWS
// =====================

if(reviewsContainer){

onValue(

ref(database,"reviews"),

(snapshot)=>{

reviewsContainer.innerHTML="";

if(!snapshot.exists()){

reviewsContainer.innerHTML=`

<div class="card">

<h3>

No Reviews Yet

</h3>

<p>

Be the first to review Crustella.

</p>

</div>

`;

return;

}

let reviews=[];

snapshot.forEach(child=>{

reviews.push({

id:child.key,

...child.val()

});

});

reviews.sort((a,b)=>

(b.createdAt||0)-(a.createdAt||0)

);

reviews.forEach(review=>{

let starsHtml="";

for(let i=1;i<=5;i++){

starsHtml+=

i<=review.rating

?

`<i class="fa-solid fa-star"></i>`

:

`<i class="fa-regular fa-star"></i>`;

}

let productList="";

if(review.products){

productList=review.products.join(", ");

}

reviewsContainer.innerHTML+=`

<div class="card">

<div class="product-info">

<h3>

${review.customerName}

</h3>

<p>

<b>Grade / Section:</b>

${review.studentInfo}

</p>

<p>

<b>Ordered:</b>

${productList}

</p>

<div class="review-stars">

${starsHtml}

</div>

<p>

${review.feedback}

</p>

<small>

${new Date(review.createdAt).toLocaleString()}

</small>

</div>

</div>

`;

});

}

);

}

// =====================
// END OF FILE
// =====================