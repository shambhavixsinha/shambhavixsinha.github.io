const draggableTravelPieces = document.querySelectorAll("[data-draggable-travel]");

draggableTravelPieces.forEach((element) => {
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;

  const readOffset = (name) => {
    const raw = element.style.getPropertyValue(name).trim();
    return raw ? Number.parseFloat(raw) || 0 : 0;
  };

  const onPointerMove = (event) => {
    if (event.pointerId !== pointerId) return;

    const nextX = originX + (event.clientX - startX);
    const nextY = originY + (event.clientY - startY);

    element.style.setProperty("--travel-drag-x", `${nextX}px`);
    element.style.setProperty("--travel-drag-y", `${nextY}px`);
  };

  const stopDragging = (event) => {
    if (event.pointerId !== pointerId) return;

    pointerId = null;
    element.classList.remove("is-dragging");
    element.releasePointerCapture(event.pointerId);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", stopDragging);
    window.removeEventListener("pointercancel", stopDragging);
  };

  element.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;

    event.preventDefault();
    event.stopPropagation();
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    originX = readOffset("--travel-drag-x");
    originY = readOffset("--travel-drag-y");

    element.classList.add("is-dragging");
    element.setPointerCapture(pointerId);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);
  });
});
