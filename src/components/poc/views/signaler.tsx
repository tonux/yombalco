"use client";

import { s, sx } from "@/lib/poc/style";
import type { PocVals } from "@/lib/poc/use-poc";

const LABEL = "font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--tertiaire);";
const H2 = "margin:0 0 4px; font-size:23px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;";

export function Signaler({ v }: { v: PocVals }) {
  return (
    <div style={s("display:grid; grid-template-columns:minmax(0,1fr) 290px; gap:30px; align-items:start; animation:spIn .25s ease both;")}>
      <div style={s("max-width:530px; width:100%; justify-self:center;")}>
        {v.formOuvert && (
          <>
            <div style={s("display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;")}>
              <span style={s(LABEL)}>Étape {v.step} sur 5</span>
              <span style={s("font-size:12.5px; color:var(--tertiaire);")}>{v.stepNom}</span>
            </div>
            <div style={s("height:12px; background:var(--bordure-claire); border:var(--trait-fin) solid var(--noir); border-radius:var(--r-pastille); overflow:hidden; margin-bottom:20px;")}>
              <div style={sx("height:100%; background:var(--vert);", { width: v.formProgress })} />
            </div>
          </>
        )}

        <div style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:22px;")}>
          {v.s1 && (
            <>
              <h2 style={s(H2)}>Quel produit ?</h2>
              <p style={s("margin:0 0 15px; font-size:14px; color:var(--texte-3);")}>
                Sélection dans un référentiel contrôlé : la saisie libre rendrait les prix
                incomparables.
              </p>
              <input
                value={v.q}
                onChange={v.onSearch}
                placeholder="Rechercher un produit…"
                style={s("width:100%; padding:0 16px; font-size:16px; border:var(--trait) solid var(--desactive-fond); border-radius:var(--r-bouton); background:var(--champ-fond); color:var(--texte); outline:none; min-height:52px;")}
              />
              <div style={s("display:flex; flex-direction:column; gap:8px; margin-top:13px;")}>
                {v.produitsFiltres.map((p) => (
                  <button
                    key={p.key}
                    onClick={p.on}
                    className="poc-ligne"
                    style={s("display:flex; align-items:center; justify-content:space-between; gap:12px; text-align:left; width:100%; padding:13px 14px; min-height:56px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bouton); background:#fff; cursor:pointer; color:var(--noir);")}
                  >
                    <span>
                      <span style={s("display:block; font-size:15px; font-weight:600;")}>{p.nom}</span>
                      <span style={s("display:block; font-size:12.5px; color:var(--tertiaire); margin-top:2px;")}>{p.meta}</span>
                    </span>
                    <span style={sx("font-size:12px; font-weight:700; white-space:nowrap;", { color: p.tagColor })}>
                      {p.tag}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {v.s2 && (
            <>
              <h2 style={s(H2)}>Prix et conditionnement</h2>
              <p style={s("margin:0 0 14px; font-size:14px; color:var(--texte-3);")}>{v.prodNom}</p>
              <div style={s(LABEL + " margin-bottom:8px;")}>Conditionnement</div>
              <div style={s("display:flex; gap:8px; flex-wrap:wrap;")}>
                {v.condChoices.map((c) => (
                  <button
                    key={c.label}
                    onClick={c.on}
                    style={sx("padding:11px 15px; min-height:52px; font-size:14px; font-weight:600; color:var(--noir); border-radius:var(--r-bouton); cursor:pointer;", {
                      background: c.bg,
                    })}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <div style={s(LABEL + " margin:18px 0 8px;")}>Marque</div>
              <div style={s("display:flex; gap:8px; flex-wrap:wrap;")}>
                {v.marqueChoices.map((m) => (
                  <button
                    key={m.label}
                    onClick={m.on}
                    style={sx("padding:11px 15px; min-height:52px; font-size:14px; font-weight:600; color:var(--noir); border-radius:var(--r-bouton); cursor:pointer;", {
                      background: m.bg,
                    })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div style={s("text-align:center; padding:20px 0 4px;")}>
                <div style={s(LABEL)}>Prix payé ou affiché</div>
                <div style={s("margin-top:8px; font-size:42px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.03em;")}>
                  {v.prixAffiche} <span style={s("font-size:17px; font-weight:600; color:var(--tertiaire);")}>FCFA</span>
                </div>
                <div style={s("margin-top:8px; font-size:13.5px; color:var(--texte-3);")}>{v.prixUnitaire}</div>
              </div>
              <div style={s("display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin-top:14px;")}>
                {v.pad.map((k) => (
                  <button
                    key={k.label}
                    onClick={k.on}
                    className="poc-touche"
                    style={s("padding:15px 0; min-height:54px; font-size:20px; font-weight:700; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bouton); background:#fff; cursor:pointer; color:var(--noir);")}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {v.s3 && (
            <>
              <h2 style={s(H2)}>Où et quand ?</h2>
              <p style={s("margin:0 0 15px; font-size:14px; color:var(--texte-3);")}>
                Localisation générale seulement : aucune adresse personnelle n&apos;est demandée.
              </p>
              <div style={s(LABEL + " margin-bottom:8px;")}>Commune</div>
              <div style={s("display:flex; gap:8px; flex-wrap:wrap;")}>
                {v.communeChoices.map((c) => (
                  <button
                    key={c.label}
                    onClick={c.on}
                    style={sx("padding:11px 16px; min-height:52px; font-size:14px; font-weight:600; color:var(--noir); border-radius:var(--r-bouton); cursor:pointer;", {
                      background: c.bg,
                    })}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <div style={s(LABEL + " margin:18px 0 8px;")}>Point de vente</div>
              <div style={s("display:flex; flex-direction:column; gap:8px;")}>
                {v.pdvChoices.map((x) => (
                  <button
                    key={x.nom}
                    onClick={x.on}
                    className="poc-ligne"
                    style={sx("display:flex; align-items:center; justify-content:space-between; text-align:left; padding:12px 14px; min-height:54px; font-size:14.5px; border-radius:var(--r-bouton); cursor:pointer; color:var(--noir);", {
                      border: `var(--trait-fin) solid ${x.border}`, background: x.bg,
                    })}
                  >
                    <span style={s("font-weight:600;")}>{x.nom}</span>
                    <span style={s("font-size:12.5px; color:var(--tertiaire);")}>{x.type}</span>
                  </button>
                ))}
              </div>
              <div style={s(LABEL + " margin:18px 0 8px;")}>Date du relevé</div>
              <div style={s("display:flex; gap:8px; flex-wrap:wrap;")}>
                {v.dateChoices.map((d) => (
                  <button
                    key={d.label}
                    onClick={d.on}
                    style={sx("padding:11px 15px; min-height:52px; font-size:14px; font-weight:600; color:var(--noir); border-radius:var(--r-bouton); cursor:pointer;", {
                      background: d.bg,
                    })}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <div style={s("margin-top:10px; font-size:12.5px; color:var(--tertiaire);")}>
                Un relevé de plus de 7 jours n&apos;entre pas dans le calcul de la médiane courante.
              </div>
            </>
          )}

          {v.s4 && (
            <>
              <h2 style={s(H2)}>Preuve photo</h2>
              <p style={s("margin:0 0 15px; font-size:14px; color:var(--texte-3);")}>
                Obligatoire : produit, étiquette, rayon ou ticket lisible. Sans preuve, aucun
                signalement n&apos;est exploitable.
              </p>
              <button
                onClick={v.togglePhoto}
                className="poc-preuve"
                style={sx("width:100%; border-radius:var(--r-carte); padding:0; cursor:pointer; overflow:hidden; display:block;", {
                  border: `var(--trait) dashed ${v.photoBorder}`, background: v.photoBg,
                })}
              >
                <div style={s("height:154px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; background-image:repeating-linear-gradient(135deg, rgba(10,10,10,.045) 0 8px, transparent 8px 16px);")}>
                  <span style={s("font-size:13.5px; font-weight:700; color:var(--noir);")}>{v.photoLabel}</span>
                  <span style={s("font-family:ui-monospace,SFMono-Regular,Menlo,monospace; font-size:11px; color:var(--tertiaire);")}>
                    compressée avant envoi · 210 Ko
                  </span>
                </div>
              </button>
              <textarea
                value={v.note}
                onChange={v.onNote}
                placeholder="Commentaire facultatif : rupture, changement de conditionnement, promotion en cours… sans accusation non étayée."
                style={s("width:100%; margin-top:13px; min-height:86px; padding:13px 16px; font-size:15px; font-family:var(--font-corps),Helvetica,Arial,sans-serif; border:var(--trait) solid var(--desactive-fond); border-radius:var(--r-bouton); background:var(--champ-fond); color:var(--texte); resize:vertical; outline:none; line-height:1.5;")}
              />
              <div style={s("margin-top:10px; font-size:12.5px; color:var(--tertiaire); line-height:1.5;")}>
                Les visages, numéros de téléphone et coordonnées bancaires visibles sur la preuve
                sont masqués par la modération avant toute publication.
              </div>
            </>
          )}

          {v.s5 && (
            <>
              <h2 style={s(H2)}>Récapitulatif</h2>
              <p style={s("margin:0 0 15px; font-size:14px; color:var(--texte-3);")}>
                Vérifie avant d&apos;envoyer : une correction après publication laisse une trace
                dans l&apos;historique.
              </p>
              <div style={s("border:1px solid var(--bordure-claire); border-radius:var(--r-bloc); overflow:hidden;")}>
                {v.recap.map((r) => (
                  <div key={r.label} style={s("display:flex; gap:14px; padding:11px 14px; border-bottom:1px solid var(--bordure-claire); font-size:14px;")}>
                    <span style={s("flex:0 0 150px; color:var(--tertiaire);")}>{r.label}</span>
                    <span style={s("flex:1; font-weight:600;")}>{r.value}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={v.toggleRegles}
                style={sx("display:flex; align-items:flex-start; gap:12px; text-align:left; width:100%; margin-top:14px; padding:14px; border-radius:var(--r-bouton); cursor:pointer; color:var(--noir);", {
                  background: v.reglesBg,
                })}
              >
                <span style={sx("flex:0 0 22px; height:22px; border-radius:var(--r-pastille); color:#fff; font-size:14px; font-weight:800; display:flex; align-items:center; justify-content:center; line-height:1;", {
                  border: `var(--trait-fin) solid ${v.reglesMark}`, background: v.reglesFill,
                })}>
                  {v.reglesCheck}
                </span>
                <span style={s("font-size:13.5px; line-height:1.5; color:var(--texte-2);")}>
                  J&apos;accepte les règles de contribution : information factuelle, aucune
                  accusation sans preuve, aucune donnée personnelle inutile.
                </span>
              </button>
            </>
          )}

          {v.envoye && (
            <>
              <div style={s("text-align:center; padding:6px 0 2px;")}>
                <div style={s("width:52px; height:52px; border-radius:999px; background:var(--jaune-clair); color:var(--jaune-texte); display:flex; align-items:center; justify-content:center; font-size:24px; font-weight:800; margin:0 auto 14px;")}>
                  ⋯
                </div>
                <h2 style={s("margin:0 0 8px; font-size:22px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-weight:800; letter-spacing:-.02em;")}>
                  Signalement reçu — en attente de vérification
                </h2>
                <p style={s("margin:0 auto; max-width:400px; font-size:15px; line-height:1.5; color:var(--texte-2);")}>
                  Aucun relevé n&apos;est publié automatiquement. Un modérateur contrôle la preuve,
                  puis ton signalement rejoint l&apos;observatoire ou t&apos;est retourné pour
                  complément.
                </p>
              </div>
              <div style={s("margin-top:20px; border-top:1px solid var(--bordure-claire); padding-top:16px; display:flex; flex-direction:column; gap:9px;")}>
                {v.suiteEnvoi.map((r) => (
                  <div key={r.label} style={s("display:flex; gap:14px; font-size:14px;")}>
                    <span style={s("flex:0 0 160px; color:var(--tertiaire);")}>{r.label}</span>
                    <span style={s("flex:1; font-weight:600;")}>{r.value}</span>
                  </div>
                ))}
              </div>
              <div style={s("margin-top:18px; background:var(--fond); border:1px solid var(--bordure-claire); border-radius:var(--r-bloc); padding:14px; font-size:13.5px; line-height:1.5; color:var(--texte-2);")}>
                {v.compRelatif}
              </div>
              <div style={s("display:flex; gap:10px; margin-top:18px;")}>
                <button onClick={v.restart} style={s("flex:1; min-height:54px; border:0; border-radius:var(--r-bouton); background:var(--noir); color:#fff; font-size:15px; font-weight:700; cursor:pointer;")}>
                  Signaler un autre prix
                </button>
                <button onClick={v.goModeration} style={s("flex:1; min-height:54px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bouton); background:#fff; color:var(--noir); font-size:15px; font-weight:600; cursor:pointer;")}>
                  Voir la file de modération
                </button>
              </div>
            </>
          )}

          {v.formOuvert && (
            <>
              <div style={s("display:flex; gap:10px; margin-top:20px; padding-top:18px; border-top:1px solid var(--bordure-claire);")}>
                <button onClick={v.back} style={s("min-height:54px; padding:0 18px; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-bouton); background:#fff; color:var(--noir); font-size:14.5px; font-weight:600; cursor:pointer;")}>
                  Retour
                </button>
                <button
                  onClick={v.next}
                  disabled={v.nextDisabled}
                  style={sx("flex:1; min-height:54px; border:0; border-radius:var(--r-bouton); font-size:15px; font-weight:700; cursor:pointer;", {
                    background: v.nextBg, color: v.nextFg,
                  })}
                >
                  {v.nextLabel}
                </button>
              </div>
              <div style={s("margin-top:10px; font-size:12.5px; color:var(--tertiaire); text-align:center;")}>{v.blocage}</div>
            </>
          )}
        </div>
      </div>

      <aside style={s("background:#fff; border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); padding:18px 18px 20px;")}>
        <div style={s(LABEL)}>Règles appliquées ici</div>
        <ul style={s("margin:12px 0 0; padding-left:18px; font-size:13.5px; line-height:1.55; color:var(--texte-2);")}>
          <li>Référentiel contrôlé, pas de saisie libre du produit.</li>
          <li>Photo obligatoire, compressée avant envoi.</li>
          <li>Date récente contrôlée.</li>
          <li>Localisation générale, jamais d&apos;adresse personnelle.</li>
          <li>Aucune publication automatique.</li>
        </ul>
        <div style={s("margin-top:18px; padding-top:16px; border-top:1px solid var(--bordure-claire); font-size:13px; color:var(--texte-3); line-height:1.5;")}>
          Le signalement envoyé entre réellement dans la file de modération de ce prototype, et
          déplace la médiane de l&apos;observatoire une fois validé.
        </div>
        <div style={s("margin-top:14px; font-size:12.5px; color:var(--tertiaire);")}>
          Mes signalements : <strong style={s("color:var(--noir);")}>{v.mesSignalements}</strong> · en
          attente : <strong style={s("color:var(--noir);")}>{v.mesEnAttente}</strong>
        </div>
      </aside>
    </div>
  );
}
