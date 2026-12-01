import { Fragment, type CSSProperties } from 'react';

/** Un nombre et ses séparateurs (« 1 800 », « 4,8/5 ») : il se lit toujours de gauche à droite. */
const NUMBER_RUN = /(\d(?:[\d\s.,/  ]*\d)?)/;

/**
 * Compteur à rouleaux : chaque chiffre défile jusqu'à sa valeur quand le nombre entre à l'écran
 * (animation liée au défilement, en CSS seul : classes .odo, .odo-n et .odo-d de site-motion.css).
 *
 * Le vrai texte reste dans le HTML (lu par Google et par les lecteurs d'écran) ; les bandes de chiffres
 * sont du décor généré par le CSS, masqué aux lecteurs d'écran. Sans animation, la valeur est affichée telle quelle.
 */
export function Odometer({ value, className = '' }: { value: string; className?: string }) {
  const parts = value.split(NUMBER_RUN).filter(Boolean);
  // Chaque nombre a son texte masqué juste avant sa bande de chiffres : le texte lu garde l'ordre exact du
  // texte visible (« dès 300 DH », « 8h-22h »), et l'unité (« DH », « درهم ») n'existe qu'une fois dans le HTML.
  return (
    <span className={className}>
      <span className="odo">
        {parts.map((part, index) =>
          /^\d/.test(part) ? (
            <Fragment key={index}>
              <span className="sr-only">{part}</span>
              <span className="odo-n" aria-hidden="true">
                {[...part].map((char, at) =>
                  /\d/.test(char) ? (
                    <span key={at} className="odo-d" style={{ '--d': Number(char) } as CSSProperties} />
                  ) : (
                    <span key={at} className="whitespace-pre">
                      {char}
                    </span>
                  ),
                )}
              </span>
            </Fragment>
          ) : (
            <span key={index} className="odo-unit whitespace-pre">
              {part}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
