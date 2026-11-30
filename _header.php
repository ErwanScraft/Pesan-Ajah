<?php

declare(strict_types=1);

/*
|--------------------------------------------------------------------------
| PESAN AJAH — SHARED HEADER
|--------------------------------------------------------------------------
|
| Digunakan oleh:
| - index.php
| - warung.php
|
| Variabel:
| $isStorePage = true  : Halaman publik warung
| $isStorePage = false : Halaman utama marketplace
|
*/

$isStorePage = $isStorePage ?? false;

?>

<header class="site-header<?= $isStorePage ? ' store-header' : '' ?>">
    <div class="container header-inner">

        <!-- Search bar bersama untuk index dan warung -->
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
                    ? 'Cari produk di ' . e($storeName)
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

        <!-- Navigasi dan keranjang -->
        <div class="header-actions">

            <!-- Dashboard User -->
            <a
                class="buyer-dashboard-link"
                href="/user/"
                aria-label="Buka Dashboard User"
                title="Dashboard User"
            >
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                >
                    <circle cx="12" cy="8" r="4"/>
                    <path d="M5 21v-2a7 7 0 0 1 14 0v2"/>
                </svg>
            </a>

            <!-- Keranjang: ID harus dipertahankan -->
            <button
                class="cart-trigger"
                id="cart-trigger"
                type="button"
                aria-label="Buka keranjang belanja"
                title="Keranjang belanja"
            >
                <svg
                    class="cart-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L21 8H6"
                        stroke="currentColor"
                        stroke-width="1.8"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />

                    <circle
                        cx="10"
                        cy="20"
                        r="1.2"
                        fill="currentColor"
                    />

                    <circle
                        cx="18"
                        cy="20"
                        r="1.2"
                        fill="currentColor"
                    />
                </svg>

                <span
                    class="count"
                    id="cart-count"
                >0</span>
            </button>

        </div>

    </div>
</header>
