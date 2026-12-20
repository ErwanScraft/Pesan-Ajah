import { formatRupiah } from "./format.js";
import { setImageSource } from "./image.js";
import { createCategory } from "./category.js";

export function createCatalog({
  products,
  grid,
  total,
  empty,
  categoryList,
  searchInput,
  cart,
  onAdd,
  onView,
}) {
  const groupedMode = document.body.dataset.storePage === "true";

  let selectedCategory = "Semua";
  let query = "";
  let renderedCategoryKey = null;

  const categoryComponent = categoryList
    ? createCategory({
        container: categoryList,
        variant: groupedMode ? "navigation" : "grid",
        onChange: setCategory,
      })
    : null;
  
  /*
  |--------------------------------------------------------------------------
  | URUTAN KATEGORI DARI CONFIG PHP
  |--------------------------------------------------------------------------
  */

  function readCategoryOrder() {
    try {
      const parsed = JSON.parse(
        categoryList?.dataset.categoryOrder || "[]",
      );

      return Array.isArray(parsed)
        ? parsed.filter(
            (category) => typeof category === "string",
          )
        : [];
    } catch {
      return [];
    }
  }

  const configuredCategories = readCategoryOrder();

  const categoryRank = new Map(
    configuredCategories.map((category, index) => [
      category,
      index,
    ]),
  );

  function compareCategories(a, b) {
    const rankA = categoryRank.get(a);
    const rankB = categoryRank.get(b);
  
    if (rankA !== undefined && rankB !== undefined) {
      return rankA - rankB;
    }
  
    if (rankA !== undefined) return -1;
    if (rankB !== undefined) return 1;
  
    return a.localeCompare(b, "id-ID");
  }

  /*
  |--------------------------------------------------------------------------
  | NORMALISASI KATEGORI
  |--------------------------------------------------------------------------
  */

  function normalizeCategory(value) {
    const category = String(value ?? "").trim();

    return category || "Lainnya";
  }
  
  function isSoldOut(product) {
    return (
      product.stock_quantity !== null &&
      product.stock_quantity !== undefined &&
      product.stock_quantity !== "" &&
      Number(product.stock_quantity) <= 0
    );
  }

  /*
  |--------------------------------------------------------------------------
  | DAFTAR KATEGORI DINAMIS
  |--------------------------------------------------------------------------
  |
  | Beranda:
  |   Kategori berbentuk kartu.
  |
  | Halaman warung:
  |   Kategori menjadi navigasi menuju kelompok produk.
  |
  */

  function renderCategories() {
    if (!categoryList || !categoryComponent) {
      return;
    }

    const categories = [
      ...new Set(
        products
          .filter(
            (product) =>
              !product.archived &&
              product.is_available,
          )
          .map((product) => normalizeCategory(product.category)),
      ),
    ].sort(compareCategories);

    // Kembalikan ke Semua jika kategori aktif sudah tidak tersedia.
    if (
      selectedCategory !== "Semua" &&
      !categories.includes(selectedCategory)
    ) {
      selectedCategory = "Semua";
    }

    const categoryKey = JSON.stringify(categories);

    // Bangun ulang tombol hanya ketika daftar kategori berubah.
    if (categoryKey !== renderedCategoryKey) {
      categoryComponent.render(categories, selectedCategory);
      renderedCategoryKey = categoryKey;
      return;
    }

    categoryComponent.setActive(selectedCategory);
  }

  /*
  |--------------------------------------------------------------------------
  | FILTER PRODUK
  |--------------------------------------------------------------------------
  */

  function filteredProducts({ includeAllCategories = false } = {}) {
    const normalizedQuery = query
      .trim()
      .toLocaleLowerCase("id-ID");
  
    return products.filter((product) => {
      if (product.archived || !product.is_available) {
        return false;
      }
  
      const category = normalizeCategory(product.category);
  
      const matchesCategory =
        includeAllCategories ||
        selectedCategory === "Semua" ||
        category === selectedCategory;
  
      const searchableText = [
        product.name,
        product.variant,
        category,
        product.store,
      ]
        .join(" ")
        .toLocaleLowerCase("id-ID");
  
      return (
        matchesCategory &&
        searchableText.includes(normalizedQuery)
      );
    });
  }

  /*
  |--------------------------------------------------------------------------
  | GAMBAR PRODUK
  |--------------------------------------------------------------------------
  */

  function createProductImage(product) {
    const container = document.createElement("div");
    container.className = "product-image";
  
    const isOutOfStock = isSoldOut(product);
    const isUnavailable = !product.is_available;
  
    if (isOutOfStock) {
      container.classList.add("is-out-of-stock");
    }
    
    if (isOutOfStock || isUnavailable) {
      container.classList.add("is-sold-out");
    }
  
    const image = document.createElement("img");
  
    image.className = "product-photo";
    image.alt = product.name || "Foto produk";
    image.loading = "lazy";
    image.decoding = "async";
  
    setImageSource(image, product.image);
  
    container.append(image);
  
    if (isOutOfStock || isUnavailable) {
      const soldOutLabel = document.createElement("span");
  
      soldOutLabel.className = "product-sold-out-label";
      soldOutLabel.textContent = isOutOfStock
        ? "HABIS"
        : "TIDAK TERSEDIA";
  
      soldOutLabel.setAttribute("aria-hidden", "true");
  
      container.append(soldOutLabel);
    }
  
    if (product.tag) {
      const tag = document.createElement("span");
  
      tag.className = "product-tag";
      tag.textContent = product.tag;
  
      container.append(tag);
    }
  
    return container;
  }

  /*
  |--------------------------------------------------------------------------
  | KARTU PRODUK
  |--------------------------------------------------------------------------
  */
  
  function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";
  
    const image = createProductImage(product);
  
    const info = document.createElement("div");
    info.className = "product-info";
  
    // Nama produk
    const heading = document.createElement("div");
    heading.className = "product-heading";
  
    const name = document.createElement("h3");

    name.className = "product-name";
    name.textContent = product.name || "Produk";
    
    name.dataset.productDetail = String(product.id);
    name.setAttribute("role", "button");
    name.setAttribute("tabindex", "0");
    name.setAttribute(
      "aria-label",
      `Lihat detail ${product.name}`,
    );
  
    heading.append(name);
  
    // Varian produk
    const variant = document.createElement("span");
    variant.className = "product-variant";
    variant.textContent = product.variant || "";
  
    // Footer harga dan tombol tambah
    const footer = document.createElement("div");
    footer.className = "product-footer";
  
    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatRupiah(product.price);
  
    const unitValue = String(
      product.unit || product.unit_name || "",
    ).trim();
  
    if (unitValue) {
      const unit = document.createElement("span");
      unit.className = "product-unit";
      unit.textContent = `/ ${unitValue}`;
      price.append(" ", unit);
    }
  
    const addButton = document.createElement("button");
    addButton.className = "add-button";
    addButton.type = "button";
    addButton.dataset.add = String(product.id);
  
    addButton.setAttribute(
      "aria-label",
      `Tambah ${product.name}`,
    );
  
    addButton.disabled = !product.available;
  
    addButton.title = product.available
      ? "Tambah ke keranjang"
      : isSoldOut(product)
        ? "Stok produk habis"
        : !product.is_available
          ? "Produk tidak tersedia"
          : "Warung sedang tutup";
  
    addButton.textContent = product.available
      ? String(cart.quantityFor(product.id) || "+")
      : "–";
  
    footer.append(price, addButton);
  
    info.append(heading, variant, footer);
    card.append(image, info);
  
    return card;
  }
  
  /*
  |--------------------------------------------------------------------------
  | KARTU PRODUK KHUSUS HALAMAN WARUNG
  |--------------------------------------------------------------------------
  */
  
  function createStoreProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card store-product-card";
  
    const image = createProductImage(product);
  
    const info = document.createElement("div");
    info.className = "product-info";
  
    // Nama dan harga produk
    const heading = document.createElement("div");
    heading.className = "product-heading";
  
    const name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = product.name || "Produk";
  
    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatRupiah(product.price);
  
    const unitValue = String(
      product.unit || product.unit_name || "",
    ).trim();
  
    if (unitValue) {
      const unit = document.createElement("span");
      unit.className = "product-unit";
      unit.textContent = `/${unitValue}`;
      price.append(" ", unit);
    }
  
    heading.append(name, price);
  
    // Varian produk
    const variant = document.createElement("span");
    variant.className = "product-variant";
    variant.textContent = product.variant || "";
  
    // Informasi stok dan tombol tambah
    const footer = document.createElement("div");
    footer.className = "product-footer";
  
    const stock = document.createElement("span");
    stock.className = "product-stock";
  
    if (isSoldOut(product)) {
      stock.textContent = "Stok habis";
    } else if (product.stock_quantity == null) {
      stock.textContent = "Stok tersedia";
    } else {
      stock.textContent = `Stok: ${product.stock_quantity}`;
    }
  
    const addButton = document.createElement("button");
    addButton.className = "add-button";
    addButton.type = "button";
    addButton.dataset.add = String(product.id);
  
    addButton.setAttribute(
      "aria-label",
      `Tambah ${product.name}`,
    );
  
    addButton.disabled = !product.available;
  
    addButton.title = product.available
      ? "Tambah ke keranjang"
      : isSoldOut(product)
        ? "Stok produk habis"
        : !product.is_available
          ? "Produk tidak tersedia"
          : "Warung sedang tutup";
  
    addButton.textContent = product.available
      ? String(cart.quantityFor(product.id) || "+")
      : "–";
  
    footer.append(stock, addButton);
  
    info.append(heading, variant, footer);
    card.append(image, info);
  
    return card;
  }
  
  /*
  |--------------------------------------------------------------------------
  | HEADER WARUNG PADA KATALOG MARKETPLACE
  |--------------------------------------------------------------------------
  */

  function createMarketplaceStoreHeader(product) {
      const header = document.createElement("div");
      header.className = "marketplace-store-profile";
  
      // Foto atau logo warung
      const avatar = document.createElement("span");
      avatar.className = "marketplace-store-avatar";
      avatar.setAttribute("aria-hidden", "true");
  
      const initial =
          String(product.store || "W")
              .trim()
              .charAt(0)
              .toLocaleUpperCase("id-ID") || "W";
  
      const fallback = document.createElement("span");
      fallback.className = "marketplace-store-initial";
      fallback.textContent = initial;
  
      avatar.append(fallback);
  
      if (product.store_icon_image) {
          const image = document.createElement("img");
  
          image.className = "marketplace-store-icon";
          image.alt = "";
          image.loading = "lazy";
          image.decoding = "async";
  
          image.addEventListener(
              "error",
              () => {
                  image.hidden = true;
                  fallback.hidden = false;
              },
              { once: true },
          );
  
          const validSource = setImageSource(
              image,
              product.store_icon_image,
              () => {
                  image.hidden = true;
                  fallback.hidden = false;
              },
          );
  
          if (validSource) {
              image.hidden = false;
              fallback.hidden = true;
              avatar.append(image);
          }
      }
  
      // Identitas warung
      const identity = document.createElement("span");
      identity.className = "marketplace-store-identity";
  
      const name = document.createElement("strong");
      name.className = "marketplace-store-name";
      name.textContent = product.store || "Warung";
  
      // Rating dan status warung
      const meta = document.createElement("small");
      meta.className = "marketplace-store-meta";
  
      const rating = document.createElement("span");
      rating.className = "marketplace-store-rating";
  
      const star = document.createElement("span");
      star.setAttribute("aria-hidden", "true");
      star.textContent = "★";
  
      const ratingValue = document.createElement("span");
      ratingValue.textContent = Math.max(
          0,
          Number(product.store_rating) || 0,
      ).toFixed(1);
  
      rating.append(star, ratingValue);
  
      const isOpen = Boolean(product.store_is_open);

      const status = document.createElement("span");
      status.className = [
          "marketplace-store-status",
          isOpen ? "is-open" : "is-closed",
      ].join(" ");
      
      status.textContent = isOpen ? "Buka" : "Tutup";
      
      // Pemisah rating dan status
      const separator = document.createElement("span");
      separator.className = "marketplace-store-meta-separator";
      separator.textContent = "•";
      separator.setAttribute("aria-hidden", "true");
      
      meta.append(rating, separator, status);
      identity.append(name, meta);
  
      // Tombol menuju halaman warung
      const visitButton = document.createElement("a");
      visitButton.className = "marketplace-store-visit";
      visitButton.setAttribute("aria-label", "Kunjungi warung");
  
      if (product.store_slug) {
          visitButton.href =
              `/warung/${encodeURIComponent(product.store_slug)}`;
      } else {
          visitButton.setAttribute("aria-disabled", "true");
          visitButton.tabIndex = -1;
      }
  
      const svgNamespace = "http://www.w3.org/2000/svg";
      const icon = document.createElementNS(svgNamespace, "svg");
  
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("width", "18");
      icon.setAttribute("height", "18");
      icon.setAttribute("fill", "none");
      icon.setAttribute("stroke", "currentColor");
      icon.setAttribute("stroke-width", "2");
      icon.setAttribute("stroke-linecap", "round");
      icon.setAttribute("stroke-linejoin", "round");
      icon.setAttribute("aria-hidden", "true");
  
      const path = document.createElementNS(svgNamespace, "path");
      path.setAttribute("d", "M5 12h14 M12 5l7 7-7 7");
  
      icon.append(path);
      visitButton.append(icon);
  
      header.append(avatar, identity, visitButton);
  
      return header;
  }

  /*
  |--------------------------------------------------------------------------
  | RENDER KATALOG BERKELOMPOK
  |--------------------------------------------------------------------------
  */

  function renderGroupedProducts(result) {
    const groups = new Map();
    const soldOutProducts = [];
  
    for (const product of result) {
      // Semua produk habis dikumpulkan tanpa melihat kategori.
      if (isSoldOut(product)) {
        soldOutProducts.push(product);
        continue;
      }
  
      // Produk tersedia tetap mengikuti kategori yang dipilih.
      const category = normalizeCategory(product.category);
  
      if (
        selectedCategory !== "Semua" &&
        category !== selectedCategory
      ) {
        continue;
      }
  
      if (!groups.has(category)) {
        groups.set(category, []);
      }
  
      groups.get(category).push(product);
    }
  
    const fragment = document.createDocumentFragment();
  
    const sortedGroups = [...groups.entries()].sort(
      ([categoryA], [categoryB]) =>
        compareCategories(categoryA, categoryB),
    );
  
    // Bagian produk tersedia.
    for (const [category, categoryProducts] of sortedGroups) {
      const section = document.createElement("section");
  
      section.className = "store-category-section";
      section.dataset.categoryName = category;
      section.id = `kategori-${category
        .toLocaleLowerCase("id-ID")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}`;
  
      const heading = document.createElement("div");
      heading.className = "store-category-heading";
  
      const headingContent = document.createElement("div");
  
      const title = document.createElement("h2");
      title.textContent = category;
  
      headingContent.append(title);
  
      const count = document.createElement("span");
      count.className = "store-category-count";
      count.textContent = `${categoryProducts.length} produk`;
  
      heading.append(headingContent, count);
  
      const productList = document.createElement("div");
      productList.className = "store-category-products";
  
      for (const product of categoryProducts) {
        productList.append(createStoreProductCard(product));
      }
  
      section.append(heading, productList);
      fragment.append(section);
    }
  
    // Satu pemisah Habis untuk semua kategori.
    if (soldOutProducts.length > 0) {
      const soldOutSection = document.createElement("section");
      soldOutSection.className = "store-sold-out-section";
  
      const soldOutHeading = document.createElement("div");
      soldOutHeading.className = "store-sold-out-heading";
  
      const leftLine = document.createElement("span");
      leftLine.className = "store-sold-out-line";
      leftLine.setAttribute("aria-hidden", "true");
  
      const soldOutTitle = document.createElement("span");
      soldOutTitle.textContent = "Habis";
  
      const rightLine = document.createElement("span");
      rightLine.className = "store-sold-out-line";
      rightLine.setAttribute("aria-hidden", "true");
  
      soldOutHeading.append(
        leftLine,
        soldOutTitle,
        rightLine,
      );
  
      const productList = document.createElement("div");
      productList.className = "store-category-products";
  
      for (const product of soldOutProducts) {
        productList.append(createStoreProductCard(product));
      }
  
      soldOutSection.append(soldOutHeading, productList);
      fragment.append(soldOutSection);
    }
  
    grid.replaceChildren(fragment);
  
    const hasProducts =
      groups.size > 0 || soldOutProducts.length > 0;
  
    grid.hidden = !hasProducts;
  
    if (empty) {
      empty.hidden = hasProducts;
    }
  
    if (total) {
      total.textContent = `${result.length} produk`;
    }
  }

  /*
  |--------------------------------------------------------------------------
  | RENDER KATALOG MARKETPLACE BERDASARKAN WARUNG
  |--------------------------------------------------------------------------
  */
  
  function renderMarketplaceProducts(result) {
    const groups = new Map();
  
    /*
     * Kelompokkan produk berdasarkan ID warung.
     * Urutan warung mengikuti kemunculan pertama pada katalog.
     */
  
    for (const product of result) {
      const storeId = String(product.store_id);
  
      if (!groups.has(storeId)) {
        groups.set(storeId, []);
      }
  
      groups.get(storeId).push(product);
    }
  
    /*
     * Urutkan warung berdasarkan rating tertinggi.
     * Jika rating sama, jumlah review terbanyak didahulukan.
     */
    const sortedGroups = [...groups.values()].sort((a, b) => {
      const storeA = a[0];
      const storeB = b[0];
    
      const ratingA = Number(storeA.store_rating) || 0;
      const ratingB = Number(storeB.store_rating) || 0;
    
      if (ratingA !== ratingB) {
        return ratingB - ratingA;
      }
    
      const reviewCountA = Number(storeA.store_review_count) || 0;
      const reviewCountB = Number(storeB.store_review_count) || 0;
    
      if (reviewCountA !== reviewCountB) {
        return reviewCountB - reviewCountA;
      }
    
      return String(storeA.store || "").localeCompare(
        String(storeB.store || ""),
        "id-ID",
      );
    });
    
    const fragment = document.createDocumentFragment();
    
    for (const storeProducts of sortedGroups) {
      if (storeProducts.length === 0) {
        continue;
      }
  
      const firstProduct = storeProducts[0];
  
      const section = document.createElement("section");
  
      section.className = "marketplace-store-section";
  
      section.dataset.storeId = String(firstProduct.store_id);
  
      /*
       * Header profil warung.
       */
  
      const header = document.createElement("div");
  
      header.className = "marketplace-store-header";
  
      header.append(
        createMarketplaceStoreHeader(firstProduct),
      );
  
      /*
       * Daftar produk horizontal.
       */
  
      const list = document.createElement("div");
  
      list.className = "marketplace-store-products";
  
      list.setAttribute("aria-label", "Produk " + (
        firstProduct.store || "warung"
      ));
  
      for (const product of storeProducts) {
        list.append(createProductCard(product));
      }
  
      section.append(header, list);
  
      fragment.append(section);
    }
  
    grid.replaceChildren(fragment);
  
    grid.hidden = result.length === 0;
  
    if (empty) {
      empty.hidden = result.length !== 0;
    }
  
    if (total) {
      total.textContent = `${result.length} produk`;
    }
  }

  /*
  |--------------------------------------------------------------------------
  | RENDER UTAMA
  |--------------------------------------------------------------------------
  */

  function render() {
    renderCategories();
  
    const result = groupedMode
      ? filteredProducts({
          includeAllCategories: selectedCategory === "Semua",
        })
      : filteredProducts();
  
    if (groupedMode) {
      renderGroupedProducts(result);
      return;
    }
  
    renderMarketplaceProducts(result);
  }

  /*
  |--------------------------------------------------------------------------
  | PILIH KATEGORI
  |--------------------------------------------------------------------------
  */

  function setCategory(category) {
    selectedCategory = category || "Semua";
    render();
  }

  /*
  |--------------------------------------------------------------------------
  | PENCARIAN
  |--------------------------------------------------------------------------
  */

  searchInput?.addEventListener("input", () => {
    query = searchInput.value;
    render();
  });

  /*
  |--------------------------------------------------------------------------
  | TAMBAH PRODUK
  |--------------------------------------------------------------------------
  */

  grid?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");

    if (
      !button ||
      button.disabled ||
      !grid.contains(button)
    ) {
      return;
    }

    onAdd(Number(button.dataset.add));
  });
  
  /*
  |--------------------------------------------------------------------------
  | DETAIL PRODUK
  |--------------------------------------------------------------------------
  */
  
  grid?.addEventListener("click", (event) => {
    const target = event.target.closest("[data-product-detail]");
  
    if (!target || !grid.contains(target)) {
      return;
    }
  
    onView?.(Number(target.dataset.productDetail));
  });
  
  grid?.addEventListener("keydown", (event) => {
    const target = event.target.closest("[data-product-detail]");
  
    if (
      !target ||
      !grid.contains(target) ||
      (event.key !== "Enter" && event.key !== " ")
    ) {
      return;
    }
  
    event.preventDefault();
  
    onView?.(Number(target.dataset.productDetail));
  });

  /*
  |--------------------------------------------------------------------------
  | RESET FILTER
  |--------------------------------------------------------------------------
  */

  function reset() {
    query = "";

    if (searchInput) {
      searchInput.value = "";
    }

    setCategory("Semua");
  }

  function setQuery(value) {
    query = String(value ?? "");

    if (searchInput) {
      searchInput.value = query;
    }

    render();
  }

  return {
    render,
    reset,
    setQuery,
  };
}