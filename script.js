(function () {
  const form = document.getElementById("giphySearchForm");
  const apiKeyInput = document.getElementById("apiKey");
  const queryInput = document.getElementById("query");
  const answer = document.getElementById("answer");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const apiKey = apiKeyInput.value.trim();
    const query = queryInput.value.trim();
    if (!apiKey || !query) return;

    const url = `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query)}&limit=10&rating=g`;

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
  });
})();
