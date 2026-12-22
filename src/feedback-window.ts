export type FeedbackEntry={text:string;ok:boolean};
/** Minimum comfortable read time, plus a reading margin for longer messages. */
export function feedbackDuration(message:string):number{
  const words=message.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(18_000,Math.max(9_000,2_500+words*500));
}
export function rememberFeedback(previous:readonly FeedbackEntry[],text:string,ok:boolean):FeedbackEntry[]{
  if(!text.trim())return [...previous];
  if(previous[0]?.text===text&&previous[0]?.ok===ok)return [...previous];
  return [{text,ok},...previous].slice(0,8);
}
