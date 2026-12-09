const SUPABASE_URL = "https://snfwdkrzqplwgwrjbjmy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_TvCsRLUQ69rfG6zRAUaRhg_2Fg5NHe9";

const supabaseClient = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

document.addEventListener("DOMContentLoaded", caricaSedi);

async function caricaSedi() {
  const galleria = document.getElementById("galleria-sedi");
  const contenitoreSedi = document.getElementById("sedi-container");

  if (!galleria || !contenitoreSedi) {
    console.error("Non trovo #galleria-sedi o #sedi-container in info.html.");
    return;
  }

  mostraMessaggio(galleria, "Caricamento della galleria…");
  mostraMessaggio(contenitoreSedi, "Caricamento delle sedi…");

  const { data: sedi, error } = await supabaseClient
    .from("sedi")
    .select(
      "id,nome,indirizzo,luogo,immagine,immagine_alt,latitudine,longitudine"
    )
    .order("id", { ascending: true });

  if (error) {
    console.error("Errore nel caricamento delle sedi:", error);
    mostraMessaggio(galleria, "Non è stato possibile caricare la galleria.");
    mostraMessaggio(contenitoreSedi, "Non è stato possibile caricare le sedi.");
    return;
  }

  if (!sedi || sedi.length === 0) {
    mostraMessaggio(galleria, "Nessuna immagine disponibile.");
    mostraMessaggio(contenitoreSedi, "Nessuna sede disponibile.");
    return;
  }

  galleria.replaceChildren();
  contenitoreSedi.replaceChildren();

  sedi.forEach((sede) => {
    galleria.appendChild(creaSlide(sede));
    contenitoreSedi.appendChild(creaCardSede(sede));
  });

  if (typeof window.avviaGalleriaSedi === "function") {
    window.avviaGalleriaSedi();
  } else {
    console.error(
      "window.avviaGalleriaSedi non è disponibile. Controlla galleria.js."
    );
  }
}

function mostraMessaggio(contenitore, testo) {
  const messaggio = document.createElement("p");
  messaggio.textContent = testo;
  contenitore.replaceChildren(messaggio);
}

function creaSlide(sede) {
  const slide = document.createElement("figure");
  slide.className = "swiper-slide";

  if (sede.immagine) {
    const immagine = document.createElement("img");
    immagine.src = sede.immagine;
    immagine.alt = sede.immagine_alt || sede.nome || "Foto della sede";
    immagine.loading = "lazy";
    immagine.width = 1200;
    immagine.height = 800;
    slide.appendChild(immagine);
  }

  const didascalia = document.createElement("figcaption");

  const nome = document.createElement("strong");
  nome.textContent = sede.nome || "Sede";
  didascalia.appendChild(nome);

  const indirizzo = document.createElement("span");
  indirizzo.textContent = sede.indirizzo || sede.luogo || "";
  didascalia.appendChild(indirizzo);

  slide.appendChild(didascalia);
  return slide;
}

function creaCardSede(sede) {
  const card = document.createElement("article");
  card.className = "venue-card";

  const titolo = document.createElement("h3");
  titolo.textContent = sede.nome || "Sede";
  card.appendChild(titolo);

  if (sede.indirizzo) {
    const indirizzo = document.createElement("p");
    indirizzo.textContent = sede.indirizzo;
    card.appendChild(indirizzo);
  }

  if (sede.luogo) {
    const luogo = document.createElement("p");
    luogo.textContent = sede.luogo;
    card.appendChild(luogo);
  }

  const coordinate = ottieniCoordinate(sede);
  const query = coordinate
    ? `${coordinate.latitudine},${coordinate.longitudine}`
    : sede.indirizzo;

  if (query) {
    const linkMappa = document.createElement("a");
    linkMappa.href =
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
    linkMappa.textContent = "Indicazioni";
    linkMappa.target = "_blank";
    linkMappa.rel = "noopener noreferrer";
    card.appendChild(linkMappa);
  }

  return card;
}

function ottieniCoordinate(sede) {
  if (
    sede.latitudine === null ||
    sede.latitudine === "" ||
    sede.longitudine === null ||
    sede.longitudine === ""
  ) {
    return null;
  }

  const latitudine = Number(sede.latitudine);
  const longitudine = Number(sede.longitudine);

  if (!Number.isFinite(latitudine) || !Number.isFinite(longitudine)) {
    return null;
  }

  return { latitudine, longitudine };
}
