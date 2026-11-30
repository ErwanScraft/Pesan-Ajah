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

        <?php if ($isStorePage): ?>
            <!-- Brand khusus halaman warung -->
            <a
                class="brand"
                href="/"
                aria-label="Pesan Ajah — Beranda"
            >
                <img
                    class="brand-logo"
                    src="/assets/images/logo.webp"
                    alt=""
                    width="44"
                    height="44"
                >
        
                <span class="brand-text">
                    <strong>Pesan Ajah</strong>
                    <small>Belanja dekat, jadi mudah.</small>
                </span>
            </a>
        <?php else: ?>
            <!-- Search bar halaman utama -->
            <div
                class="search-bar header-search"
                id="search-form"
                role="search"
            >
                <span class="search-bar__icon" aria-hidden="true">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >
                        <circle cx="11" cy="11" r="8"/>
                        <path d="m21 21-4.35-4.35"/>
                    </svg>
                </span>
        
                <input
                    id="search-input"
                    type="text"
                    placeholder="Cari produk atau warung..."
                    aria-label="Cari produk atau warung"
                    autocomplete="off"
                >
        
                <button
                    class="search-bar__clear"
                    id="clear-search"
                    type="button"
                    aria-label="Hapus pencarian"
                    hidden
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                    >
                        <path d="M18 6 6 18"/>
                        <path d="m6 6 12 12"/>
                    </svg>
                </button>
            </div>
        <?php endif; ?>

        <!-- Navigasi dan keranjang -->
        <div class="<?= $isStorePage ? 'store-header-actions' : 'header-actions' ?>">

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
                class="cart-trigger<?= $isStorePage ? ' store-cart-trigger' : '' ?>"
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
