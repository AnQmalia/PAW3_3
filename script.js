(function () {
  const form = document.getElementById("giphySearchForm");
  const apiKeyInput = document.getElementById("apiKey");
  const queryInput = document.getElementById("query");
  const ratingSelect = document.getElementById("rating");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const answer = document.getElementById("answer");

  const limit = 10;
  let offset = 0;
  let currentApiKey = "";
  let currentQuery = "";
  let currentRating = "g";
  let totalCount = 0;

  function updateButtons() {
    prevBtn.disabled = offset <= 0;
    nextBtn.disabled = offset + limit >= totalCount;
  }

  function fetchGifs() {
    if (!currentApiKey || !currentQuery) return;

    const url = `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(currentApiKey)}&q=${encodeURIComponent(currentQuery)}&limit=${limit}&offset=${offset}&rating=${encodeURIComponent(currentRating)}`;

    fetch(url)
      .then(function (response) {
        if (!response.ok) {
          answer.innerHTML = `<p>Błąd HTTP: ${response.status}</p>`;
          return null;
        }
        return response.json();
      })
      .then(function (data) {
        if (!data) return;

        const gifs = data?.data || [];
        totalCount = data?.pagination?.total_count ?? 0;
        updateButtons();

        if (gifs.length === 0) {
          answer.innerHTML = "<p>Brak wyników.</p>";
          return;
        }

        let html = "";
        gifs.forEach(function (gif) {
          const imgUrl =
            gif?.images?.fixed_height?.url || gif?.images?.original?.url;
          const title = gif?.title || "GIF";
          if (imgUrl) {
            html += `<img src="${imgUrl}" alt="${title}" />`;
          }
        });

        answer.innerHTML = html || "<p>Brak wyników.</p>";
      })
      .catch(function (error) {
        console.error(error);
        answer.innerHTML = "<p>Błąd połączenia.</p>";
      });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    currentApiKey = apiKeyInput.value.trim();
    currentQuery = queryInput.value.trim();
    currentRating = ratingSelect.value;
    offset = 0;

    fetchGifs();
  });

  prevBtn.addEventListener("click", function () {
    if (offset >= limit) {
      offset -= limit;
      fetchGifs();
    }
  });

  nextBtn.addEventListener("click", function () {
    if (offset + limit < totalCount) {
      offset += limit;
      fetchGifs();
    }
  });
})();
