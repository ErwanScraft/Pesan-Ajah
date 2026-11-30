export function initSearchBar({ catalog } = {}) {
  const searchInput = document.querySelector("#search-input");
  const clearSearchButton = document.querySelector("#clear-search");
  const resetSearchButton = document.querySelector("#reset-search");

  if (!searchInput) {
    return;
  }

  /*
  |--------------------------------------------------------------------------
  | TOMBOL HAPUS PENCARIAN
  |--------------------------------------------------------------------------
  */

  function updateClearButton() {
    if (!clearSearchButton) {
      return;
    }

    clearSearchButton.hidden = !searchInput.value.trim();
  }

  searchInput.addEventListener("input", updateClearButton);

  clearSearchButton?.addEventListener("click", () => {
    catalog?.setQuery("");

    updateClearButton();
    searchInput.focus();
  });

  /*
  |--------------------------------------------------------------------------
  | RESET PENCARIAN
  |--------------------------------------------------------------------------
  */

  resetSearchButton?.addEventListener("click", () => {
    catalog?.reset();

    updateClearButton();
  });

  updateClearButton();
}