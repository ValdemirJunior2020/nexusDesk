export const categories=['Room not found','Failed cancellation','Voucher issue','Refund missing','Hotel payment','Reservation change','Supplier denial','Email delivery','Supervisor callback','Other'];
export function assess(ticket,rules=[]){
 const matches=rules.filter(r=>r.category===ticket.category||r.category==='All');
 const missing=matches.flatMap(r=>r.checks.filter(c=>!ticket.completed?.includes(r.id+':'+c)).map(c=>({rule:r.id,check:c})));
 const alerts=[];
 if(ticket.contacts>1) alerts.push('Repeat contact: review prior actions and assign ownership.');
 if(!ticket.owner) alerts.push('Assign a case owner.');
 if(ticket.due && Date.parse(ticket.due)<Date.now() && ticket.status!=='Resolved') alerts.push('Follow-up overdue.');
 if(!matches.length) alerts.push('No approved policy loaded for this issue. Escalate for review.');
 if(!ticket.evidence?.trim()) alerts.push('Evidence missing; do not infer compliance.');
 return {matches,missing,alerts,canResolve:!!(matches.length&&ticket.owner&&ticket.evidence?.trim()&&!missing.length)};
}
