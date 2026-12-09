const SUPABASE_URL = "https://snfwdkrzqplwgwrjbjmy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_TvCsRLUQ69rfG6zRAUaRhg_2Fg5NHe9";

const griglia = document.querySelector("#event-grid");

function mostraMessaggio(testo) {
  if (!griglia) {
    console.error("Non trovo #event-grid in programma.html.");
    return;
  }

  const messaggio = document.createElement("p");
  messaggio.textContent = testo;
  griglia.replaceChildren(messaggio);
}

async function caricaProgramma() {
  if (!griglia) {
    console.error("Non trovo #event-grid in programma.html.");
    return;
  }

  try {
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      throw new Error("La libreria Supabase non è stata caricata.");
    }

    const client = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY
    );

    const [risultatoEventi, risultatoSedi] = await Promise.all([
      client
        .from("eventi")
        .select("*")
        .order("data", { ascending: true })
        .order("orario", { ascending: true }),

      client
        .from("sedi")
        .select("id,nome")
        .order("id", { ascending: true })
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

      if (evento.immagine) {
        const immagine = document.createElement("img");
        immagine.src = evento.immagine;
        immagine.alt = evento.immagine_alt || "";
        immagine.width = 900;
        immagine.height = 600;
        immagine.loading = "lazy";
        scheda.appendChild(immagine);
      }

      const corpo = document.createElement("div");
      corpo.className = "event-body";

      const meta = document.createElement("p");
      meta.className = "event-meta";
      meta.textContent = [
        evento.data,
        evento.orario,
        evento.categoria
      ].filter(Boolean).join(" · ");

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
        document.createTextNode(sede?.nome || "Sede da definire")
      );

      corpo.append(meta, titolo, descrizione, sedeTesto);
      scheda.appendChild(corpo);
      griglia.appendChild(scheda);
    });
  } catch (errore) {
    console.error("Errore nel caricamento del programma:", errore);
    mostraMessaggio(
      "Non è stato possibile caricare il programma. Controlla la Console per i dettagli."
    );
  }
}

caricaProgramma();
