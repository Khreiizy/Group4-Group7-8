// =======================================
// CRUSTELLA PREMIUM ANIMATION ENGINE
// =======================================

document.addEventListener("DOMContentLoaded", () => {

    // ==========================
    // REVEAL ELEMENTS
    // ==========================

    const revealElements = document.querySelectorAll(`
        .card,
        .product-card,
        .stat-card,
        .order-card,
        .fade,
        section,
        .hero,
        .gallery img
    `);

    const observer = new IntersectionObserver((entries)=>{

        entries.forEach(entry=>{

            if(entry.isIntersecting){

                entry.target.classList.add("show");

                observer.unobserve(entry.target);

            }

        });

    },{

        threshold:.15

    });

    revealElements.forEach(el=>{

        el.classList.add("reveal");

        observer.observe(el);

    });





    // ==========================
    // BUTTON RIPPLE
    // ==========================

    document.querySelectorAll(".btn,button").forEach(button=>{

        button.addEventListener("click",function(e){

            const ripple=document.createElement("span");

            ripple.className="ripple";

            const rect=this.getBoundingClientRect();

            ripple.style.left=(e.clientX-rect.left)+"px";

            ripple.style.top=(e.clientY-rect.top)+"px";

            this.appendChild(ripple);

            setTimeout(()=>{

                ripple.remove();

            },600);

        });

    });





    // ==========================
    // PRODUCT IMAGE HOVER
    // ==========================

    document.querySelectorAll("img").forEach(img=>{

        img.draggable=false;

    });





    // ==========================
    // CARD STAGGER
    // ==========================

    document.querySelectorAll(".card,.product-card,.stat-card").forEach((card,index)=>{

        card.style.transitionDelay=(index*60)+"ms";

    });





    // ==========================
    // CART BOUNCE
    // ==========================

    const cart=document.getElementById("cartCount");

    if(cart){

        const oldValue=cart.textContent;

        const watcher=new MutationObserver(()=>{

            if(oldValue!==cart.textContent){

                cart.classList.remove("cart-bounce");

                void cart.offsetWidth;

                cart.classList.add("cart-bounce");

            }

        });

        watcher.observe(cart,{

            childList:true,

            subtree:true

        });

    }





    // ==========================
    // NAVBAR ACTIVE
    // ==========================

    document.querySelectorAll("nav a").forEach(link=>{

        if(link.classList.contains("active")){

            link.classList.add("nav-active");

        }

    });

});