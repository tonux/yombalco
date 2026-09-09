"use client";

import { useEffect, useState } from "react";
import {
  DEBUT_VEILLE,
  FIN_VEILLE,
  etatVeille,
  type EtatVeille,
} from "@/lib/sondel";

/**
 * L'état de la veille, tenu à jour tout seul.
 *
 * L'état de départ vient du serveur : sans lui, le premier rendu du navigateur
 * différerait de celui du serveur et React signalerait une divergence
 * d'hydratation. Avec lui, les deux disent la même chose — et la page reste
 * juste même si le script ne s'exécute jamais, ce qui compte le soir d'un
 * événement où la moitié des visiteurs arrivent par un lien de story sur une
 * connexion qui rame.
 *
 * On ne relit pas l'heure chaque seconde : il n'y a que deux bascules dans la
 * vie de cette page, et on se réveille pour elles. Le décompte, lui, a sa
 * propre minuterie — il affiche des secondes, il en a besoin.
 */
export function useEtatVeille(etatInitial: EtatVeille): EtatVeille {
  const [etat, setEtat] = useState<EtatVeille>(etatInitial);

  useEffect(() => {
    /* `setTimeout` déborde au-delà d'environ 24,8 jours et déclenche alors
       immédiatement. Tant que la bascule est plus loin que ça, on se contente
       de dormir un jour et de recompter. */
    const PLAFOND = 864e5;
    let minuterie: ReturnType<typeof setTimeout>;

    const veiller = () => {
      const maintenant = Date.now();
      setEtat(etatVeille(maintenant));

      const debut = Date.parse(DEBUT_VEILLE);
      const fin = Date.parse(FIN_VEILLE);
      const bascule =
        maintenant < debut ? debut : maintenant < fin ? fin : null;

      // Plus rien à attendre : la veille est passée, l'état ne bougera plus.
      if (bascule === null) return;

      /* La seconde ajoutée met le réveil juste après la bascule, jamais juste
         avant : sans elle, un arrondi à la milliseconde près rendormirait le
         composant pour un tour de plus dans l'état qu'il vient de quitter. */
      minuterie = setTimeout(
        veiller,
        Math.min(bascule - maintenant + 1000, PLAFOND),
      );
    };

    veiller();
    return () => clearTimeout(minuterie);
  }, []);

  return etat;
}
