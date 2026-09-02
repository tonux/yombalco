"use client";

import { useActionState } from "react";
import { connecter } from "@/app/yombal-admin/actions";
import { CONNEXION_INITIALE } from "@/lib/admin/etats";
import { s, sx } from "@/lib/poc/style";
import { Ruban } from "@/components/poc/logo";

export function Connexion() {
  const [etat, action, enCours] = useActionState(connecter, CONNEXION_INITIALE);

  return (
    <main
      className="charte"
      style={s("min-height:100vh; display:flex; align-items:center; justify-content:center; padding:28px; background:var(--fond); font-family:var(--font-corps),Helvetica,Arial,sans-serif; color:var(--texte);")}
    >
      <div style={s("width:100%; max-width:380px; background:var(--carte); border:var(--trait-fin) solid var(--bordure); border-radius:var(--r-carte); overflow:hidden;")}>
        <Ruban hauteur="10px" />

        <form action={action} style={s("padding:32px 28px;")}>
          <p style={s("margin:0 0 6px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:13px; font-weight:700; color:var(--vert);")}>
            #30JoursPourLeJustePrix
          </p>
          <h1 style={s("margin:0 0 24px; font-family:var(--font-titre),var(--font-corps),sans-serif; font-size:23px; font-weight:800; letter-spacing:-.02em; color:var(--noir);")}>
            Backoffice
          </h1>

          <Champ
            id="identifiant"
            nom="identifiant"
            libelle="Identifiant"
            type="text"
            autoComplete="username"
          />
          <Champ
            id="motdepasse"
            nom="motdepasse"
            libelle="Mot de passe"
            type="password"
            autoComplete="current-password"
          />

          {/* La hauteur est réservée : l'apparition du message ne doit pas
              déplacer le bouton sous le curseur au moment du clic. */}
          <p
            role="status"
            style={sx("margin:0 0 16px; min-height:18px; font-size:13px; line-height:1.4;", {
              color: etat.erreur ? "var(--rouge-fonce)" : "transparent",
            })}
          >
            {etat.erreur ?? "."}
          </p>

          <button
            type="submit"
            disabled={enCours}
            style={sx("width:100%; min-height:50px; border-radius:var(--r-bouton); font-size:16px; font-weight:700;", {
              background: enCours ? "var(--bordure-claire)" : "var(--vert)",
              color: enCours ? "var(--desactive-texte)" : "#fff",
              cursor: enCours ? "wait" : "pointer",
            })}
          >
            {enCours ? "Vérification…" : "Entrer"}
          </button>
        </form>
      </div>
    </main>
  );
}

function Champ({
  id,
  nom,
  libelle,
  type,
  autoComplete,
}: {
  id: string;
  nom: string;
  libelle: string;
  type: string;
  autoComplete: string;
}) {
  return (
    <div style={s("margin:0 0 16px;")}>
      <label
        htmlFor={id}
        style={s("display:block; margin:0 0 6px; font-size:13px; font-weight:600; color:var(--texte-2);")}
      >
        {libelle}
      </label>
      <input
        id={id}
        name={nom}
        type={type}
        required
        autoComplete={autoComplete}
        style={s("width:100%; min-height:48px; padding:0 14px; font-size:16px; font-family:inherit; border:var(--trait) solid var(--desactive-fond); border-radius:var(--r-bouton); background:var(--champ-fond); color:var(--texte); outline:none;")}
      />
    </div>
  );
}
