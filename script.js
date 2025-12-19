// --- DOM ELEMENTS ---
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const favBtn = document.getElementById("fav-btn");
const movieGrid = document.getElementById("movie-grid");
const modal = document.getElementById("movie-modal");
const modalDetails = document.getElementById("modal-details");
const closeBtn = document.querySelector(".close-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageNumDisplay = document.getElementById("page-num");

// --- STATE VARIABLES ---
let currentPage = 1;
let currentSearchTerm = "";
let currentMoviesList = [];
let favorites = JSON.parse(localStorage.getItem("cinefile_favs")) || [];

// --- 1. FETCH MOVIES ---
async function fetchMovies(searchTerm, page = 1) {
  if (page === 1)
    movieGrid.innerHTML = '<div class="placeholder-text">Searching...</div>';

  const url = `/api/proxy?s=${searchTerm}&page=${page}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.Response === "True") {
      currentMoviesList = data.Search;
      displayMovies(data.Search);
      updatePagination(page, data.totalResults);
    } else {
      movieGrid.innerHTML = `<div class="placeholder-text">🚫 ${data.Error}</div>`;
      document.getElementById("pagination").style.display = "none";
    }
  } catch (error) {
    console.error("Error:", error);
    movieGrid.innerHTML = `<div class="placeholder-text">Something went wrong.</div>`;
  }
}

// --- 2. RENDER MOVIES (NEW LAYOUT) ---
function displayMovies(movies) {
  movieGrid.innerHTML = "";

  movies.forEach((movie) => {
    const poster =
      movie.Poster !== "N/A"
        ? movie.Poster
        : "https://via.placeholder.com/300x450?text=No+Poster";

    // Check Favorites Status
    const isFav = favorites.some((fav) => fav.imdbID === movie.imdbID);
    const heartClass = isFav ? "heart-icon active" : "heart-icon";

    const movieCard = `
            <div class="movie-card">
                <div onclick="openModal('${movie.imdbID}')">
                    <img src="${poster}" alt="${movie.Title}">
                </div>

                <div class="movie-info">
                    <div class="info-text" onclick="openModal('${movie.imdbID}')">
                        <h3 class="movie-title">${movie.Title}</h3>
                        <p class="movie-year">${movie.Year}</p>
                    </div>
                    <span class="${heartClass}" onclick="toggleFavorite(event, '${movie.imdbID}')">♥</span>
                </div>
            </div>
        `;
    movieGrid.innerHTML += movieCard;
  });

  document.getElementById("pagination").style.display = "flex";
}

// --- 3. FAVORITES LOGIC ---
function toggleFavorite(event, id) {
  event.stopPropagation(); // Stop click from bubbling up to modal

  const index = favorites.findIndex((movie) => movie.imdbID === id);

  if (index !== -1) {
    favorites.splice(index, 1); // Remove
  } else {
    const movieToAdd = currentMoviesList.find((movie) => movie.imdbID === id);
    if (movieToAdd) favorites.push(movieToAdd); // Add
  }

  localStorage.setItem("cinefile_favs", JSON.stringify(favorites));

  // Refresh UI based on where we are
  if (currentSearchTerm === "FAVORITES_VIEW") {
    displayFavorites();
  } else {
    displayMovies(currentMoviesList);
  }
}

function displayFavorites() {
  currentSearchTerm = "FAVORITES_VIEW";
  movieGrid.innerHTML = "";

  if (favorites.length === 0) {
    movieGrid.innerHTML =
      '<div class="placeholder-text">No favorites yet! ❤️</div>';
    document.getElementById("pagination").style.display = "none";
    return;
  }

  currentMoviesList = favorites;
  displayMovies(favorites);
  document.getElementById("pagination").style.display = "none";
}

// --- 4. PAGINATION UI ---
function updatePagination(page, totalResults) {
  const totalPages = Math.ceil(totalResults / 10);
  pageNumDisplay.innerText = `Page ${page} of ${totalPages}`;
  prevBtn.disabled = page === 1;
  nextBtn.disabled = page >= totalPages;
}

// --- 5. MODAL LOGIC ---
async function openModal(movieID) {
  modal.style.display = "block";
  const url = `/api/proxy?i=${movieID}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    modalDetails.innerHTML = `
            <div class="modal-body">
                <img src="${
                  data.Poster !== "N/A"
                    ? data.Poster
                    : "https://via.placeholder.com/200"
                }" class="modal-poster">
                <div class="modal-info">
                    <h2>${data.Title}</h2>
                    <p class="plot">${data.Plot}</p>
                    <p><strong>Year:</strong> ${data.Year}</p>
                    <p><strong>Cast:</strong> ${data.Actors}</p>
                    <p><strong>Genre:</strong> ${data.Genre}</p>
                    <p><strong>Rating:</strong> ⭐ ${data.imdbRating}</p>
                </div>
            </div>
        `;
  } catch (e) {
    modalDetails.innerHTML = "<p>Could not load details.</p>";
  }
}

// --- EVENT LISTENERS ---

// 1. Search Button
searchBtn.addEventListener("click", () => {
  const term = searchInput.value.trim();
  if (term) {
    currentSearchTerm = term;
    currentPage = 1;
    fetchMovies(term, 1);
  }
});

// 2. Enter Key Support
searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    const term = searchInput.value.trim();
    if (term) {
      currentSearchTerm = term;
      currentPage = 1;
      fetchMovies(term, 1);
    }
  }
});

// 3. Favorites Button
favBtn.addEventListener("click", displayFavorites);

// 4. Modal Closing
closeBtn.onclick = () => (modal.style.display = "none");
window.onclick = (e) => {
  if (e.target == modal) modal.style.display = "none";
};

// 5. Pagination
nextBtn.addEventListener("click", () => {
  if (currentSearchTerm && currentSearchTerm !== "FAVORITES_VIEW") {
    currentPage++;
    fetchMovies(currentSearchTerm, currentPage);
    window.scrollTo(0, 0);
  }
});

prevBtn.addEventListener("click", () => {
  if (
    currentSearchTerm &&
    currentPage > 1 &&
    currentSearchTerm !== "FAVORITES_VIEW"
  ) {
    currentPage--;
    fetchMovies(currentSearchTerm, currentPage);
    window.scrollTo(0, 0);
  }
});

document
  .querySelector(".logo")
  .addEventListener("click", () => location.reload());
