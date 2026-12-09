window.avviaGalleriaSedi = function () {
  const contenitore = document.querySelector(".luoghi-swiper");
  const slides = document.querySelectorAll(
    ".luoghi-swiper .swiper-slide"
  );

  if (!contenitore || slides.length === 0) {
    return;
  }

  if (typeof window.Swiper === "undefined") {
    console.error("La libreria Swiper non è stata caricata.");
    return;
  }

  if (contenitore.swiper) {
    contenitore.swiper.destroy(true, true);
  }

  new window.Swiper(contenitore, {
    slidesPerView: 1,
    spaceBetween: 16,
    loop: false,
    keyboard: {
      enabled: true,
      onlyInViewport: true,
    },
    a11y: {
      prevSlideMessage: "Fotografia precedente",
      nextSlideMessage: "Fotografia successiva",
    },
    navigation: {
      nextEl: contenitore.querySelector(".swiper-button-next"),
      prevEl: contenitore.querySelector(".swiper-button-prev"),
    },
    pagination: {
      el: contenitore.querySelector(".swiper-pagination"),
      type: "fraction",
    },
  });
};
