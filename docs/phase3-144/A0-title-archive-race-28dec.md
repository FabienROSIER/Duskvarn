# A0 — causalité du catalogue titre Dent, 28 décembre 2026

Source navigateur réelle : run 52261556381, job 161616464294, commit c1f672a7fe1e6c85f45e021ac5ab77051c4011e4. Groupe Dent-copy 5/7. Extraction des traces réelles conservée dans run 52264570336 job 161626360837 (archive Actions 18036613949). Aucun retry de jeu ni modification produit.

## Échec 1 : le catalogue disparaît puis revient

Les deux copies ont déjà été durablement créées et validées par les assertions. Après archivage du fichier divergent :
- snapshot 9400,590 ms : deux lignes « Dent Blanche · Fichier original préservé » (5673 et 3066 octets), autorité de copie de l'original seul ; notification de préservation réussie.
- snapshot 9444,119 ms : 43,529 ms plus tard, « Catalogue à actualiser… » et **même notification de succès**.
- queryCount 9445,632 ms : 0 lignes d'archives, assertion attendue 2.
- le contexte d'erreur ultérieur présente à nouveau les deux lignes. Les données physiques ne sont pas en cause.

## Échec 2 : confirmation réelle effacée

Le fichier historique est préservé, l'offre de copie de secours sélectionnée et la confirmation activée. Le clic réel démarre à 11612,778 ms puis le bouton devient invisible et ne réapparaît jamais pendant l'attente de 180 s. Le contexte d'erreur conserve la ligne d'archive et le texte « Créer une aventure indépendante depuis la copie de secours… », mais plus de confirmation. L'action n'est donc pas seulement une lecture asynchrone d'un test : un joueur peut perdre son offre alors que l'interface lui demande de confirmer.

## Cause et comparaison

Sur le commit isolé précédent 6bc23dd (run 52260262158 vert), les SHA256 des fichiers app/controller/main sont identiques à ceux de l'union : bab288b47812f1e1f78e1018492aaf160d9f50ba6adf0ce9ebecba3f83fe27c0, a081846bed11b2f0f08490f4177b276432987730ebb4a895315487154225ea21 et bcbfe2158be0a3924676ed75e12b633bcf850557987334a6e39e34feacedac3f. Ce vert n'exclut pas la course temporelle.

Dans identified-alpine-controller.ts, archiveFile et copyDent attendent déjà refreshRows puis retournent leur résultat. Dans identified-alpine-app.ts, launch.finally constate entries!==listed (listed pointe l'ancien catalogue) et met titleWas=false. Au prochain ordinaryFrame (cadence200ms), title&&!titleWas démarre un deuxième refreshRows, dont le contrôleur invalide la génération et vide entries ; rowList remplace les lignes et met pendingCopy=null. Il n'y a pas d'action utilisateur de rafraîchissement dans les deux traces.

## Correction ciblée proposée

Après le résultat attendu d'archiveFile/copyDent, synchroniser listed=app.snapshot().entries avant launch.finally, comme retryJ6 le fait déjà. Ne pas empêcher l'actualisation explicite ni l'invalidation génération lors d'un vrai changement de catalogue. Ne pas garder un jeton périmé pour préserver visuellement une confirmation.

Réception : conserver toutes les assertions existantes sur les deux copies, archive divergente, liens, octets et bases historiques. Test causal réel : observer absence de catalogue vide après notification réussie (MutationObserver ou états DOM), choisir une copie pendant la fenêtre où l'ancien RAF aurait relancé le catalogue, laisser plusieurs ordinaryFrame s'écouler et vérifier confirmation toujours active, puis cliquer réellement. Vérifier aussi qu'une actualisation explicitement demandée invalide correctement une offre et ne crée rien. Aucun allongement de délai.
