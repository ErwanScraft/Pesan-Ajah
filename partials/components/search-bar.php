<div
    class="search-bar header-search"
    id="search-form"
    role="search"
>
    <span class="search-bar__icon" aria-hidden="true">
        <img
            src="/assets/images/icons/search.svg"
            alt=""
            width="20"
            height="20"
        >
    </span>

    <input
        id="search-input"
        type="text"
        placeholder="<?= $isStorePage
            ? e('Cari produk di ' . $storeName)
            : 'Cari produk atau warung...' ?>"
        aria-label="Cari produk"
        autocomplete="off"
    >

    <button
        class="search-bar__clear"
        id="clear-search"
        type="button"
        aria-label="Hapus pencarian"
        hidden
    >
        <img
            src="/assets/images/icons/close.svg"
            alt=""
            width="20"
            height="20"
        >
    </button>
</div>