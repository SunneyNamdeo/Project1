
// ======================================
// 1. YOUTUBE API KEY
// ======================================

// Apni NEW restricted API key yahan paste karna.
const API_KEY = "AIzaSyDbg1o8mCI9FFSOZCBN1vR8onUiK76eieI";


// ======================================
// 2. HTML ELEMENTS
// ======================================

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

const statusMessage = document.getElementById("statusMessage");

const results = document.getElementById("results");
const songCount = document.getElementById("songCount");

const favoritesContainer = document.getElementById("favorites");
const favoriteCount = document.getElementById("favoriteCount");

const youtubePlayer = document.getElementById("youtubePlayer");
const nowPlayingTitle = document.getElementById("nowPlayingTitle");

const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");


// ======================================
// 3. VARIABLES
// ======================================

let songs = [];

let favorites = [];

let playbackQueue = [];

let currentSongIndex = -1;


// ======================================
// 4. LOAD SAVED FAVOURITES
// ======================================

try {

  const savedFavorites = localStorage.getItem("musicWaveFavorites");

  favorites = savedFavorites
    ? JSON.parse(savedFavorites)
    : [];

  if (!Array.isArray(favorites)) {
    favorites = [];
  }

} catch (error) {

  favorites = [];

  console.error("Favourite loading error:", error);

}


// ======================================
// 5. SEARCH FORM
// ======================================

searchForm.addEventListener("submit", function (event) {

  event.preventDefault();

  const query = searchInput.value.trim();

  if (!query) {

    statusMessage.textContent = "Pehle song ka naam likho.";

    return;

  }

  searchSongs(query);

});


// ======================================
// 6. SEARCH SONGS USING YOUTUBE API
// ======================================

async function searchSongs(query) {

  if (
    !API_KEY ||
    API_KEY === "PASTE_YOUR_NEW_API_KEY_HERE"
  ) {

    statusMessage.textContent =
      "Please apni YouTube API key add karo.";

    return;

  }

  searchButton.disabled = true;

  searchButton.textContent = "Searching...";

  statusMessage.textContent = "Songs search ho rahe hain...";

  results.innerHTML =
    '<p class="empty-message">Please wait...</p>';

  try {

    const url = new URL(
      "https://www.googleapis.com/youtube/v3/search"
    );

    url.search = new URLSearchParams({

      part: "snippet",

      q: query + " Bollywood Hindi song",

      type: "video",

      videoEmbeddable: "true",

      maxResults: "12",

      safeSearch: "strict",

      regionCode: "IN",

      relevanceLanguage: "hi",

      key: API_KEY

    }).toString();


    const response = await fetch(url);

    const data = await response.json();


    if (!response.ok) {

      throw new Error(
        data.error?.message || "YouTube API error"
      );

    }


    // Convert API results into songs.

    songs = (data.items || [])

      .filter(function (item) {

        return item.id && item.id.videoId;

      })

      .map(function (item) {

        return {

          id: item.id.videoId,

          title: item.snippet.title,

          artist: item.snippet.channelTitle,

          thumbnail:
            item.snippet.thumbnails.medium?.url ||
            item.snippet.thumbnails.default?.url

        };

      });


    // New search means new playback queue.

    playbackQueue = songs;

    currentSongIndex = -1;


    renderSongs();


    if (songs.length > 0) {

      statusMessage.textContent =
        songs.length + " songs mil gaye! Play button dabao.";

    } else {

      statusMessage.textContent =
        "Koi song nahi mila. Dusra naam try karo.";

    }

  } catch (error) {

    console.error("Search error:", error);

    songs = [];

    playbackQueue = [];

    currentSongIndex = -1;

    results.innerHTML =
      '<p class="empty-message">Songs load nahi ho paye. API key, API settings aur internet check karo.</p>';

    songCount.textContent = "0 songs";

    statusMessage.textContent =
      "Error: " + error.message;

  } finally {

    searchButton.disabled = false;

    searchButton.textContent = "🔎 Search";

  }

}


// ======================================
// 7. CREATE SONG CARD
// ======================================

function createSongCard(song, onPlay, showRemove = false) {

  const card = document.createElement("article");

  card.className = "song-card";


  // Song thumbnail.

  const image = document.createElement("img");

  image.src = song.thumbnail || "";

  image.alt = "Song thumbnail";

  image.loading = "lazy";

  image.onerror = function () {

    image.style.display = "none";

  };


  // Song information.

  const info = document.createElement("div");

  info.className = "song-info";


  const title = document.createElement("h3");

  title.textContent = song.title;


  const artist = document.createElement("p");

  artist.textContent = song.artist;


  // Song buttons.

  const actions = document.createElement("div");

  actions.className = "song-actions";


  // Play button.

  const playButton = document.createElement("button");

  playButton.type = "button";

  playButton.textContent = "▶ Play";

  playButton.addEventListener("click", onPlay);


  actions.appendChild(playButton);


  // Remove favourite button.

  if (showRemove) {

    const removeButton = document.createElement("button");

    removeButton.type = "button";

    removeButton.className = "favorite-button";

    removeButton.textContent = "💔 Remove";

    removeButton.addEventListener("click", function () {

      removeFavorite(song.id);

    });

    actions.appendChild(removeButton);

  }

  // Add favourite button.

  else {

    const favButton = document.createElement("button");

    favButton.type = "button";

    favButton.className = "favorite-button";

    updateFavoriteButton(favButton, song.id);


    favButton.addEventListener("click", function () {

      toggleFavorite(song);

    });


    actions.appendChild(favButton);

  }


  info.append(title, artist, actions);

  card.append(image, info);

  return card;

}


// ======================================
// 8. RENDER SEARCH RESULTS
// ======================================

function renderSongs() {

  results.innerHTML = "";

  songCount.textContent = songs.length + " songs";


  if (songs.length === 0) {

    results.innerHTML =
      '<p class="empty-message">Your searched songs will appear here.</p>';

    return;

  }


  songs.forEach(function (song, index) {

    const card = createSongCard(

      song,

      function () {

        playbackQueue = songs;

        playSong(index);

      }

    );


    results.appendChild(card);

  });

}


// ======================================
// 9. PLAY SONG
// ======================================

function playSong(index) {

  if (
    index < 0 ||
    index >= playbackQueue.length
  ) {

    return;

  }


  currentSongIndex = index;

  const song = playbackQueue[index];


  nowPlayingTitle.textContent = song.title;


  // YouTube embedded player.

  youtubePlayer.src =

    "https://www.youtube.com/embed/" +

    encodeURIComponent(song.id) +

    "?autoplay=1&playsinline=1&rel=0";


  statusMessage.textContent =
    "Now playing: " + song.title;


  // Scroll to the correct player section.

  const playerSection = document.getElementById("player");

  if (playerSection) {

    playerSection.scrollIntoView({

      behavior: "smooth",

      block: "start"

    });

  }

}


// ======================================
// 10. NEXT BUTTON
// ======================================

nextButton.addEventListener("click", function () {

  if (playbackQueue.length === 0) {

    statusMessage.textContent = "Pehle songs search karo.";

    return;

  }


  const nextIndex =

    currentSongIndex === -1

      ? 0

      : (currentSongIndex + 1) % playbackQueue.length;


  playSong(nextIndex);

});


// ======================================
// 11. PREVIOUS BUTTON
// ======================================

previousButton.addEventListener("click", function () {

  if (playbackQueue.length === 0) {

    statusMessage.textContent = "Pehle songs search karo.";

    return;

  }


  const previousIndex =

    currentSongIndex === -1

      ? 0

      : (currentSongIndex - 1 + playbackQueue.length) %
        playbackQueue.length;


  playSong(previousIndex);

});

// ======================================
// 12. CHECK FAVOURITE
// ======================================

function isFavorite(songId) {

  return favorites.some(function (song) {

    return song.id === songId;

  });

}


// ======================================
// 13. UPDATE FAVOURITE BUTTON
// ======================================

function updateFavoriteButton(button, songId) {

  button.textContent = isFavorite(songId)

    ? "❤️ Saved"

    : "🤍 Favourite";

}


// ======================================
// 14. ADD OR REMOVE FAVOURITE
// ======================================

function toggleFavorite(song) {

  if (isFavorite(song.id)) {

    favorites = favorites.filter(function (item) {

      return item.id !== song.id;

    });

  } else {

    favorites.push(song);

  }


  saveFavorites();

  renderFavorites();

  renderSongs();

}


// ======================================
// 15. SAVE FAVOURITES
// ======================================

function saveFavorites() {

  try {

    localStorage.setItem(

      "musicWaveFavorites",

      JSON.stringify(favorites)

    );

  } catch (error) {

    console.error("Storage error:", error);

    statusMessage.textContent =
      "Favourites save nahi ho paye.";

  }

}


// ======================================
// 16. REMOVE FAVOURITE
// ======================================

function removeFavorite(songId) {

  favorites = favorites.filter(function (song) {

    return song.id !== songId;

  });


  saveFavorites();

  renderFavorites();

  renderSongs();

}


// ======================================
// 17. RENDER FAVOURITES
// ======================================

function renderFavorites() {

  favoritesContainer.innerHTML = "";

  favoriteCount.textContent = favorites.length + " songs";


  if (favorites.length === 0) {

    favoritesContainer.innerHTML =
      '<p class="empty-message">Your favourite songs will appear here.</p>';

    return;

  }


  favorites.forEach(function (song) {

    const card = createSongCard(

      song,

      function () {

        // Check if song exists in current search.

        const index = songs.findIndex(function (item) {

          return item.id === song.id;

        });


        if (index !== -1) {

          // Play from search results.

          playbackQueue = songs;

          playSong(index);

        } else {

          // Play from favourites list.

          playbackQueue = favorites;

          const favoriteIndex = favorites.findIndex(function (item) {

            return item.id === song.id;

          });

          playSong(favoriteIndex);

        }

      },

      true

    );


    favoritesContainer.appendChild(card);

  });

}


// ======================================
// 18. INITIALIZE MUSICWAVE
// ======================================

renderFavorites();

renderSongs();

console.log("MusicWave successfully loaded!");

