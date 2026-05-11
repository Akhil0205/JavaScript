/* ============================================
   TRAVELBLOOM - JAVASCRIPT
   Destination Search & Popular Display
   ============================================ */

// DOM Elements
const searchBtn = document.getElementById("searchbtn");
const clearBtn = document.getElementById("clearbtn");
const resultContainer = document.getElementById("resultContainer");
const dropdown = document.getElementById("dropdown");
const closeBtn = document.getElementById("close-btn");
const searchInput = document.getElementById("searchinput");
const destinationsGrid = document.getElementById("destinationsGrid");
const ctaBtn = document.querySelector(".cta-btn");

// Event Listeners
searchBtn.addEventListener("click", performSearch);
clearBtn.addEventListener("click", clearSearch);
closeBtn.addEventListener("click", closeDropdown);
searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") performSearch();
});
ctaBtn.addEventListener("click", () => {
    document.getElementById("destinations").scrollIntoView({ behavior: "smooth" });
});

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

let travelData = null;

// Fetch travel data
fetch("travelrecommendation.json")
    .then((response) => {
        if (!response.ok) throw new Error("Failed to load travel data");
        return response.json();
    })
    .then((data) => {
        travelData = data;
        displayPopularDestinations();
        console.log("✓ Travel data loaded successfully");
    })
    .catch((error) => {
        console.error("Error loading travel data:", error);
        showError("Unable to load destinations. Please refresh the page.");
    });

// Perform search
function performSearch() {
    if (!travelData) {
        showError("Travel data not loaded yet. Please try again.");
        return;
    }

    const query = searchInput.value.toLowerCase().trim();

    if (!query) {
        showError("Please enter a destination or keyword to search");
        return;
    }

    // Determine search type
    const searchType = determineSearchType(query);
    const results = performTypedSearch(query, searchType);

    if (results.length > 0) {
        displaySearchResults(query, results, searchType);
    } else {
        showError(`Sorry, we couldn't find any ${searchType} destinations matching "${query}"`);
    }
}

// Determine what type of search this is
function determineSearchType(query) {
    const templeKeywords = ['temple', 'angkor', 'taj', 'taj mahal', 'religious', 'monastery', 'shrine', 'worship'];
    const beachKeywords = ['beach', 'bora', 'bora bora', 'copacabana', 'coast', 'ocean', 'sea', 'sand'];
    const countryKeywords = ['australia', 'japan', 'brazil', 'country', 'countries', 'city', 'cities', 'urban'];

    if (templeKeywords.some(keyword => query.includes(keyword))) {
        return 'temples';
    }

    if (beachKeywords.some(keyword => query.includes(keyword))) {
        return 'beaches';
    }

    if (countryKeywords.some(keyword => query.includes(keyword))) {
        return 'countries';
    }

    return 'all';
}

// Perform search based on determined type
function performTypedSearch(query, searchType) {
    const results = [];
    const templeKeywords = ['temple', 'angkor', 'taj', 'taj mahal', 'religious', 'monastery', 'shrine', 'worship'];
    const beachKeywords = ['beach', 'bora', 'bora bora', 'copacabana', 'coast', 'ocean', 'sea', 'sand'];
    const countryKeywords = ['australia', 'japan', 'brazil', 'country', 'countries', 'city', 'cities', 'urban'];
    const isTempleKeyword = templeKeywords.some(keyword => query.includes(keyword));
    const isBeachKeyword = beachKeywords.some(keyword => query.includes(keyword));
    const isCountryKeyword = countryKeywords.some(keyword => query.includes(keyword));

    switch (searchType) {
        case 'temples':
            travelData.temples.forEach((temple) => {
                if (temple.name.toLowerCase().includes(query) ||
                    temple.description.toLowerCase().includes(query)) {
                    results.push({
                        ...temple,
                        category: 'Temple',
                        categoryIcon: 'fa-university'
                    });
                }
            });

            if (results.length === 0 && isTempleKeyword) {
                travelData.temples.forEach((temple) => {
                    results.push({
                        ...temple,
                        category: 'Temple',
                        categoryIcon: 'fa-university'
                    });
                });
            }
            break;

        case 'beaches':
            travelData.beaches.forEach((beach) => {
                if (beach.name.toLowerCase().includes(query) ||
                    beach.description.toLowerCase().includes(query)) {
                    results.push({
                        ...beach,
                        category: 'Beach',
                        categoryIcon: 'fa-umbrella-beach'
                    });
                }
            });

            if (results.length === 0 && isBeachKeyword) {
                travelData.beaches.forEach((beach) => {
                    results.push({
                        ...beach,
                        category: 'Beach',
                        categoryIcon: 'fa-umbrella-beach'
                    });
                });
            }
            break;

        case 'countries':
            travelData.countries.forEach((country) => {
                if (country.name.toLowerCase().includes(query) ||
                    (isCountryKeyword && ['country', 'countries', 'city', 'cities', 'urban'].some(keyword => query.includes(keyword)))) {
                    country.cities.forEach((city) => {
                        results.push({
                            ...city,
                            category: `${country.name} - City`,
                            categoryIcon: 'fa-city'
                        });
                    });
                } else {
                    country.cities.forEach((city) => {
                        if (city.name.toLowerCase().includes(query) ||
                            city.description.toLowerCase().includes(query)) {
                            results.push({
                                ...city,
                                category: `${country.name} - City`,
                                categoryIcon: 'fa-city'
                            });
                        }
                    });
                }
            });
            break;

        default:
            travelData.countries.forEach((country) => {
                country.cities.forEach((city) => {
                    if (city.name.toLowerCase().includes(query) ||
                        city.description.toLowerCase().includes(query)) {
                        results.push({
                            ...city,
                            category: `${country.name} - City`,
                            categoryIcon: 'fa-city'
                        });
                    }
                });
            });

            travelData.temples.forEach((temple) => {
                if (temple.name.toLowerCase().includes(query) ||
                    temple.description.toLowerCase().includes(query)) {
                    results.push({
                        ...temple,
                        category: 'Temple',
                        categoryIcon: 'fa-university'
                    });
                }
            });

            travelData.beaches.forEach((beach) => {
                if (beach.name.toLowerCase().includes(query) ||
                    beach.description.toLowerCase().includes(query)) {
                    results.push({
                        ...beach,
                        category: 'Beach',
                        categoryIcon: 'fa-umbrella-beach'
                    });
                }
            });
            break;
    }

    return results;
}

// Display search results with category information
function displaySearchResults(query, results, searchType) {
    let resultHTML = `<div class="search-result">
        <h3 style="color: #0d7b87; margin-bottom: 15px;">
            ${searchType === 'all' ? 'Search Results' : searchType.charAt(0).toUpperCase() + searchType.slice(1)} Results for "${query}"
        </h3>`;

    results.forEach((result) => {
        resultHTML += createResultCard(result.name, result.imageUrl, result.description, result.category, result.categoryIcon);
    });

    resultHTML += "</div>";

    resultContainer.innerHTML = resultHTML;
    dropdown.style.display = "block";
}

// Create result card HTML with category information
function createResultCard(name, imageUrl, description, category = '', categoryIcon = '') {
    const categoryHTML = category ? `
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <i class="fa ${categoryIcon}" style="color: #0d7b87; font-size: 1rem;"></i>
            <span style="color: #666; font-size: 0.85rem; font-weight: 600;">${category}</span>
        </div>
    ` : '';

    return `
        <div class="search-result-item" style="
            background-color: #f8f9fa;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 15px;
            border-left: 4px solid #0d7b87;
            transition: 0.3s ease;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        ">
            ${categoryHTML}
            <h4 style="color: #0d7b87; margin: 0 0 10px 0; font-size: 1.1rem; font-weight: 700;">${name}</h4>
            <img src="${imageUrl}" alt="${name}" style="width: 100%; height: 150px; object-fit: cover; border-radius: 6px; margin-bottom: 10px;" onerror="this.src='https://via.placeholder.com/300x200?text=${encodeURIComponent(name)}'">
            <p style="color: #666; margin: 0; font-size: 0.9rem; line-height: 1.5;">${description}</p>
        </div>
    `;
}

// Show error message
function showError(message) {
    resultContainer.innerHTML = `
        <div style="padding: 20px; text-align: center;">
            <i class="fa fa-exclamation-triangle" style="font-size: 2rem; color: #e74c3c; margin-bottom: 10px;"></i>
            <p style="color: #e74c3c; margin: 10px 0 0 0; font-weight: 600;">${message}</p>
        </div>
    `;
    dropdown.style.display = "block";
}

// Clear search
function clearSearch() {
    searchInput.value = "";
    dropdown.style.display = "none";
    resultContainer.innerHTML = "";
    searchInput.focus();
}

// Close dropdown
function closeDropdown() {
    dropdown.style.display = "none";
    searchInput.value = "";
}

// ============================================
// POPULAR DESTINATIONS DISPLAY
// ============================================

function displayPopularDestinations() {
    if (!travelData) return;

    let destinationHTML = "";
    
    // Display some countries
    travelData.countries.forEach((country) => {
        country.cities.slice(0, 2).forEach((city) => {
            destinationHTML += createDestinationCard(city.name, city.imageUrl, city.description);
        });
    });

    // Display temples
    travelData.temples.slice(0, 2).forEach((temple) => {
        destinationHTML += createDestinationCard(temple.name, temple.imageUrl, temple.description);
    });

    // Display beaches
    travelData.beaches.slice(0, 2).forEach((beach) => {
        destinationHTML += createDestinationCard(beach.name, beach.imageUrl, beach.description);
    });

    destinationsGrid.innerHTML = destinationHTML;
}

// Create destination card
function createDestinationCard(name, imageUrl, description) {
    return `
        <div class="destination-card">
            <img src="${imageUrl}" alt="${name}" onerror="this.src='https://via.placeholder.com/300x200?text=${encodeURIComponent(name)}'">
            <div class="destination-content">
                <h3>${name}</h3>
                <p>${description}</p>
            </div>
        </div>
    `;
}

// ============================================
// CONTACT FORM HANDLING
// ============================================

const contactForm = document.querySelector(".contact-form");
if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        if (!name || !email || !message) {
            alert("Please fill in all fields");
            return;
        }

        // Show success message
        const submitBtn = contactForm.querySelector(".submit-btn");
        const originalText = submitBtn.textContent;
        submitBtn.textContent = "✓ Message Sent Successfully!";
        submitBtn.style.backgroundColor = "#27ae60";

        // Reset form
        contactForm.reset();

        // Restore button after 3 seconds
        setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.style.backgroundColor = "";
        }, 3000);

        console.log("Message sent:", { name, email, message });
    });
}

// ============================================
// SMOOTH SCROLL FOR NAVIGATION
// ============================================

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
        const href = this.getAttribute("href");
        if (href !== "#" && document.querySelector(href)) {
            e.preventDefault();
            document.querySelector(href).scrollIntoView({ behavior: "smooth" });
        }
    });
});

console.log("✓ TravelBloom JavaScript loaded and ready!");
