(function () {
  const form = document.getElementById("giphySearchForm") as HTMLFormElement;
  const apiKeyInput = document.getElementById("apiKey") as HTMLInputElement;
  const queryInput = document.getElementById("query") as HTMLInputElement;
  const ratingSelect = document.getElementById("rating") as HTMLSelectElement;
  const trendingBtn = document.getElementById(
    "trendingBtn",
  ) as HTMLButtonElement;
  const prevBtn = document.getElementById("prevBtn") as HTMLButtonElement;
  const nextBtn = document.getElementById("nextBtn") as HTMLButtonElement;
  const answer = document.getElementById("answer") as HTMLElement;
  const favorites = document.getElementById("favorites") as HTMLElement;

  const limit = 10;
  let offset = 0;
  let currentApiKey = "";
  let currentQuery = "";
  let currentRating = "g";
  let totalCount = 0;
  const favoriteGifs: { url: string; title: string }[] = [];

  function updateButtons() {
    prevBtn.disabled = offset <= 0;
    nextBtn.disabled = offset + limit >= totalCount;
  }

  function renderFavorites() {
    if (favoriteGifs.length === 0) {
      favorites.innerHTML = "";
      return;
    }

    let html =
      '<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px;">';
    favoriteGifs.forEach(function (gif: { url: string; title: string }) {
      html += `<div><img src="${gif.url}" alt="${gif.title}" style="width: 100%; height: auto;" /></div>`;
    });
    html += "</div>";

    favorites.innerHTML = html;
  }

  function renderGifsGrid(gifs: any[]) {
    if (!Array.isArray(gifs) || gifs.length === 0) {
      answer.innerHTML = "<p>Brak wyników.</p>";
      return;
    }

    let html =
      '<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px;">';
    gifs.forEach(function (gif: any, index: number) {
      const imgUrl =
        gif?.images?.fixed_height?.url || gif?.images?.original?.url;
      const title = gif?.title || "GIF";
      if (imgUrl) {
        html += `
          <div>
            <img src="${imgUrl}" alt="${title}" style="width: 100%; height: auto;" />
            <button type="button" class="fav-btn" data-index="${index}">Dodaj do ulubionych</button>
          </div>
        `;
      }
    });
    html += "</div>";

    answer.innerHTML = html;

    const favButtons = answer.querySelectorAll(".fav-btn");
    favButtons.forEach(function (btn: Element) {
      btn.addEventListener("click", function () {
        const idx = Number(btn.getAttribute("data-index"));
        const gif = gifs[idx];
        const imgUrl =
          gif?.images?.fixed_height?.url || gif?.images?.original?.url;
        const title = gif?.title || "GIF";

        if (imgUrl) {
          const exists = favoriteGifs.some(function (item: {
            url: string;
            title: string;
          }) {
            return item.url === imgUrl;
          });
          if (!exists) {
            favoriteGifs.push({ url: imgUrl, title: title });
          }
          renderFavorites();
        }
      });
    });
  }

  function fetchGifs() {
    if (!currentApiKey || !currentQuery) return;

    const url = `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(currentApiKey)}&q=${encodeURIComponent(currentQuery)}&limit=${limit}&offset=${offset}&rating=${encodeURIComponent(currentRating)}`;

    fetch(url)
      .then(function (response: Response) {
        if (!response.ok) {
          answer.innerHTML = `<p>Błąd HTTP: ${response.status}</p>`;
          return null;
        }
        return response.json();
      })
      .then(function (data: any) {
        if (!data) return;

        const gifs: any[] = data?.data || [];
        totalCount = data?.pagination?.total_count ?? 0;
        updateButtons();

        if (gifs.length === 0) {
          answer.innerHTML = "<p>Brak wyników.</p>";
          return;
        }

        renderGifsGrid(gifs);
      })
      .catch(function (error: any) {
        console.error(error);
        answer.innerHTML = "<p>Błąd połączenia.</p>";
      });
  }

  trendingBtn.addEventListener("click", function () {
    const apiKey = apiKeyInput.value.trim();
    const rating = ratingSelect.value;

    if (!apiKey) return;

    const url = `https://api.giphy.com/v1/gifs/trending?api_key=${encodeURIComponent(apiKey)}&limit=${limit}&rating=${encodeURIComponent(rating)}`;

    fetch(url)
      .then(function (response: Response) {
        if (!response.ok) {
          answer.innerHTML = `<p>Błąd HTTP: ${response.status}</p>`;
          return null;
        }
        return response.json();
      })
      .then(function (data: any) {
        if (!data) return;

        const gifs: any[] = data?.data || [];
        renderGifsGrid(gifs);
      })
      .catch(function (error: any) {
        console.error(error);
        answer.innerHTML = "<p>Błąd połączenia.</p>";
      });
  });

  form.addEventListener("submit", function (event: Event) {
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
