import { database } from "./firebase.js";

import {
    ref,
    onValue
}
from
"https://www.gstatic.com/firebasejs/12.16.0/firebase-database.js";



const popupContainer =

document.getElementById("liveOrderPopup")

||

document.getElementById("orderPopupContainer");





let shownOrders =

JSON.parse(

localStorage.getItem("shownLiveOrders")

)

||

[];





let orderQueue = [];

let showingNotification = false;







function playNotificationSound(){


    const audio = new Audio(
        "./sounds/notification.mp3"
    );


    audio.volume = 0.5;


    audio.play()
    .catch(()=>{});


}







function getTime(){


    return new Date()

    .toLocaleTimeString([],{

        hour:"2-digit",

        minute:"2-digit"

    });


}







function generateProducts(items){


    if(!items || items.length === 0){

        return `

        <p>
        No products found
        </p>

        `;

    }



    return items.map(item=>`


        <div class="toast-product">


            <span>

            🥐 ${item.name}

            </span>



            <b>

            x${item.quantity}

            </b>


        </div>



    `).join("");



}








function showNextOrder(){



    if(showingNotification)
        return;



    if(orderQueue.length === 0)
        return;




    const order = orderQueue.shift();


    createNotification(order);



}









function createNotification(order){


    if(!popupContainer)
        return;



    showingNotification = true;



    playNotificationSound();





    const popup =

    document.createElement("div");





    popup.className =

    "live-order-popup";







    popup.innerHTML = `


        <div class="toast-icon">

            <i class="fa-solid fa-bell"></i>

        </div>




        <div class="toast-content">


            <h3>

            Someone Has Ordered

            </h3>




            <p class="order-number">

            Order #${order.id.slice(-6)}

            </p>




            <p>

            👤 ${order.studentInfo || "N/A"}

            </p>




            <div class="toast-divider"></div>




            <h4>

            Products

            </h4>



            ${generateProducts(order.items)}






            <small>

            🕒 ${getTime()}

            </small>



        </div>



    `;







    popupContainer.appendChild(popup);






    setTimeout(()=>{


        popup.classList.add("show");


    },100);







    setTimeout(()=>{


        popup.classList.remove("show");



        setTimeout(()=>{


            popup.remove();


            showingNotification = false;


            showNextOrder();



        },500);



    },6000);




}









function addOrderNotification(order){



    if(

        shownOrders.includes(order.id)

    ){

        return;

    }






    shownOrders.push(order.id);




    localStorage.setItem(

        "shownLiveOrders",

        JSON.stringify(shownOrders)

    );







    orderQueue.push(order);



    showNextOrder();



}









onValue(


    ref(database,"orders"),


    snapshot=>{



        if(!snapshot.exists())

            return;





        snapshot.forEach(child=>{



            const order = {


                id: child.key,


                ...child.val()



            };








            if(

                order.status === "Pending"

            ){



                addOrderNotification(order);



            }






        });




    }


);