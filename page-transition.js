const PAGE_ORDER = [
    "index.html",
    "about.html",
    "menu.html",
    "review.html",
    "checkout.html",
    "order-status.html",
    "contact.html",
    "dashboard.html",
    "login.html"
];


const currentPage =
location.pathname
.split("/")
.pop()
.toLowerCase()
||
"index.html";


const currentIndex =
PAGE_ORDER.indexOf(currentPage);



function createOverlay(){


let overlay =
document.getElementById(
"crustellaTransition"
);


if(overlay)
return overlay;



overlay =
document.createElement("div");


overlay.id =
"crustellaTransition";



overlay.innerHTML = `

<div class="transition-brown"></div>

<div class="transition-paper"></div>


<div class="transition-logo">

<img src="logo.png">

<h2>Crustella</h2>

</div>

`;



document.body.appendChild(
overlay
);


return overlay;


}



const overlay =
createOverlay();





/*
 PAGE ENTER
*/


window.addEventListener(
"pageshow",
()=>{


const direction =
sessionStorage.getItem(
"crustellaDirection"
);



if(!direction)
return;



overlay.className =
"";


overlay.classList.add(
"enter",
direction
);



requestAnimationFrame(()=>{

overlay.classList.add(
"enter-active"
);

});



sessionStorage.removeItem(
"crustellaDirection"
);



});






function isValidLink(href){


if(!href)
return false;


if(
href.startsWith("#") ||
href.startsWith("http") ||
href.startsWith("mailto") ||
href.startsWith("tel")
)

return false;


return true;


}






document
.querySelectorAll("a[href]")
.forEach(link=>{


const href =
link.getAttribute("href");



if(!isValidLink(href))
return;




const target =
href
.split("/")
.pop()
.toLowerCase();



const targetIndex =
PAGE_ORDER.indexOf(target);



if(targetIndex === -1)
return;





link.addEventListener(
"click",
e=>{


if(target === currentPage)
return;



e.preventDefault();





let direction;



if(targetIndex > currentIndex){


direction = "right";


}

else{


direction = "left";


}





sessionStorage.setItem(
"crustellaDirection",
direction
);





overlay.className =
"";



overlay.classList.add(
"leave",
direction
);





setTimeout(()=>{


window.location.href =
href;


},750);



});


});