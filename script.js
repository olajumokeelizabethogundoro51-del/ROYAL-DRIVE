console.log("Royal Drive JavaScript is connected!");

const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.getElementById("nav-menu");

menuToggle.addEventListener("click", function() {
    navMenu.classList.toggle("active");
});



// ===================================
// ROYAL DRIVE - CAR COLLECTION
// ===================================

// CAR COLLECTION
const cars = [
    { make: "Porsche", model: "Macan Electric", category: "SUV" },
    { make: "Mercedes-Benz", model: "G-Class", category: "SUV" },
    { make: "BMW", model: "XM", category: "Luxury" },
    { make: "Range Rover", model: "Velar", category: "SUV" },
    { make: "Ferrari", model: "296 GTB", category: "Sports" },
    { make: "McLaren", model: "Artura", category: "Sports" },
    { make: "Lamborghini", model: "Revuelto", category: "Sports" },
    { make: "Audi", model: "RS e-tron GT", category: "Luxury" },
    { make: "Lexus", model: "LC 500", category: "Luxury" },
    { make: "Genesis", model: "GV80 Coupe", category: "Luxury" }
];

// HTML ELEMENTS
const carContainer = document.getElementById("carContainer");
const carSearch = document.getElementById("carSearch");
const searchButton = document.getElementById("searchButton");
const filterButtons = document.querySelectorAll(".filter-btn");

let selectedCategory = "All";
let loadedCars = [];


// ===================================
// FETCH CAR IMAGES FROM WIKIMEDIA
// ===================================

async function getCarPhoto(car) {

    const searchTerm = `${car.make} ${car.model} automobile`;

    const params = new URLSearchParams({
        action: "query",
        generator: "search",
        gsrsearch: searchTerm,
        gsrnamespace: "6",
        gsrlimit: "10",
        prop: "imageinfo",
        iiprop: "url|extmetadata",
        iiurlwidth: "800",
        format: "json",
        origin: "*"
    });

    const apiURL =
        `https://commons.wikimedia.org/w/api.php?${params}`;

    try {

        const response = await fetch(apiURL);

        if (!response.ok) {
            throw new Error("Unable to connect to image API");
        }

        const data = await response.json();

        const pages = Object.values(data.query?.pages || {});

        const imagePage = pages.find(page =>
            page.imageinfo?.[0]?.thumburl
        );

        if (!imagePage) {
            console.warn(`No photograph found for ${searchTerm}`);
            return null;
        }

        const imageInfo = imagePage.imageinfo[0];

        return {
            image_url: imageInfo.thumburl,
            page_url: imageInfo.descriptionurl,
            title: imagePage.title,
            license:
                imageInfo.extmetadata?.LicenseShortName?.value || "",
            artist:
                imageInfo.extmetadata?.Artist?.value || ""
        };

    } catch (error) {

        console.error("Image API error:", error);

        return null;
    }
}


// ===================================
// CREATE CAR CARDS
// ===================================

function createCarCard(car) {

    const card = document.createElement("article");
    card.className = "car-card";

    const imageArea = document.createElement("div");

    if (car.photo) {

        const image = document.createElement("img");

        image.src = car.photo.image_url;
        image.alt = `${car.make} ${car.model}`;
        image.loading = "lazy";

        image.addEventListener("error", () => {

            imageArea.replaceChildren();

            const placeholder = document.createElement("div");
            placeholder.className = "car-image-placeholder";
            placeholder.textContent = "Image unavailable";

            imageArea.appendChild(placeholder);
        });

        imageArea.appendChild(image);

    } else {

        imageArea.className = "car-image-placeholder";
        imageArea.textContent = "Image unavailable";
    }

    const info = document.createElement("div");
    info.className = "car-info";

    const title = document.createElement("h3");
    title.textContent = `${car.make} ${car.model}`;

    const description = document.createElement("p");
    description.textContent =
        "Discover style, comfort and performance with Royal Drive.";

    const category = document.createElement("span");
    category.className = "car-category";
    category.textContent = car.category;

    info.append(title, description, category);

    // IMAGE CREDIT
    if (car.photo) {

        const credit = document.createElement("small");
        credit.className = "car-credit";

        const link = document.createElement("a");

        link.href = car.photo.page_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const artist = car.photo.artist
            .replace(/<[^>]*>/g, "")
            .trim();

        link.textContent =
            `Photo: ${artist || car.photo.title} (${car.photo.license || "Wikimedia Commons"})`;

        credit.appendChild(link);
        info.appendChild(credit);
    }

    card.append(imageArea, info);

    return card;
}


// ===================================
// DISPLAY CARS
// ===================================

function displayCars(carList) {

    carContainer.replaceChildren();

    if (carList.length === 0) {

        const message = document.createElement("p");

        message.className = "car-message";
        message.textContent =
            "No matching cars found. Try another search.";

        carContainer.appendChild(message);

        return;
    }

    carList.forEach(car => {

        const carCard = createCarCard(car);

        carContainer.appendChild(carCard);
    });
}


// ===================================
// SEARCH AND FILTER
// ===================================

function filterCars() {

    const searchValue =
        carSearch.value.trim().toLowerCase();

    const filteredCars = loadedCars.filter(car => {

        const carName =
            `${car.make} ${car.model}`.toLowerCase();

        const matchesSearch =
            carName.includes(searchValue);

        const matchesCategory =
            selectedCategory === "All" ||
            car.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayCars(filteredCars);
}


// ===================================
// LOAD CAR IMAGES
// ===================================

async function loadCars() {

    carContainer.textContent = "Loading car photographs...";

    loadedCars = [];

    for (const car of cars) {

        const photo = await getCarPhoto(car);

        loadedCars.push({
            ...car,
            photo: photo
        });
    }

    filterCars();
}


// ===================================
// SEARCH EVENTS
// ===================================

carSearch.addEventListener("input", filterCars);

searchButton.addEventListener("click", filterCars);


// ===================================
// CATEGORY FILTER EVENTS
// ===================================

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        filterCars();
    });
});


// ===================================
// START CAR COLLECTION
// ===================================

loadCars();



// ===================================
// ROYAL DRIVE CONTACT FORM
// ===================================

const contactForm = document.getElementById("contactForm");

const formMessage = document.getElementById("formMessage");

if (contactForm) {

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const carInterest = document.getElementById("carInterest").value;
        const message = document.getElementById("message").value.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (fullName.length < 2) {
            formMessage.textContent = "Please enter your full name.";
            formMessage.style.color = "red";
            return;
        }

        if (!emailPattern.test(email)) {
            formMessage.textContent = "Please enter a valid email address.";
            formMessage.style.color = "red";
            return;
        }

        if (!/^[0-9+() -]{7,20}$/.test(phone)) {
            formMessage.textContent = "Please enter a valid phone number.";
            formMessage.style.color = "red";
            return;
        }

        if (!carInterest) {
            formMessage.textContent = "Please select a vehicle of interest.";
            formMessage.style.color = "red";
            return;
        }

        if (message.length < 10) {
            formMessage.textContent = "Your message must contain at least 10 characters.";
            formMessage.style.color = "red";
            return;
        }

        formMessage.textContent =
            "Thank you, " + fullName + "! Your form has been validated successfully.";

        formMessage.style.color = "green";

        contactForm.reset();

    });

}


// AUTOMATIC FOOTER YEAR

const currentYear = document.getElementById("currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}
