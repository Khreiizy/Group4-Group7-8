export const products = [


{
id:1,

name:"Cookies",

price:35,

image:"product1.png",

description:"Crispy and chewy cookies loaded with rich chocolate flavor, perfect for a sweet snack."

},



{
id:2,

name:"Chocolate Lava Crinkles",

price:35,

image:"product2.png",

description:"Soft chocolate crinkles with a rich, gooey lava center for a deliciously sweet treat."

},



{
id:3,

name:"Brownies",

price:35,

image:"product3.png",

description:"Rich and fudgy brownies with a moist texture and deep chocolate flavor."

}



];





export const PRODUCT_NAMES =

products.map(product=>product.name);






// ==========================
// PRODUCT LOADING HANDLER
// ==========================


export function hideProductLoading(){


const loading =

document.getElementById(
"productLoading"
);




if(loading){


loading.style.opacity="0";


setTimeout(()=>{


loading.style.display="none";


},300);



}



}