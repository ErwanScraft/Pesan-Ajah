import { createBottomSheet } from "../bottom-sheet.js";

export function initStoreMap() {
  const openButton = document.querySelector("#store-map-open");

  if (!openButton) return;

  const mapSheet = createBottomSheet({
    independent: true,
  });

  function createMapContent({
    latitude,
    longitude,
    storeName,
    storeAddress,
  }) {
    const content = document.createElement("div");
    content.className = "store-map-content";

    const mapFrame = document.createElement("iframe");

    const mapUrl = new URL("https://www.google.com/maps");

    mapUrl.searchParams.set(
      "q",
      `${latitude},${longitude}`,
    );

    mapUrl.searchParams.set("z", "16");
    mapUrl.searchParams.set("output", "embed");

    mapFrame.className = "store-map-frame";
    mapFrame.src = mapUrl.toString();
    mapFrame.title = `Lokasi ${storeName}`;
    mapFrame.loading = "lazy";
    mapFrame.referrerPolicy = "strict-origin-when-cross-origin";
    mapFrame.setAttribute("allowfullscreen", "");

    const locationInfo = document.createElement("div");
    locationInfo.className = "store-map-location";

    const locationIcon = document.createElement("span");
    locationIcon.className = "store-map-location-icon";
    locationIcon.setAttribute("aria-hidden", "true");
    locationIcon.textContent = "⌖";

    const locationText = document.createElement("div");
    locationText.className = "store-map-location-text";

    const name = document.createElement("strong");
    name.textContent = storeName;

    const address = document.createElement("p");
    address.textContent = storeAddress;

    locationText.append(name, address);
    locationInfo.append(locationIcon, locationText);

    const navigationButton = document.createElement("a");

    const navigationUrl = new URL(
      "https://www.google.com/maps/dir/",
    );

    navigationUrl.searchParams.set("api", "1");
    navigationUrl.searchParams.set(
      "destination",
      `${latitude},${longitude}`,
    );

    navigationButton.className = "store-map-navigation";
    navigationButton.href = navigationUrl.toString();
    navigationButton.target = "_blank";
    navigationButton.rel = "noopener noreferrer";
    navigationButton.textContent = "Buka di Google Maps";

    content.append(
      mapFrame,
      locationInfo,
      navigationButton,
    );

    return content;
  }

  function openMap() {
    const latitude = Number(openButton.dataset.latitude);
    const longitude = Number(openButton.dataset.longitude);

    const storeName = openButton.dataset.storeName || "Warung";
    const storeAddress = openButton.dataset.storeAddress || "";

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return;
    }

    const content = createMapContent({
      latitude,
      longitude,
      storeName,
      storeAddress,
    });

    mapSheet.open({
      title: "Lokasi Warung",
      description: storeName,
      content,
      size: "large",
      closeOnBackdrop: true,
      closeButton: true,
    });
  }

  openButton.addEventListener("click", openMap);
}
