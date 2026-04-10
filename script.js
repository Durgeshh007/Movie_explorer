const API_KEY = "ae5ed170";

// 🔥 Debounce function
function debounce(func, delay) {
  let timer;
  return function () {
    clearTimeout(timer);
    timer = setTimeout(() => {
      func();
    }, delay);
  };
}

// 🔍 Suggestions (debounced)
async function getSuggestions() {
  let query = document.getElementById("searchInput").value;

  if (query.length < 2) {
    document.getElementById("suggestions").innerHTML = "";
    return;
  }

  let res = await fetch(
    `https://www.omdbapi.com/?s=${query}&apikey=${API_KEY}`
  );
  let data = await res.json();

  let suggestions = document.getElementById("suggestions");
  suggestions.innerHTML = "";

  if (data.Search) {
    data.Search.slice(0, 5).forEach((movie) => {

      let poster = movie.Poster !== "N/A"
        ? movie.Poster
        : "https://via.placeholder.com/50x70?text=No+Image";

      let div = document.createElement("div");
      div.className = "suggest-item";

      div.innerHTML = `
        <img src="${poster}" width="40"
          onerror="this.src='https://via.placeholder.com/50x70?text=No+Image'">
        <span>${movie.Title} (${movie.Year})</span>
      `;

      div.onclick = function () {
        document.getElementById("searchInput").value = movie.Title;
        suggestions.innerHTML = "";
        searchMovie(movie.Title);
      };

      suggestions.appendChild(div);
    });
  }
}

// 🔥 Debounced version
const debouncedSuggestions = debounce(getSuggestions, 400);

// 🎬 Search Movies
async function searchMovie(queryParam) {
  let query = queryParam || document.getElementById("searchInput").value;

  if (!query) return;

  // 🔥 hide suggestions
  document.getElementById("suggestions").innerHTML = "";

  document.getElementById("status").innerText = "Loading...";

  let res = await fetch(
    `https://www.omdbapi.com/?s=${query}&apikey=${API_KEY}`
  );
  let data = await res.json();

  let moviesDiv = document.getElementById("movies");
  moviesDiv.innerHTML = "";

  if (data.Search) {
    for (let movie of data.Search) {

      let detailRes = await fetch(
        `https://www.omdbapi.com/?i=${movie.imdbID}&apikey=${API_KEY}`
      );
      let detail = await detailRes.json();

      let poster = detail.Poster !== "N/A"
        ? detail.Poster
        : "https://via.placeholder.com/300x400?text=No+Image";

      let div = document.createElement("div");
      div.className = "card";

      div.innerHTML = `
        <img src="${poster}"
          onerror="this.src='https://via.placeholder.com/300x400?text=No+Image'">
        <h3>${detail.Title}</h3>
        <p><b>${detail.Year}</b></p>
        <p>${detail.Genre}</p>
        <p style="font-size:12px;">${detail.Plot}</p>
      `;

      moviesDiv.appendChild(div);
    }

    document.getElementById("status").innerText = "";
  } else {
    document.getElementById("status").innerText = "No movies found 😢";
  }
}

// 🔥 Enter key support
document
  .getElementById("searchInput")
  .addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      document.getElementById("suggestions").innerHTML = "";
      searchMovie();
    }
  });

// 🔥 Input event (DEBOUNCE HERE)
document
  .getElementById("searchInput")
  .addEventListener("input", debouncedSuggestions);

// 🔥 Click outside → hide suggestions
document.addEventListener("click", function (e) {
  let searchBox = document.querySelector(".search-box");

  if (!searchBox.contains(e.target)) {
    document.getElementById("suggestions").innerHTML = "";
  }
});