/** Opt-in facade. Metadata association is private to the qualifying codecs.
 * Legacy readers reject v12 and legacy serializers reject bound sessions. */
export {readIdentifiedClochesSession,saveIdentifiedClochesSession,saveClochesPayload} from './cloches-session.ts';
export {readIdentifiedExpeditionSave,readIdentifiedDentSave,readIdentifiedMassifChantierSave,saveIdentifiedExpedition,saveExpeditionPayload,identityOf,sameIdentity} from './expedition-save.ts';
