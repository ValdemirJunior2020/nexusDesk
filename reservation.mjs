import {randomUUID,createHash} from 'node:crypto';
export const reasons=['Room not found','Wrong hotel — customer','Wrong hotel — agent','Cancellation request','Hotel partial waiver — verbal','Hotel partial waiver — written','Hotel full waiver — verbal','Hotel full waiver — written','Hotel refund denial','Supplier refund approval','Supplier refund denial','Premium support','Early or late checkout','Reservation change','Hotel payment','Refund missing','Reservation confirmation','Occupancy','Property quality','Dispute','Folio request','Receipt request','Fraud review','Duplicate charge','Price review','Name change','Voucher issue','Internal receipt','Failed cancellation'];
export const reservations=[{reference:'H-DEMO-001',guest:'Demo Guest A',hotel:'Example Hotel North',checkIn:'2027-01-10',checkOut:'2027-01-12',supplier:'Example Supplier',policy:'Synthetic policy; verify eligibility before action',paymentStatus:'Unknown',estimatedRefund:null},{reference:'H-DEMO-002',guest:'Demo Guest B',hotel:'Example Hotel South',checkIn:'2027-02-01',checkOut:'2027-02-02',supplier:'Example Supplier',policy:'Synthetic policy; no actual refund authority',paymentStatus:'Unknown',estimatedRefund:null}];
const mapping={'Room not found':'Room not found','Failed cancellation':'Failed cancellation','Cancellation request':'Failed cancellation','Voucher issue':'Voucher issue','Refund missing':'Refund missing','Hotel payment':'Hotel payment','Reservation change':'Reservation change','Supplier refund denial':'Supplier denial'};
const required=(v,max)=>{if(typeof v!=='string'||!v.trim()||v.length>max)throw Error('Invalid required field');return v.trim()};
export function intake(db,b){
 const reference=required(b.reference,80),eventId=required(b.eventId,120),source=required(b.source,40),reason=required(b.reason,100),note=required(b.note,12000);
 if(!['human','ai','ivr','system'].includes(source))throw Error('Unknown event source');
 if(!(db.intakeReasons||reasons).includes(reason))throw Error('Unknown reason');
 const r=reservations.find(x=>x.reference===reference);if(!r)throw Error('Unknown demo reservation');
 const guest=required(b.guest,100),hotel=required(b.hotel,200),checkIn=required(b.checkIn,20),checkOut=required(b.checkOut,20);
 const verified=guest===r.guest&&hotel===r.hotel&&checkIn===r.checkIn&&checkOut===r.checkOut;
 const payload={reference,eventId,source,reason,note,guest,hotel,checkIn,checkOut,supplierReference:typeof b.supplierReference==='string'?b.supplierReference.slice(0,100):''};
 const hash=createHash('sha256').update(JSON.stringify(payload)).digest('hex');db.intakeEvents??=[];
 const previous=db.intakeEvents.find(e=>e.eventId===eventId);
 if(previous){if(previous.hash!==hash)throw Error('Event ID reused with different payload');return {...previous.result,replayed:true}}
 const category=mapping[reason]||'Other';
 const related=verified?db.tickets.filter(t=>t.reference===reference&&t.intake?.reason===reason&&t.intake?.verified===true).map(t=>({id:t.id,status:t.status,subject:t.subject})):[];
 const now=new Date().toISOString();
 const ticket={id:randomUUID(),reference:verified?reference:'',subject:verified?reason:'Identity verification required',category,owner:'',status:verified?'Open':'Escalated',contacts:1,due:'',evidence:verified?note:'Identity mismatch. Review quarantined event before associating reservation.',completed:[],messages:[],version:1,metadata:{channel:source,priority:reason==='Room not found'?'Urgent':'Normal'},intake:{reason,source,verified,supplierReference:verified?payload.supplierReference:'',related:related.map(t=>t.id)},history:[{at:now,status:verified?'Open':'Escalated',owner:'',event:'reservation intake'}]};
 db.tickets.unshift(ticket);const result={ticketId:ticket.id,verified,related,reviewRequired:!verified||related.length>0};
 db.intakeEvents.push({eventId,hash,payload,result,at:now});return result;
}
