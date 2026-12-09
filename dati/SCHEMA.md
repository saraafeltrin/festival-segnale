# Scheda dati — Segnale

## Fonte dei dati

Gli eventi e le sedi del festival sono gestiti in due tabelle di Supabase,
`eventi` e `sedi`, e letti dal sito.

Le notizie, se mantenute dalla consegna precedente, restano gestite
separatamente tramite il foglio Google e il feed RSS.

I dati di eventi e sedi sono destinati alla consultazione pubblica.
Non inserire informazioni private.

## Tabella `sedi`

Contiene le sedi del festival. Ogni riga rappresenta una sede.

| Campo | Tipo Supabase | Descrizione |
|---|---|---|
| `id` | `int8` | Identificativo numerico univoco della sede; chiave primaria |
| `nome` | `text` | Nome della sede nel festival |
| `indirizzo` | `text` | Indirizzo della sede |
| `luogo` | `text` | Descrizione o nome del luogo |
| `immagine` | `text` | Percorso o indirizzo della fotografia |
| `immagine_alt` | `text` | Testo alternativo della fotografia |
| `latitudine` | `float8` | Latitudine della sede; usata solo per la mappa facoltativa |
| `longitudine` | `float8` | Longitudine della sede; usata solo per la mappa facoltativa |

## Tabella `eventi`

Contiene gli appuntamenti del festival. Ogni riga rappresenta un evento.

| Campo | Tipo Supabase | Descrizione |
|---|---|---|
| `id` | `int8` | Identificativo numerico univoco dell’evento; chiave primaria |
| `titolo` | `text` | Titolo dell’evento |
| `data` | `text` | Data dell’evento |
| `orario` | `text` | Orario dell’evento |
| `categoria` | `text` | Categoria, per esempio incontro, laboratorio o mostra |
| `descrizione` | `text` | Descrizione dell’evento |
| `immagine` | `text` | Percorso o indirizzo dell’immagine |
| `immagine_alt` | `text` | Testo alternativo dell’immagine |
| `sede_id` | `int8` | Identificativo della sede; chiave esterna verso `sedi.id` |

## Relazione tra le tabelle

Una sede può ospitare zero o più eventi. Ogni evento è associato a una sede
tramite `eventi.sede_id`, che fa riferimento a `sedi.id`.

La chiave esterna impedisce di associare un evento a una sede inesistente.
Nel CSV, `sede_id` deve contenere l’ID numerico della sede: `1`, `2` oppure `3`.

## Accesso e aggiornamento

La Row Level Security (RLS) è attiva su entrambe le tabelle. Una policy consente
la sola lettura (`SELECT`) dei dati pubblici. Il sito non può inserire,
modificare o cancellare dati.

Chi aggiorna eventi o sedi lo fa dal pannello di Supabase, senza modificare
il codice del sito e senza fare un commit.

Nel codice del sito si usa la publishable key di Supabase. La secret key e la
password del database non devono essere inserite nel codice o nella repository.

## Notizie

Se mantenute dalla consegna precedente, le notizie sono gestite separatamente
tramite il foglio Google e il feed RSS. Non fanno parte delle tabelle
`eventi` e `sedi`.

## Dati e immagini

I dati pubblicati sono destinati alla consultazione pubblica. Verificare di
avere il diritto di usare le fotografie e inserire un testo alternativo
descrittivo per ogni immagine.