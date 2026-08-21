const albumButtons = Array.from(document.querySelectorAll("[data-photo-select]"));
const albumCopies = Array.from(document.querySelectorAll("[data-photo-copy]"));
const albumTracks = Array.from(document.querySelectorAll("[data-photo-track]"));
const thumbGroups = Array.from(document.querySelectorAll("[data-photo-thumbs]"));
const thumbButtons = Array.from(document.querySelectorAll("[data-photo-thumb-album]"));
const prevImageButton = document.getElementById("photo-image-prev");
const nextImageButton = document.getElementById("photo-image-next");

if (
  albumButtons.length &&
  albumCopies.length &&
  albumTracks.length &&
  thumbGroups.length &&
  thumbButtons.length &&
  prevImageButton &&
  nextImageButton
) {
  let activeAlbum = 0;
  const imageCountByAlbum = new Map();
  const imageIndexByAlbum = new Map();

  albumTracks.forEach((track) => {
    const albumIndex = Number(track.getAttribute("data-photo-track") || "0");
    const count = track.querySelectorAll("[data-photo-image]").length;
    imageCountByAlbum.set(albumIndex, count);
    imageIndexByAlbum.set(albumIndex, 0);
  });

  const render = () => {
    albumButtons.forEach((button, index) => {
      button.classList.toggle("is-active", index === activeAlbum);
    });

    albumCopies.forEach((copy, index) => {
      copy.classList.toggle("is-active", index === activeAlbum);
    });

    albumTracks.forEach((track, index) => {
      const isActive = index === activeAlbum;
      track.classList.toggle("is-active", isActive);
      track.style.setProperty(
        "--photo-track-index",
        String(imageIndexByAlbum.get(index) || 0)
      );
    });

    thumbGroups.forEach((group, index) => {
      group.classList.toggle("is-active", index === activeAlbum);
    });

    thumbButtons.forEach((button) => {
      const albumIndex = Number(button.getAttribute("data-photo-thumb-album") || "0");
      const imageIndex = Number(button.getAttribute("data-photo-thumb-image") || "0");
      const isActive =
        albumIndex === activeAlbum &&
        imageIndex === (imageIndexByAlbum.get(activeAlbum) || 0);
      button.classList.toggle("is-active", isActive);
    });
  };

  const stepImage = (direction) => {
    const count = imageCountByAlbum.get(activeAlbum) || 0;
    if (!count) return;
    const currentIndex = imageIndexByAlbum.get(activeAlbum) || 0;
    const nextIndex = (currentIndex + direction + count) % count;
    imageIndexByAlbum.set(activeAlbum, nextIndex);
    render();
  };

  albumButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      activeAlbum = index;
      render();
    });
  });

  thumbButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const albumIndex = Number(button.getAttribute("data-photo-thumb-album") || "0");
      const imageIndex = Number(button.getAttribute("data-photo-thumb-image") || "0");
      activeAlbum = albumIndex;
      imageIndexByAlbum.set(albumIndex, imageIndex);
      render();
    });
  });

  prevImageButton.addEventListener("click", () => stepImage(-1));
  nextImageButton.addEventListener("click", () => stepImage(1));

  render();
}
