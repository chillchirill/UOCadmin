//чудова функція яка при кліку на More розширює вміст 
//function that expands the content when you click on More
function displayPostFull(button) {
  const limitedBlock = button.closest('.limited');
  //створює клас якщо його немає і якщо є видаляє який несе в собі стилі для роботи кнопки
  //creates a class if it does not exist and if it does, deletes it, which carries the styles for the button to work
  limitedBlock.classList.toggle('expanded');

  // змінити текст кнопки
  // change the button text
  if (limitedBlock.classList.contains('expanded')) {
    button.textContent = 'Less «';
  } else {
    button.textContent = 'More »';
  }
}
//видалення посту
//post deletion
function deletePost(button) {
    // if (confirm("Ви точно хочете видалити пост?")) {
    if (confirm("Are you sure you want to delete the post?")) {
        //запит на видалення посту 
        //в fetch запиті надсилаємо id посту button.parentElement.parentElement.id 
        button.closest('.limited')?.remove();
    }
}
function editButtonClick(button) {
    // Створюємо димку і модальне вікно
    // Create a blur and modal window
    const overlay = document.createElement("div");
    overlay.classList.add("overlay");
    const content = button.closest('.limited');
    // новий div для редагування
    // new div for editing
    const modal = document.createElement("div");
    modal.classList.add("modal");
    modal.innerHTML = `
<div>
    <h3 class="topic" contenteditable="true">${content.querySelector('.container h3').innerText}</h3>
    <div class="article-text" contenteditable="true">${content.getElementsByClassName('article-text')[0].innerText}</div>
    <div class="photo-container">     
    </div>
</div>
<div class="add-photo">
    <button id="add-button">Add a photo➕</button> 
    <input type="file" id="add-file-input" accept="image/*" hidden>
</div>
<button class="ok-btn">OK</button>
<button class="cancel-btn">Cancel</button>
    `;
    // Додаємо картинки до photo-wrapper
    // Add images to the photo-wrapper
    const photoContainerHTML = modal.getElementsByClassName('photo-container')[0];
    const imagesTegs = content.querySelectorAll('.photo-container img');
    imagesTegs.forEach(image => {
        const photoWrapper = document.createElement('div');
        photoWrapper.classList.add('photo-wrapper');
      
        // photoWrapper з динамічним src для img
        // photoWrapper with dynamic src for img
        photoWrapper.innerHTML = `
          <img src="${image.src}" />
          <button class="edit-button">✏️</button>
          <button class="delete-btn">❌</button>
          <input type="file" class="file-input" accept="image/*" />
        `;
      
        // Додаємо photoWrapper в content
        // Add photoWrapper to content
        photoContainerHTML.appendChild(photoWrapper);
    });
    


    // Додаємо модальне вікно на затемнений фон
    // Add a modal window on a darkened background
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Обробники подій для кнопок ОК та Відмінити
    // Event handlers for the OK and Cancel buttons
    const okBtn = modal.querySelector(".ok-btn");
    const cancelBtn = modal.querySelector(".cancel-btn");

    function closeModal() {
        overlay.remove();
    }
    function submitForm() {

        const title = modal.querySelector(".topic")?.innerText || "";
        const text = modal.querySelector(".article-text")?.innerText || "";

        const images = [];
        const imageElements = modal.querySelectorAll(".photo-container img");



        //видалення всіх фото і перезапис нових + оновлення інформації
        //delete all photos and overwrite with new ones + update information
        content.querySelector('.container h3').innerText = title;
        content.getElementsByClassName('article-text')[0].innerText = text;
        content.querySelector('.photo-container').innerHTML = '';




        imageElements.forEach((img, index) => {
            const src = img.getAttribute("src");
            if (src.startsWith("data:image")) {
                images.push({
                    type: "photo",
                    base64: src // data:image/...;base64,
                });

            } else {
                images.push({
                    type: "link",
                    link: src
                });
            }



            //додавання нових картинок
            //adding new images
            const imgNew = document.createElement('img');
            imgNew.src = src;
            content.querySelector('.photo-container').appendChild(imgNew);
        });

        const payload = {
            title,
            text,
            images
        };
        console.log(payload)
        // Надсилання на сервер
        /*
        fetch("/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(data => console.log("Успішно:", data))
        .catch(err => alert("Не успішне надсилання\n"+err));
        */
        overlay.remove();
    }
    //слухачі подій для конопок ок і cancel
    okBtn.addEventListener("click", submitForm);
    cancelBtn.addEventListener("click", closeModal);

    // confirm щоб видалити фото
    // confirm to delete the photo
    modal.querySelectorAll(".delete-btn").forEach(button => {
        button.addEventListener("click", function () {
            // if (confirm("Ви точно хочете видалити це фото?")) {
            //     this.parentElement.remove();
            // }
            if (confirm("Are you sure you want to delete this photo?")) {
                this.parentElement.remove();
            }
        });
    });


    //додаються слухачі щоб фото замінилось на нове
    //add listeners so that the photo is replaced with a new one
    modal.querySelectorAll('.photo-wrapper').forEach(block => {
        const editButton = block.querySelector('.edit-button');
        const fileInput = block.querySelector('.file-input');
        const photo = block.querySelector('img');

        editButton.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', event => {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = e => photo.src = e.target.result;
                reader.readAsDataURL(file);
            }
        });
    });


    const addButton = modal.querySelector("#add-button");
    const addFileInput = modal.querySelector("#add-file-input");
    const photoContainer = modal.querySelector('.photo-container');

    addButton.addEventListener("click", () => addFileInput.click());

    addFileInput.addEventListener("change", event => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = e => {
                const newPhoto = document.createElement("div");
                newPhoto.classList.add("photo-wrapper");
                newPhoto.innerHTML = `
                    <img src="${e.target.result}">
                    <button class="edit-button">✏️</button>
                    <button class="delete-btn">❌</button>
                    <input type="file" class="file-input" accept="image/*" hidden>
                `;
                photoContainer.appendChild(newPhoto);

                attachEventListeners(newPhoto); // Додаємо обробники подій // Add event handlers
            };
            reader.readAsDataURL(file);
        }
    });

};

// Функція для додавання обробників подій до новоствореного елементу
// Function to add eventlisteners to the newly created element
function attachEventListeners(photoBlock) {
    const editButton = photoBlock.querySelector('.edit-button');
    const fileInput = photoBlock.querySelector('.file-input');
    const photo = photoBlock.querySelector('img');
    const deleteButton = photoBlock.querySelector('.delete-btn');

    editButton.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', event => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = e => photo.src = e.target.result;
            reader.readAsDataURL(file);
        }
    });

    deleteButton.addEventListener('click', () => {
        // if (confirm("Ви точно хочете видалити це фото?")) {
        //     photoBlock.remove();
        // }
        if (confirm("Are you sure you want to delete this photo?")) {
            photoBlock.remove();
        }
    });
}

//більшість скопійовано з editButtonClick
//most copied from editButtonClick
function createButtonClick() {
    // Створюємо затемнений фон
    const overlay = document.createElement("div");
    overlay.classList.add("overlay");
    // Створюємо новий div для редагування
    const modal = document.createElement("div");
    modal.classList.add("modal");
    modal.innerHTML = `
<div>
    <h3 class="topic border-color-input" contenteditable="true"></h3>
    <div class="article-text border-color-input" contenteditable="true"></div>
    <div class="photo-container" >     
    </div>
</div>
<div class="add-photo">
    <button id="add-button">Add a photo➕</button> 
    <input type="file" id="add-file-input" accept="image/*" hidden>
</div>
<button class="ok-btn">OK</button>
<button class="cancel-btn">Cancel</button>
    `;

    


    // Додаємо модальне вікно на затемнений фон
    // Add a modal window on a darkened background
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Обробники подій для кнопок ОК та Відмінити
    // Event handlers for the OK and Cancel buttons
    const okBtn = modal.querySelector(".ok-btn");
    const cancelBtn = modal.querySelector(".cancel-btn");

    function closeModal() {
        overlay.remove(); // Видаляємо весь overlay і повертаємо контроль 
        // Remove overlay and return control
    }
    function submitForm() {
        const title = modal.querySelector(".topic")?.innerText || "";
        const text = modal.querySelector(".article-text")?.innerText || "";

        const images = [];
        const imageElements = modal.querySelectorAll(".photo-container img");

        imageElements.forEach((img, index) => {
        const src = img.getAttribute("src");
        if (src.startsWith("data:image")) {
            images.push({
                type: "photo",
                base64: src // data:image/...;base64,
            });

        } else {
            images.push({
                type: "link",
                link: src
            });
        }
        });
        
        // parent.insertBefore(newElement, parent.children[1]);
        const payload = {
            title,
            text,
            images
        };
        console.log(payload)
        // Надсилання на сервер
        /*
        fetch("/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(data => console.log("Успішно:", data))
        .catch(err => alert("Не успішне надсилання\n"+err));
        */
        overlay.remove();
    }
    function submitForm() {
        const holder = document.querySelector('.holder');
        const content = document.createElement('div');
        content.classList.add('limited', 'l-400');
        content.innerHTML = `
<div class="container">
    <h3></h3>
    <div class="buttons">
      <button onclick="editButtonClick(this)" class="post-edit-button">✏️</button>
      <button onclick="deletePost(this)" class="post-edit-button">❌</button>
      <button onclick="displayPostFull(this)" class="more-button">More »</button>
    </div>
</div>
<div class="article-text"></div>
<div class="photo-container"></div>
<div class="bottom"></div>`;
        holder.insertBefore(content, holder.children[1]);
        const title = modal.querySelector(".topic")?.innerText || "";
        const text = modal.querySelector(".article-text")?.innerText || "";

        const images = [];
        const imageElements = modal.querySelectorAll(".photo-container img");



        //видалення всіх фото і перезапис нових + оновлення інформації
        //delete all photos and overwrite with new ones + update information
        content.querySelector('.container h3').innerText = title;
        content.getElementsByClassName('article-text')[0].innerText = text;
        content.querySelector('.photo-container').innerHTML = '';




        imageElements.forEach((img, index) => {
            const src = img.getAttribute("src");
            if (src.startsWith("data:image")) {
                images.push({
                    type: "photo",
                    base64: src // data:image/...;base64,
                });

            } else {
                images.push({
                    type: "link",
                    link: src
                });
            }



            //додавання нових картинок
            //adding new images
            const imgNew = document.createElement('img');
            imgNew.src = src;
            content.querySelector('.photo-container').appendChild(imgNew);
        });

        const payload = {
            title,
            text,
            images
        };
        console.log(payload)
        // Надсилання на сервер
        /*
        fetch("/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(data => console.log("Успішно:", data))
        .catch(err => alert("Не успішне надсилання\n"+err));
        */
        overlay.remove();
    }
    //слухачі подій для конопок ок і cancel
    okBtn.addEventListener("click", submitForm);
    cancelBtn.addEventListener("click", closeModal);

    // confirm щоб видалити фото
    modal.querySelectorAll(".delete-btn").forEach(button => {
        button.addEventListener("click", function () {
            if (confirm("Ви точно хочете видалити це фото?")) {
                this.parentElement.remove();
            }
            if (confirm("Are you sure you want to delete this photo?")) {
                this.parentElement.remove();
            }
        });
    });


    //додаються слухачі щоб фото замінилось на нове
    //add listeners so that the photo is replaced with a new one
    modal.querySelectorAll('.photo-wrapper').forEach(block => {
        const editButton = block.querySelector('.edit-button');
        const fileInput = block.querySelector('.file-input');
        const photo = block.querySelector('img');

        editButton.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', event => {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = e => photo.src = e.target.result;
                reader.readAsDataURL(file);
            }
        });
    });


    const addButton = modal.querySelector("#add-button");
    const addFileInput = modal.querySelector("#add-file-input");
    const photoContainer = modal.querySelector('.photo-container');

    addButton.addEventListener("click", () => addFileInput.click());

    addFileInput.addEventListener("change", event => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = e => {
                const newPhoto = document.createElement("div");
                newPhoto.classList.add("photo-wrapper");
                newPhoto.innerHTML = `
                    <img src="${e.target.result}">
                    <button class="edit-button">✏️</button>
                    <button class="delete-btn">❌</button>
                    <input type="file" class="file-input" accept="image/*" hidden>
                `;
                photoContainer.appendChild(newPhoto);

                attachEventListeners(newPhoto); // Додаємо обробники подій
            };
            reader.readAsDataURL(file);
        }
    });
    
}




//Schedule
function changeTextSchedule(button) {
    const block = button.closest('.element-day');
    const article = block.querySelector('.article-text');
    const editButtonPhoto = block.querySelector('.edit-button-photo');
    article.classList.toggle('editable');
    article.contentEditable = article.classList.contains('editable');

    editButtonPhoto.style.display = article.classList.contains('editable') ? 'inline-block' : 'none';
    block.querySelector('.ok-schedule').style.display = article.classList.contains('editable') ? 'inline-block' : 'none';
    block.querySelector('.cancel-schedule').style.display = article.classList.contains('editable') ? 'inline-block' : 'none';
}

//вся логіка взята з editButtonClick
//all logic is taken from editButtonClick
/*!!!!!!!!!!!!!!!!!!!!!!!!!!!!! then після того як fetch запит спрацює 
    Все треба додати в then
*/
window.onload = () => {
    //Initialize Swiper
    var swiper = new Swiper(".mySwiper", {
        spaceBetween: 30,
        effect: "fade",
        navigation: {
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev",
        },
        autoplay: {
          delay: 7000, // час затримки між слайдами (у мілісекундах)
          // delay time between slides (in milliseconds)
          disableOnInteraction: false,
          pauseOnMouseEnter: true // не зупиняти автоплей при взаємодії
          // don't stop autoplay when interacting
        },
        pagination: {
          el: ".swiper-pagination",
          clickable: true,
        }
    });
    document.getElementById('swiper-top').querySelectorAll(".delete-btn").forEach(button => {
        button.addEventListener("click", function () {
            // if (confirm("Ви точно хочете видалити це фото?")) {
            //     swiper.removeSlide(swiper.activeIndex);
            //     swiper.update();
            // }
            if (confirm("Are you sure you want to delete this photo?")) {
                swiper.removeSlide(swiper.activeIndex);
                swiper.update();
            }
        });
    });


    //додаються слухачі щоб фото замінилось на нове
    //add listeners so that the photo is replaced with a new one
    document.getElementById('swiper-top').querySelectorAll('.swiper-slide').forEach(block => {
        const editButton = block.querySelector('.edit-button');
        const fileInput = block.querySelector('.file-input');
        const photo = block.querySelector('img');

        editButton.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', event => {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = e => photo.src = e.target.result;
                reader.readAsDataURL(file);
            }
        });
    });

    //конструктор нових елементів при нажатті на кнопку додати
    //constructor of new elements when clicking the add button
    const addButton = document.querySelector(".add-photo-swiper");
    const addFileInput = document.querySelector(".add-file-input-swipper");
    const photoContainer = document.querySelector('.swiper-wrapper');

    addButton.addEventListener("click", () => addFileInput.click());

    addFileInput.addEventListener("change", event => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = e => {
                const newPhoto = document.createElement("div");
                newPhoto.classList.add("swiper-slide");
                newPhoto.innerHTML = `
                    <img src="${e.target.result}">
                    <button class="edit-button">✏️</button>
                    <button class="delete-btn">❌</button>
                    <input type="file" class="file-input" accept="image/*" hidden>
                `;
                swiper.appendSlide(newPhoto);
                swiper.update();

                attachEventListeners(newPhoto); // Додаємо обробники подій // Add event handlers
            };
            reader.readAsDataURL(file);
        }
    });
}