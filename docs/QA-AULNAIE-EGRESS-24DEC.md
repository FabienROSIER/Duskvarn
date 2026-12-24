# Aulnaie — compatibilité accostage et construction, 24 décembre

Base f4b5f6c37c6dcc0b9db7af7a12daaa194a22dc21 (arbre 0b94513a9ed49fe77124ee6c95a0e1ad466c7900). Copie TypeScript isolée de a5cf74fb : git diff f4b5f6 sur src/world.ts, aulnaie.ts, jonctions.ts, navigation.ts vide. Aucun accès à un carnet personnel ni à un autre workspace mutable. Données synthétiques, moteur réel.

## Reproduction avant correction
Graine42, vraie digue activée, marche au village des saules via la digue, placement natif (coûts payés, aucune insertion directe) de deux murs aux coordonnées locales (-15.25,36,0) et (-16.25,34,π/4) puis d'une scierie (-14.75,32.75,π/4). Les cinq points d'accostage secs sont occupés. Retour à pied au cordage ; le choix Amarrer promet pourtant le ponton. Retour à pied à la cale du Goulet et canot piloté par step() réellement jusqu'à la nouvelle cale, au sud via deux étapes ouest ; voyageStatus.action=none, act() refuse « La cale est obstruée. », save toujours valide. Deuxième repro : les deux murs seuls laissent le dernier point sec vers l'intérieur, Amarrer est légitime ; une nouvelle paroi (-14.75,33,-π/4), dont le centre dépasse le rayon 3,35 m, bloque physiquement le dernier point malgré la protection historique par rayon. RED : deux tests, deux échecs exacts « true !== false » sur act puis place, aucun autre échec.

## Correction
- À l'acte définitif Amarrer, réutiliser landingFoot et le vrai dock du ponton ; si rien de praticable, refus sans consommation, progression ni mutation de sauvegarde. Message : dégager la sortie ou choisir la passerelle. Pas de nouvelle zone d'exclusion ni téléportation.
- Après amarrage, veto de l'empreinte native uniquement si elle retire le dernier accostage encore disponible, même centre hors rayon historique. Rayon existant inchangé. Pas de refus nouveau pour objets sans empreinte physique.
- Les anciennes sauvegardes déjà amarrées restent lisibles à l'identique, sans déplacement des constructions ; la cale normale et la digue existantes restent disponibles. La réouverture se fait par démontage.

## Validation
Teste le refus atomique, le démontage sélectif, réel accès canot/accostage/recharge/rembarquement, refus de la fermeture du dernier point sans débit, choix alternatif passerelle et lecture byte-exacte du carnet historique synthétique. Commande node --experimental-strip-types --test tests/aulnaie-egress.test.ts tests/aulnaie.test.ts : 13/13 GREEN (4 nouveaux + 9 existants, dont graines 42 et 233). Pas d'exécution de la suite globale ni Chrome sur ce lot isolé : full CI et recette publique restent requis avant fusion. Aucune activation Massif ou plancher.
