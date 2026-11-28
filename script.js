(function () {
  const form = document.getElementById("giphyForm");
  const apiKeyInput = document.getElementById("apiKey");
  const answer = document.getElementById("answer");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const apiKey = apiKeyInput.value.trim();
    if (!apiKey) return;

    const url = `https://api.giphy.com/v1/gifs/random?api_key=${encodeURIComponent(apiKey)}&rating=g`;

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

        const gif = data?.data;
        const imgUrl =
          gif?.images?.original?.url || gif?.images?.downsized?.url;
        const title = gif?.title || "Random GIF";

        if (!imgUrl) {
          answer.innerHTML = "<p>Brak GIF-a w odpowiedzi.</p>";
          return;
        }

        answer.innerHTML = `<img src="${imgUrl}" alt="${title}" />`;
      })
      .catch(function (error) {
        console.error(error);
        answer.innerHTML = "<p>Błąd połączenia.</p>";
      });
  });
})();
