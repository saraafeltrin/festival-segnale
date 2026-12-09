const SUPABASE_URL = "INCOLLA_QUI_IL_PROJECT_URL";
const SUPABASE_PUBLISHABLE_KEY = "INCOLLA_QUI_LA_PUBLISHABLE_KEY";

const griglia = document.querySelector("#event-grid");

function mostraMessaggio(testo) {
  griglia.replaceChildren();

  const messaggio = document.createElement("p");
  messaggio.textContent = testo;
  griglia.append(messaggio);
}

async function caricaProgramma() {
  try {
    if (!window.supabase) {
      throw new Error("La libreria Supabase non è stata caricata.");
    }

    if (
      SUPABASE_URL === "INCOLLA_QUI_IL_PROJECT_URL" ||
      SUPABASE_PUBLISHABLE_KEY === "INCOLLA_QUI_LA_PUBLISHABLE_KEY"
    ) {
      throw new Error("Manca l'indirizzo o la publishable key di Supabase.");
    }

    const client = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY
    );

    const [risultatoEventi, risultatoSedi] = await Promise.all([
      client
        .from("eventi")
        .select("*")
        .order("data")
        .order("orario"),

      client
        .from("sedi")
        .select("*")
        .order("id")
    ]);

    if (risultatoEventi.error) {
      throw risultatoEventi.error;
    }

    if (risultatoSedi.error) {
      throw risultatoSedi.error;
    }

    const eventi = risultatoEventi.data;
    const sedi = risultatoSedi.data;

    if (!Array.isArray(eventi) || !Array.isArray(sedi)) {
      throw new Error("Supabase ha restituito dati in un formato inatteso.");
    }

    if (eventi.length === 0) {
      mostraMessaggio("Al momento non ci sono eventi in programma.");
      return;
    }

    const sediPerId = new Map(
      sedi.map((sede) => [Number(sede.id), sede])
    );

    griglia.replaceChildren();

    eventi.forEach((evento) => {
      const scheda = document.createElement("article");
      scheda.className = "event-card";

      const immagine = document.createElement("img");
      immagine.src = evento.immagine || "";
      immagine.alt = evento.immagine_alt || "";
      immagine.width = 900;
      immagine.height = 600;

      const corpo = document.createElement("div");
      corpo.className = "event-body";

      const meta = document.createElement("p");
      meta.className = "event-meta";
      meta.textContent =
        `${evento.data || ""} · ${evento.orario || ""} · ${evento.categoria || ""}`;

      const titolo = document.createElement("h3");
      titolo.textContent = evento.titolo || "Evento senza titolo";

      const descrizione = document.createElement("p");
      descrizione.textContent = evento.descrizione || "";

      const sedeTesto = document.createElement("p");
      sedeTesto.className = "event-place";

      const etichetta = document.createElement("strong");
      etichetta.textContent = "Sede: ";

      const sede = sediPerId.get(Number(evento.sede_id));
      sedeTesto.append(
        etichetta,
        sede ? sede.nome : "Sede da definire"
      );

      corpo.append(meta, titolo, descrizione, sedeTesto);
      scheda.append(immagine, corpo);
      griglia.append(scheda);
    });
  } catch (errore) {
    console.error("Errore nel caricamento del programma:", errore);
    mostraMessaggio(
      "Non è stato possibile caricare il programma. Riprova più tardi."
    );
  }
}

caricaProgramma();