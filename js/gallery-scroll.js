const SAMPLE_SIZE = 32;
const colorCache = new Map();

function imageKey(img) {
  return img.currentSrc || img.src;
}

function averageColor(img) {
  const key = imageKey(img);
  if (colorCache.has(key)) {
    return colorCache.get(key);
  }
  if (!img.complete || !img.naturalWidth) {
    return null;
  }

  try {
    const canvas = document.createElement("canvas");
    canvas.width = SAMPLE_SIZE;
    canvas.height = SAMPLE_SIZE;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      return null;
    }
    ctx.drawImage(img, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const { data } = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    let r = 0;
    let g = 0;
    let b = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) {
        continue;
      }
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      count += 1;
    }
    if (count === 0) {
      return null;
    }
    const color = `rgb(${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)})`;
    colorCache.set(key, color);
    return color;
  } catch {
    return null;
  }
}

function contrastColor(color) {
  const match = color.match(/\d+/g);
  if (!match || match.length < 3) {
    return "";
  }
  const [r, g, b] = match.slice(0, 3).map(Number);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.62 ? "#161616" : "#f6f5f2";
}

function bindGallery(gallery) {
  const images = [...gallery.querySelectorAll("img")];
  if (images.length === 0) {
    return;
  }

  const stage = gallery.querySelector(".gallery-scroll__stage") || gallery;
  gallery.style.setProperty("--slides", String(images.length));
  let current = -1;
  const nav = createNav();

  function setStageColor(color) {
    if (!color) {
      stage.style.removeProperty("--gallery-bg");
      stage.style.removeProperty("--gallery-arrow");
      return;
    }
    stage.style.setProperty("--gallery-bg", color);
    stage.style.setProperty("--gallery-arrow", contrastColor(color));
  }

  function applyBackground(index) {
    const img = images[index];
    if (!img) {
      setStageColor("");
      return;
    }

    const color = averageColor(img);
    if (color) {
      setStageColor(color);
      return;
    }

    setStageColor("");
    if (!img.complete) {
      img.addEventListener(
        "load",
        () => {
          if (current === index) {
            applyBackground(index);
          }
        },
        { once: true },
      );
    }
  }

  function prefetchNeighbors(index) {
    for (const neighbor of [index - 1, index + 1]) {
      const img = images[neighbor];
      if (!img) {
        continue;
      }
      if (img.complete && img.naturalWidth) {
        averageColor(img);
        continue;
      }
      img.addEventListener(
        "load",
        () => {
          averageColor(img);
        },
        { once: true },
      );
    }
  }

  function setActive(index) {
    if (index === current) {
      return;
    }
    current = index;
    for (const [i, img] of images.entries()) {
      img.classList.toggle("is-active", i === index);
    }
    applyBackground(index);
    prefetchNeighbors(index);
  }

  function isPinned() {
    const rect = gallery.getBoundingClientRect();
    return rect.top <= 1 && rect.bottom >= window.innerHeight - 1;
  }

  function syncNav() {
    if (!nav) {
      return;
    }
    nav.hidden = images.length < 2 || !isPinned();
  }

  function scrollToIndex(index) {
    const total = gallery.offsetHeight - window.innerHeight;
    if (total <= 0) {
      setActive(index);
      syncNav();
      return;
    }
    const galleryTop = gallery.getBoundingClientRect().top + window.scrollY;
    const progress = (index + 0.5) / images.length;
    window.scrollTo(0, galleryTop + total * progress);
    update();
  }

  function step(delta) {
    if (images.length < 2 || current < 0) {
      return;
    }
    const index = (current + delta + images.length) % images.length;
    scrollToIndex(index);
  }

  function update() {
    const total = gallery.offsetHeight - window.innerHeight;
    if (total <= 0) {
      setActive(0);
      syncNav();
      return;
    }
    const progress = Math.min(1, Math.max(0, -gallery.getBoundingClientRect().top / total));
    const index = Math.min(images.length - 1, Math.floor(progress * images.length));
    setActive(index);
    syncNav();
  }

  function createNav() {
    if (images.length < 2) {
      return null;
    }

    const controls = document.createElement("div");
    controls.className = "gallery-scroll__nav";
    controls.hidden = true;

    const prev = document.createElement("button");
    prev.type = "button";
    prev.className = "gallery-scroll__prev";
    prev.setAttribute("aria-label", "Previous image");
    prev.textContent = "‹";

    const next = document.createElement("button");
    next.type = "button";
    next.className = "gallery-scroll__next";
    next.setAttribute("aria-label", "Next image");
    next.textContent = "›";

    for (const button of [prev, next]) {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        step(button === prev ? -1 : 1);
      });
    }

    controls.append(prev, next);
    stage.append(controls);
    return controls;
  }

  setActive(0);
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}

for (const gallery of document.querySelectorAll(".gallery-scroll")) {
  bindGallery(gallery);
}
