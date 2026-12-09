const SUPABASE_URL = "https://snfwdkrzqplwgwrjbjmy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_TvCsRLUQ69rfG6zRAUaRhg_2Fg5NHe9";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

document.addEventListener("DOMContentLoaded", caricaSediEEventi);

async function caricaSediEEventi() {
  const galleria = document.getElementById("galleria-sedi");
  const contenitoreSedi = document.getElementById("sedi-container");

  if (!galleria || !contenitoreSedi) {
    console.error("Manca #galleria-sedi o #sedi-container in info.html.");
    return;
  }

  mostraMessaggio(galleria, "Caricamento della galleria…");
  mostraMessaggio(contenitoreSedi, "Caricamento delle sedi…");

  try {
    const [risultatoSedi, risultatoEventi] = await Promise.all([
      supabaseClient
        .from("sedi")
        .select(
          "id,nome,indirizzo,luogo,immagine,immagine_alt,latitudine,longitudine"
        )
        .order("id", { ascending: true }),

      supabaseClient
        .from("eventi")
        .select("id,titolo,data,orario,sede_id")
        .order("data", { ascending: true })
        .order("orario", { ascending: true }),
    ]);

    if (risultatoSedi.error) throw risultatoSedi.error;
    if (risultatoEventi.error) throw risultatoEventi.error;

    const sedi = risultatoSedi.data || [];
    const eventi = risultatoEventi.data || [];

    if (sedi.length === 0) {
      mostraMessaggio(galleria, "Nessuna sede disponibile.");
      mostraMessaggio(contenitoreSedi, "Nessuna sede disponibile.");
      return;
    }

    galleria.replaceChildren();
    contenitoreSedi.replaceChildren();

    sedi.forEach((sede) => {
      const eventiDellaSede = eventi.filter(
        (evento) => Number(evento.sede_id) === Number(sede.id)
      );

      galleria.appendChild(creaSlide(sede, eventiDellaSede));
      contenitoreSedi.appendChild(creaCardSede(sede, eventiDellaSede));
    });

    creaMappaSedi(sedi);

    if (typeof window.avviaGalleriaSedi === "function") {
      window.avviaGalleriaSedi();
    } else {
      console.error(
        "window.avviaGalleriaSedi non è disponibile. Controlla galleria.js."
      );
    }
  } catch (errore) {
    console.error("Errore nel caricamento di sedi o eventi:", errore);

    mostraMessaggio(
      galleria,
      "Non è stato possibile caricare la galleria."
    );
    mostraMessaggio(
      contenitoreSedi,
      "Non è stato possibile caricare le sedi e gli eventi."
    );
  }
}

function creaSlide(sede, eventi) {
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

  const dettagliSede = document.createElement("p");
  dettagliSede.textContent = [sede.indirizzo, sede.luogo]
    .filter(Boolean)
    .join(" — ");
  didascalia.appendChild(dettagliSede);

  aggiungiEventi(didascalia, eventi);
  slide.appendChild(didascalia);

  return slide;
}

function creaCardSede(sede, eventi) {
  const card = document.createElement("article");
  card.className = "venue-card";

  const titolo = document.createElement("h3");
  titolo.textContent = sede.nome || "Sede";
  card.appendChild(titolo);

  if (sede.indirizzo) {
    aggiungiParagrafo(card, sede.indirizzo);
  }

  if (sede.luogo) {
    aggiungiParagrafo(card, sede.luogo);
  }

  const coordinate = ottieniCoordinate(sede);
  const ricercaMappa = coordinate
    ? `${coordinate.latitudine},${coordinate.longitudine}`
    : sede.indirizzo;

  if (ricercaMappa) {
    const link = document.createElement("a");
    link.href =
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(ricercaMappa);
    link.textContent = "Indicazioni";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    card.appendChild(link);
  }

  aggiungiEventi(card, eventi);
  return card;
}

function aggiungiEventi(contenitore, eventi) {
  const titoloEventi = document.createElement("h4");
  titoloEventi.textContent = "Eventi ospitati";
  contenitore.appendChild(titoloEventi);

  if (!eventi || eventi.length === 0) {
    aggiungiParagrafo(
      contenitore,
      "Nessun evento associato a questa sede."
    );
    return;
  }

  const listaEventi = document.createElement("ul");
  listaEventi.className = "venue-events";

  eventi.forEach((evento) => {
    const elemento = document.createElement("li");

    const nomeEvento = document.createElement("strong");
    nomeEvento.textContent = evento.titolo || "Evento senza titolo";
    elemento.appendChild(nomeEvento);

    const dettagli = [formattaData(evento.data), evento.orario]
      .filter(Boolean)
      .join(" · ");

    if (dettagli) {
      const dataOrario = document.createElement("span");
      dataOrario.textContent = ` — ${dettagli}`;
      elemento.appendChild(dataOrario);
    }

    listaEventi.appendChild(elemento);
  });

  contenitore.appendChild(listaEventi);
}

function creaMappaSedi(sedi) {
  const elementoMappa = document.getElementById("mappa-sedi");

  if (!elementoMappa) {
    console.error("Manca il contenitore #mappa-sedi in info.html.");
    return;
  }

  if (typeof window.L === "undefined") {
    console.error("La libreria Leaflet non è stata caricata.");
    return;
  }

  const sediConCoordinate = sedi
    .map((sede) => {
      const coordinate = ottieniCoordinate(sede);

      if (!coordinate) return null;

      return {
        sede,
        latitudine: coordinate.latitudine,
        longitudine: coordinate.longitudine,
      };
    })
    .filter(Boolean);

  if (sediConCoordinate.length === 0) {
    mostraMessaggio(
      elementoMappa,
      "Non sono disponibili coordinate per mostrare le sedi sulla mappa."
    );
    return;
  }

  const mappa = window.L.map(elementoMappa);

  window.L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }
  ).addTo(mappa);

  const punti = [];

  sediConCoordinate.forEach(({ sede, latitudine, longitudine }) => {
    const punto = [latitudine, longitudine];
    punti.push(punto);

    const indicatore = window.L.marker(punto).addTo(mappa);
    indicatore.bindPopup(creaPopupSede(sede));
  });

  if (punti.length === 1) {
    mappa.setView(punti[0], 15);
  } else {
    mappa.fitBounds(punti, { padding: [30, 30] });
  }
}

function creaPopupSede(sede) {
  const contenitore = document.createElement("div");

  const nome = document.createElement("strong");
  nome.textContent = sede.nome || "Sede";
  contenitore.appendChild(nome);

  const indirizzo = [sede.indirizzo, sede.luogo]
    .filter(Boolean)
    .join(" — ");

  if (indirizzo) {
    const testoIndirizzo = document.createElement("p");
    testoIndirizzo.textContent = indirizzo;
    contenitore.appendChild(testoIndirizzo);
  }

  return contenitore;
}

function aggiungiParagrafo(contenitore, testo) {
  const paragrafo = document.createElement("p");
  paragrafo.textContent = testo;
  contenitore.appendChild(paragrafo);
}

function mostraMessaggio(contenitore, testo) {
  const messaggio = document.createElement("p");
  messaggio.textContent = testo;
  contenitore.replaceChildren(messaggio);
}

function formattaData(data) {
  if (!data) return "";

  const parti = String(data).split("-");
  if (parti.length !== 3) return String(data);

  return `${parti[2]}/${parti[1]}/${parti[0]}`;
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
