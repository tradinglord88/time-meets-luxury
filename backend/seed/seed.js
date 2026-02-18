const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// Remove existing DB for clean seed
const dbPath = path.join(__dirname, '..', 'data', 'crm.db');
if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

const { getDb } = require('../config/database');
const db = getDb();

console.log('Seeding Time Meets Luxury CRM database...');

// ── Users ───
const users = [
  { username: 'admin', password: 'TMLuxury2026!', full_name: 'Alexander Hartwell', email: 'alex@timemeetsluxury.com', role: 'admin' },
  { username: 'manager', password: 'Manager2026!', full_name: 'Victoria Chen', email: 'victoria@timemeetsluxury.com', role: 'manager' },
  { username: 'staff', password: 'Staff2026!', full_name: 'James Morrison', email: 'james@timemeetsluxury.com', role: 'staff' }
];
const insertUser = db.prepare('INSERT INTO users (username, password_hash, full_name, email, role) VALUES (?,?,?,?,?)');
for (const u of users) {
  insertUser.run(u.username, bcrypt.hashSync(u.password, 10), u.full_name, u.email, u.role);
}
console.log(`  ✓ ${users.length} users created`);

// ── Clients ───
const clients = [
  { first_name:'Robert', last_name:'Kensington', email:'robert.k@gmail.com', phone:'604-555-0101', city:'Vancouver', province:'BC', postal_code:'V6B 1A1', vip_tier:'Platinum', total_spent:285000, total_transactions:8, preferred_brands:'Patek Philippe,Rolex', source:'Referral' },
  { first_name:'Margaret', last_name:'Wu', email:'m.wu@outlook.com', phone:'604-555-0102', city:'West Vancouver', province:'BC', postal_code:'V7T 1A1', vip_tier:'Platinum', total_spent:192000, total_transactions:5, preferred_brands:'Audemars Piguet,Cartier', source:'Website' },
  { first_name:'David', last_name:'Thornton', email:'david.t@proton.me', phone:'778-555-0103', city:'North Vancouver', province:'BC', postal_code:'V7L 1A1', vip_tier:'Gold', total_spent:145000, total_transactions:6, preferred_brands:'Rolex,Omega', source:'Walk-in' },
  { first_name:'Sarah', last_name:'Blackwell', email:'s.blackwell@icloud.com', phone:'604-555-0104', city:'Coquitlam', province:'BC', postal_code:'V3K 1A1', vip_tier:'Gold', total_spent:98000, total_transactions:4, preferred_brands:'Cartier,Rolex', source:'Instagram' },
  { first_name:'Michael', last_name:'Cheung', email:'m.cheung@gmail.com', phone:'778-555-0105', city:'Richmond', province:'BC', postal_code:'V6X 1A1', vip_tier:'Gold', total_spent:87500, total_transactions:3, preferred_brands:'Rolex,AP', source:'Referral' },
  { first_name:'Jennifer', last_name:'Park', email:'j.park@yahoo.com', phone:'604-555-0106', city:'Burnaby', province:'BC', postal_code:'V5H 1A1', vip_tier:'Silver', total_spent:62000, total_transactions:3, preferred_brands:'Omega,Tag Heuer', source:'Website' },
  { first_name:'William', last_name:'Fraser', email:'w.fraser@shaw.ca', phone:'250-555-0107', city:'Victoria', province:'BC', postal_code:'V8W 1A1', vip_tier:'Silver', total_spent:55000, total_transactions:2, preferred_brands:'IWC,Jaeger-LeCoultre', source:'Walk-in' },
  { first_name:'Emily', last_name:'Nakamura', email:'e.nakamura@gmail.com', phone:'604-555-0108', city:'Surrey', province:'BC', postal_code:'V3T 1A1', vip_tier:'Silver', total_spent:48000, total_transactions:2, preferred_brands:'Cartier,Omega', source:'Referral' },
  { first_name:'James', last_name:'O\'Brien', email:'j.obrien@outlook.com', phone:'778-555-0109', city:'New Westminster', province:'BC', postal_code:'V3M 1A1', vip_tier:'Silver', total_spent:41000, total_transactions:2, preferred_brands:'Rolex', source:'Instagram' },
  { first_name:'Lisa', last_name:'Patel', email:'l.patel@gmail.com', phone:'604-555-0110', city:'Port Moody', province:'BC', postal_code:'V3H 1A1', vip_tier:'Standard', total_spent:28500, total_transactions:1, preferred_brands:'Tag Heuer', source:'Website' },
  { first_name:'Andrew', last_name:'Kim', email:'a.kim@proton.me', phone:'778-555-0111', city:'Langley', province:'BC', postal_code:'V3A 1A1', vip_tier:'Standard', total_spent:22000, total_transactions:1, preferred_brands:'Omega', source:'Walk-in' },
  { first_name:'Catherine', last_name:'Douglas', email:'c.douglas@icloud.com', phone:'604-555-0112', city:'White Rock', province:'BC', postal_code:'V4B 1A1', vip_tier:'Standard', total_spent:18500, total_transactions:1, preferred_brands:'Cartier', source:'Referral' },
  { first_name:'Thomas', last_name:'Singh', email:'t.singh@gmail.com', phone:'778-555-0113', city:'Abbotsford', province:'BC', postal_code:'V2T 1A1', vip_tier:'Standard', total_spent:15000, total_transactions:1, preferred_brands:'Rolex', source:'Website' },
  { first_name:'Rachel', last_name:'Hoffman', email:'r.hoffman@shaw.ca', phone:'604-555-0114', city:'Vancouver', province:'BC', postal_code:'V6E 1A1', vip_tier:'Standard', total_spent:12000, total_transactions:1, preferred_brands:'Omega,Tag Heuer', source:'Walk-in' },
  { first_name:'Daniel', last_name:'Lee', email:'d.lee@outlook.com', phone:'778-555-0115', city:'Burnaby', province:'BC', postal_code:'V5C 1A1', vip_tier:'Standard', total_spent:9800, total_transactions:1, preferred_brands:'Seiko Grand', source:'Instagram' },
  { first_name:'Amanda', last_name:'Ross', email:'a.ross@gmail.com', phone:'604-555-0116', city:'North Vancouver', province:'BC', postal_code:'V7M 1A1', vip_tier:'Standard', total_spent:7500, total_transactions:1, preferred_brands:'Tag Heuer', source:'Website' },
  { first_name:'Steven', last_name:'Yamamoto', email:'s.yamamoto@proton.me', phone:'778-555-0117', city:'Coquitlam', province:'BC', postal_code:'V3J 1A1', vip_tier:'Standard', total_spent:0, total_transactions:0, preferred_brands:'Rolex', source:'Walk-in' },
  { first_name:'Nicole', last_name:'Bernard', email:'n.bernard@icloud.com', phone:'604-555-0118', city:'Vancouver', province:'BC', postal_code:'V6Z 1A1', vip_tier:'Standard', total_spent:0, total_transactions:0, preferred_brands:'Cartier,Chanel', source:'Instagram' }
];
const insertClient = db.prepare(`INSERT INTO clients (first_name, last_name, email, phone, city, province, postal_code, vip_tier, total_spent, total_transactions, preferred_brands, source, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,datetime('now',?))`);
clients.forEach((c, i) => {
  const daysAgo = `-${180 - i * 10} days`;
  insertClient.run(c.first_name, c.last_name, c.email, c.phone, c.city, c.province, c.postal_code, c.vip_tier, c.total_spent, c.total_transactions, c.preferred_brands, c.source, daysAgo);
});
console.log(`  ✓ ${clients.length} clients created`);

// ── Watches ───
const watches = [
  { brand:'Rolex', model:'Submariner Date', reference_number:'126610LN', serial_number:'3X7K9201', year:2023, condition:'Excellent', status:'In Stock', cost_price:11500, selling_price:14500, dial_color:'Black', case_material:'Oystersteel', case_size:'41mm', movement:'Automatic Cal. 3235', bracelet:'Oyster', box_papers:'Full Set' },
  { brand:'Rolex', model:'Daytona', reference_number:'116500LN', serial_number:'8M2R4567', year:2022, condition:'Excellent', status:'In Stock', cost_price:28000, selling_price:35000, dial_color:'White Panda', case_material:'Oystersteel', case_size:'40mm', movement:'Automatic Cal. 4130', bracelet:'Oyster', box_papers:'Full Set' },
  { brand:'Rolex', model:'GMT-Master II', reference_number:'126710BLRO', serial_number:'5N8L3412', year:2023, condition:'New', status:'In Stock', cost_price:15000, selling_price:19500, dial_color:'Black', case_material:'Oystersteel', case_size:'40mm', movement:'Automatic Cal. 3285', bracelet:'Jubilee', box_papers:'Full Set' },
  { brand:'Rolex', model:'DateJust 36', reference_number:'126234', serial_number:'2J6H8890', year:2021, condition:'Very Good', status:'Sold', cost_price:7500, selling_price:9800, dial_color:'Blue Fluted', case_material:'Oystersteel/White Gold', case_size:'36mm', movement:'Automatic Cal. 3235', bracelet:'Jubilee', box_papers:'Box Only' },
  { brand:'Patek Philippe', model:'Nautilus', reference_number:'5711/1A-010', serial_number:'6P4Q7823', year:2020, condition:'Excellent', status:'Sold', cost_price:95000, selling_price:125000, dial_color:'Blue', case_material:'Stainless Steel', case_size:'40mm', movement:'Automatic Cal. 26-330 S C', bracelet:'Integrated Steel', box_papers:'Full Set' },
  { brand:'Patek Philippe', model:'Aquanaut', reference_number:'5167A-001', serial_number:'9R1T5634', year:2022, condition:'Excellent', status:'In Stock', cost_price:38000, selling_price:48000, dial_color:'Brown', case_material:'Stainless Steel', case_size:'40mm', movement:'Automatic Cal. 324 S C', bracelet:'Composite', box_papers:'Full Set' },
  { brand:'Patek Philippe', model:'Calatrava', reference_number:'5227G-010', serial_number:'1S3U8967', year:2021, condition:'Excellent', status:'In Stock', cost_price:28000, selling_price:35500, dial_color:'White', case_material:'18K White Gold', case_size:'39mm', movement:'Automatic Cal. 324 SC', bracelet:'Leather', box_papers:'Full Set' },
  { brand:'Audemars Piguet', model:'Royal Oak', reference_number:'15500ST.OO.1220ST.01', serial_number:'4A7B2345', year:2022, condition:'Excellent', status:'In Stock', cost_price:42000, selling_price:55000, dial_color:'Blue', case_material:'Stainless Steel', case_size:'41mm', movement:'Automatic Cal. 4302', bracelet:'Integrated Steel', box_papers:'Full Set' },
  { brand:'Audemars Piguet', model:'Royal Oak Offshore', reference_number:'26470ST.OO.A027CA.01', serial_number:'7C9D6789', year:2021, condition:'Very Good', status:'In Stock', cost_price:32000, selling_price:42000, dial_color:'Black', case_material:'Stainless Steel', case_size:'42mm', movement:'Automatic Cal. 3126/3840', bracelet:'Rubber', box_papers:'Papers Only' },
  { brand:'Omega', model:'Speedmaster Moonwatch', reference_number:'310.30.42.50.01.001', serial_number:'8E1F0123', year:2023, condition:'New', status:'In Stock', cost_price:5500, selling_price:7200, dial_color:'Black', case_material:'Stainless Steel', case_size:'42mm', movement:'Manual Cal. 3861', bracelet:'Steel', box_papers:'Full Set' },
  { brand:'Omega', model:'Seamaster 300M', reference_number:'210.30.42.20.03.001', serial_number:'3G5H4567', year:2023, condition:'New', status:'In Stock', cost_price:4800, selling_price:6100, dial_color:'Blue', case_material:'Stainless Steel', case_size:'42mm', movement:'Automatic Cal. 8800', bracelet:'Steel', box_papers:'Full Set' },
  { brand:'Omega', model:'Constellation', reference_number:'131.10.39.20.02.001', serial_number:'6I7J8901', year:2022, condition:'Excellent', status:'Sold', cost_price:4200, selling_price:5400, dial_color:'Silver', case_material:'Stainless Steel', case_size:'39mm', movement:'Automatic Cal. 8800', bracelet:'Steel', box_papers:'Full Set' },
  { brand:'Cartier', model:'Santos de Cartier', reference_number:'WSSA0018', serial_number:'9K1L2345', year:2023, condition:'New', status:'In Stock', cost_price:5800, selling_price:7800, dial_color:'White', case_material:'Stainless Steel', case_size:'39.8mm', movement:'Automatic Cal. 1847 MC', bracelet:'Steel/Leather', box_papers:'Full Set' },
  { brand:'Cartier', model:'Tank Francaise', reference_number:'WSTA0065', serial_number:'2M3N6789', year:2023, condition:'New', status:'In Stock', cost_price:3200, selling_price:4200, dial_color:'Silver', case_material:'Stainless Steel', case_size:'32x27mm', movement:'Quartz', bracelet:'Steel', box_papers:'Full Set' },
  { brand:'Cartier', model:'Ballon Bleu', reference_number:'WSBB0025', serial_number:'5O7P0123', year:2022, condition:'Excellent', status:'Sold', cost_price:4500, selling_price:5800, dial_color:'Blue', case_material:'Stainless Steel', case_size:'36mm', movement:'Automatic', bracelet:'Steel', box_papers:'Box Only' },
  { brand:'IWC', model:'Portugieser Chronograph', reference_number:'IW371605', serial_number:'8Q9R4567', year:2023, condition:'New', status:'In Stock', cost_price:6800, selling_price:8900, dial_color:'Blue', case_material:'Stainless Steel', case_size:'41mm', movement:'Automatic Cal. 69355', bracelet:'Leather', box_papers:'Full Set' },
  { brand:'IWC', model:'Pilot Mark XX', reference_number:'IW328203', serial_number:'1S2T8901', year:2023, condition:'New', status:'In Stock', cost_price:4200, selling_price:5500, dial_color:'Black', case_material:'Stainless Steel', case_size:'40mm', movement:'Automatic Cal. 32111', bracelet:'Leather', box_papers:'Full Set' },
  { brand:'Jaeger-LeCoultre', model:'Reverso Classic', reference_number:'Q3858522', serial_number:'4U5V2345', year:2022, condition:'Excellent', status:'In Stock', cost_price:7200, selling_price:9200, dial_color:'Silver', case_material:'Stainless Steel', case_size:'45.6x27.4mm', movement:'Manual Cal. 822/2', bracelet:'Leather', box_papers:'Full Set' },
  { brand:'Jaeger-LeCoultre', model:'Master Ultra Thin Moon', reference_number:'Q1368420', serial_number:'7W8X6789', year:2021, condition:'Excellent', status:'Sold', cost_price:9500, selling_price:12000, dial_color:'Blue', case_material:'Stainless Steel', case_size:'39mm', movement:'Automatic Cal. 925/1', bracelet:'Leather', box_papers:'Full Set' },
  { brand:'Tag Heuer', model:'Carrera Chronograph', reference_number:'CBS2210.BA0882', serial_number:'0Y1Z0123', year:2023, condition:'New', status:'In Stock', cost_price:4500, selling_price:5800, dial_color:'Blue', case_material:'Stainless Steel', case_size:'42mm', movement:'Automatic Cal. Heuer 02', bracelet:'Steel', box_papers:'Full Set' },
  { brand:'Tag Heuer', model:'Monaco', reference_number:'CBL2111.BA0644', serial_number:'3A4B4567', year:2022, condition:'Excellent', status:'In Stock', cost_price:5200, selling_price:6800, dial_color:'Blue', case_material:'Stainless Steel', case_size:'39mm', movement:'Automatic Cal. Heuer 02', bracelet:'Steel', box_papers:'Full Set' },
  { brand:'Rolex', model:'Explorer I', reference_number:'124270', serial_number:'6C7D8901', year:2023, condition:'New', status:'Reserved', cost_price:7800, selling_price:10200, dial_color:'Black', case_material:'Oystersteel', case_size:'36mm', movement:'Automatic Cal. 3230', bracelet:'Oyster', box_papers:'Full Set' },
  { brand:'Rolex', model:'Sky-Dweller', reference_number:'336935', serial_number:'9E0F2345', year:2023, condition:'New', status:'In Stock', cost_price:42000, selling_price:52000, dial_color:'Champagne', case_material:'18K Yellow Gold/Oystersteel', case_size:'42mm', movement:'Automatic Cal. 9001', bracelet:'Oyster', box_papers:'Full Set' },
  { brand:'Patek Philippe', model:'Annual Calendar', reference_number:'5205G-013', serial_number:'2G3H6789', year:2022, condition:'Excellent', status:'On Consignment', cost_price:0, selling_price:68000, dial_color:'Blue', case_material:'18K White Gold', case_size:'40mm', movement:'Automatic Cal. 324 S QA LU', bracelet:'Leather', box_papers:'Full Set' },
  { brand:'Audemars Piguet', model:'Royal Oak Perpetual Calendar', reference_number:'26574ST.OO.1220ST.01', serial_number:'5I6J0123', year:2021, condition:'Excellent', status:'In Stock', cost_price:125000, selling_price:165000, dial_color:'Blue', case_material:'Stainless Steel', case_size:'41mm', movement:'Automatic Cal. 5134', bracelet:'Integrated Steel', box_papers:'Full Set' },
  { brand:'Omega', model:'Planet Ocean 600M', reference_number:'215.30.44.21.01.001', serial_number:'8K9L4567', year:2022, condition:'Very Good', status:'In Service', cost_price:5000, selling_price:6500, dial_color:'Black', case_material:'Stainless Steel', case_size:'43.5mm', movement:'Automatic Cal. 8900', bracelet:'Steel', box_papers:'Papers Only' },
  { brand:'Cartier', model:'Panthere', reference_number:'WSPN0007', serial_number:'1M2N8901', year:2023, condition:'New', status:'In Stock', cost_price:3500, selling_price:4500, dial_color:'Silver', case_material:'Stainless Steel', case_size:'27x37mm', movement:'Quartz', bracelet:'Steel', box_papers:'Full Set' },
  { brand:'Rolex', model:'Day-Date 40', reference_number:'228235', serial_number:'4O5P2345', year:2022, condition:'Excellent', status:'In Stock', cost_price:38000, selling_price:48500, dial_color:'Olive Green', case_material:'18K Everose Gold', case_size:'40mm', movement:'Automatic Cal. 3255', bracelet:'President', box_papers:'Full Set' }
];
const insertWatch = db.prepare(`INSERT INTO watches (brand, model, reference_number, serial_number, year, condition, status, cost_price, selling_price, dial_color, case_material, case_size, movement, bracelet, box_papers, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now',?))`);
watches.forEach((w, i) => {
  const daysAgo = `-${160 - i * 5} days`;
  insertWatch.run(w.brand, w.model, w.reference_number, w.serial_number, w.year, w.condition, w.status, w.cost_price, w.selling_price, w.dial_color, w.case_material, w.case_size, w.movement, w.bracelet, w.box_papers, daysAgo);
});
console.log(`  ✓ ${watches.length} watches created`);

// ── Transactions ───
const transactions = [
  { type:'Sale', status:'Completed', client_id:1, watch_id:5, amount:125000, cost:95000, profit:30000, payment_method:'Wire Transfer', daysAgo:150 },
  { type:'Sale', status:'Completed', client_id:1, watch_id:4, amount:9800, cost:7500, profit:2300, payment_method:'Credit Card', daysAgo:130 },
  { type:'Sale', status:'Completed', client_id:2, watch_id:15, amount:5800, cost:4500, profit:1300, payment_method:'Wire Transfer', daysAgo:120 },
  { type:'Purchase', status:'Completed', client_id:3, watch_id:9, amount:32000, cost:0, profit:0, payment_method:'Wire Transfer', daysAgo:115 },
  { type:'Sale', status:'Completed', client_id:2, watch_id:19, amount:12000, cost:9500, profit:2500, payment_method:'Wire Transfer', daysAgo:105 },
  { type:'Sale', status:'Completed', client_id:3, watch_id:12, amount:5400, cost:4200, profit:1200, payment_method:'Credit Card', daysAgo:95 },
  { type:'Sale', status:'Completed', client_id:4, watch_id:14, amount:4200, cost:3200, profit:1000, payment_method:'E-Transfer', daysAgo:85 },
  { type:'Trade', status:'Completed', client_id:5, watch_id:null, amount:45000, cost:38000, profit:7000, payment_method:'Trade + Cash', daysAgo:75 },
  { type:'Sale', status:'Completed', client_id:6, watch_id:20, amount:5800, cost:4500, profit:1300, payment_method:'Credit Card', daysAgo:65 },
  { type:'Consignment', status:'Completed', client_id:7, watch_id:24, amount:68000, cost:0, profit:6800, payment_method:'Wire Transfer', daysAgo:55 },
  { type:'Sale', status:'Completed', client_id:8, watch_id:18, amount:9200, cost:7200, profit:2000, payment_method:'E-Transfer', daysAgo:50 },
  { type:'Sale', status:'Completed', client_id:9, watch_id:17, amount:5500, cost:4200, profit:1300, payment_method:'Credit Card', daysAgo:45 },
  { type:'Purchase', status:'Completed', client_id:10, watch_id:21, amount:5200, cost:0, profit:0, payment_method:'Cash', daysAgo:40 },
  { type:'Sale', status:'Completed', client_id:10, watch_id:13, amount:7800, cost:5800, profit:2000, payment_method:'E-Transfer', daysAgo:35 },
  { type:'Sale', status:'Completed', client_id:11, watch_id:10, amount:7200, cost:5500, profit:1700, payment_method:'Credit Card', daysAgo:30 },
  { type:'Sale', status:'Completed', client_id:12, watch_id:14, amount:4200, cost:3200, profit:1000, payment_method:'E-Transfer', daysAgo:25 },
  { type:'Sale', status:'Completed', client_id:13, watch_id:11, amount:6100, cost:4800, profit:1300, payment_method:'Cash', daysAgo:20 },
  { type:'Purchase', status:'Completed', client_id:14, watch_id:26, amount:5000, cost:0, profit:0, payment_method:'Cash', daysAgo:18 },
  { type:'Sale', status:'Completed', client_id:15, watch_id:null, amount:3500, cost:2800, profit:700, payment_method:'Credit Card', daysAgo:12 },
  { type:'Sale', status:'Pending', client_id:1, watch_id:23, amount:52000, cost:42000, profit:10000, payment_method:'Wire Transfer', daysAgo:5 },
  { type:'Sale', status:'Pending', client_id:2, watch_id:8, amount:55000, cost:42000, profit:13000, payment_method:'Wire Transfer', daysAgo:3 },
  { type:'Consignment', status:'Pending', client_id:3, watch_id:25, amount:165000, cost:0, profit:16500, payment_method:'Wire Transfer', daysAgo:1 }
];
const insertTxn = db.prepare(`INSERT INTO transactions (type, status, client_id, watch_id, amount, cost, profit, payment_method, created_by, completed_at, created_at) VALUES (?,?,?,?,?,?,?,?,1,?,datetime('now',?))`);
transactions.forEach(t => {
  const daysStr = `-${t.daysAgo} days`;
  const completedAt = t.status === 'Completed' ? new Date(Date.now() - t.daysAgo * 86400000).toISOString().replace('T',' ').substring(0,19) : null;
  insertTxn.run(t.type, t.status, t.client_id, t.watch_id, t.amount, t.cost, t.profit, t.payment_method, completedAt, daysStr);
});
console.log(`  ✓ ${transactions.length} transactions created`);

// ── Appointments ───
const appointments = [
  { client_id:1, user_id:1, title:'Annual portfolio review', type:'Consultation', daysOffset:-30, time:'10:00', duration:60, status:'Completed' },
  { client_id:2, user_id:2, title:'View new AP arrivals', type:'Viewing', daysOffset:-20, time:'14:00', duration:45, status:'Completed' },
  { client_id:4, user_id:1, title:'Cartier bracelet sizing', type:'Service', daysOffset:-15, time:'11:00', duration:30, status:'Completed' },
  { client_id:6, user_id:3, title:'Watch appraisal - Omega', type:'Appraisal', daysOffset:-10, time:'15:00', duration:30, status:'Completed' },
  { client_id:9, user_id:2, title:'Discuss trade options', type:'Consultation', daysOffset:-5, time:'13:00', duration:45, status:'Completed' },
  { client_id:1, user_id:1, title:'Sky-Dweller final viewing', type:'Viewing', daysOffset:2, time:'10:00', duration:60, status:'Scheduled' },
  { client_id:3, user_id:1, title:'AP Perpetual Calendar viewing', type:'Viewing', daysOffset:4, time:'14:00', duration:45, status:'Scheduled' },
  { client_id:5, user_id:2, title:'New collection preview', type:'Consultation', daysOffset:7, time:'11:00', duration:60, status:'Scheduled' },
  { client_id:7, user_id:3, title:'JLC service pickup', type:'Service', daysOffset:10, time:'15:00', duration:30, status:'Scheduled' },
  { client_id:17, user_id:1, title:'First consultation', type:'Consultation', daysOffset:12, time:'10:30', duration:45, status:'Scheduled' },
  { client_id:18, user_id:2, title:'Cartier collection viewing', type:'Viewing', daysOffset:14, time:'13:00', duration:60, status:'Scheduled' },
  { client_id:2, user_id:1, title:'Private auction preview', type:'Consultation', daysOffset:21, time:'11:00', duration:90, status:'Scheduled' }
];
const insertApt = db.prepare(`INSERT INTO appointments (client_id, user_id, title, type, date, time, duration, status) VALUES (?,?,?,?,date('now',?),?,?,?)`);
appointments.forEach(a => {
  insertApt.run(a.client_id, a.user_id, a.title, a.type, `${a.daysOffset} days`, a.time, a.duration, a.status);
});
console.log(`  ✓ ${appointments.length} appointments created`);

// ── Client Notes ───
const noteTypes = ['call','email','meeting','note'];
const noteContents = [
  { client_id:1, type:'meeting', content:'Met at the store for annual portfolio discussion. Interested in expanding Patek Philippe collection. Mentioned budget of $100K+ for next acquisition.' },
  { client_id:1, type:'call', content:'Called to confirm Sky-Dweller interest. Wants to see it in person before committing. Scheduled viewing for next week.' },
  { client_id:1, type:'email', content:'Sent list of upcoming Patek Philippe pieces. Very interested in the Nautilus Travel Time.' },
  { client_id:2, type:'meeting', content:'Came in for AP viewing. Loved the Royal Oak Perpetual Calendar. Considering it as an anniversary gift.' },
  { client_id:2, type:'call', content:'Follow-up call about the AP. Still deciding. Mentioned husband also looking for a Cartier.' },
  { client_id:2, type:'email', content:'Sent invoice for the JLC Master Ultra Thin Moon. Payment received via wire.' },
  { client_id:3, type:'meeting', content:'Walk-in visit. Browsed Rolex and Omega collections. Tried on several pieces. Very knowledgeable about movements.' },
  { client_id:3, type:'note', content:'David mentioned he\'s interested in the AP Perpetual Calendar. His birthday is coming up in March — potential self-purchase.' },
  { client_id:3, type:'call', content:'Called to discuss consignment of his older Omega. Will bring it in next week for appraisal.' },
  { client_id:4, type:'meeting', content:'Came in with husband. Both tried on Cartier Santos models. She purchased the Tank Francaise on the spot.' },
  { client_id:4, type:'email', content:'Sent care instructions for the new Cartier. She was very appreciative and mentioned she\'d refer friends.' },
  { client_id:5, type:'meeting', content:'Brought in a Rolex Submariner for trade evaluation. Agreed on trade value plus cash for the GMT-Master II.' },
  { client_id:5, type:'call', content:'Called to check on GMT-Master II sizing. Needs a couple links removed. Will come by Saturday.' },
  { client_id:6, type:'email', content:'Sent updated inventory of Omega and Tag Heuer pieces. She\'s interested in the Speedmaster as a gift.' },
  { client_id:6, type:'meeting', content:'Purchased the Tag Heuer Carrera. Very happy with the condition and price. Asked about our service warranty.' },
  { client_id:7, type:'call', content:'Called from Victoria about the IWC Portugieser. Wants us to hold it until his visit next month.' },
  { client_id:7, type:'note', content:'William is a retired pilot — has strong interest in IWC and JLC pilot watches. Good candidate for IWC Big Pilot when available.' },
  { client_id:8, type:'meeting', content:'Referred by Sarah Blackwell. Looking for a Cartier or Omega for her wedding anniversary.' },
  { client_id:8, type:'email', content:'Sent photos of the JLC Reverso and Omega Constellation. She preferred the JLC and put down a deposit.' },
  { client_id:9, type:'call', content:'Inquired about trading his Rolex Datejust for something sportier. Suggested the Submariner or Explorer.' },
  { client_id:10, type:'meeting', content:'First visit. Brought in a Tag Heuer for appraisal and purchased the Cartier Santos on the same visit.' },
  { client_id:11, type:'email', content:'Sent Omega Speedmaster details after website inquiry. He came in two days later to purchase.' },
  { client_id:12, type:'note', content:'Catherine is looking for a Cartier Panthere as a birthday gift for her daughter. Budget around $5K.' },
  { client_id:13, type:'call', content:'Called about the Omega Seamaster listing. Drove from Abbotsford to see it. Purchased same day.' },
  { client_id:14, type:'meeting', content:'Walk-in with a vintage Omega Planet Ocean to sell. Fair condition, offered $5,000. She accepted.' },
  { client_id:15, type:'email', content:'Interested in Grand Seiko. We don\'t currently carry but offered to source one. Budget: $5-8K.' },
  { client_id:16, type:'note', content:'Amanda found us through the website. Interested in Tag Heuer for her son\'s graduation gift.' },
  { client_id:17, type:'call', content:'Steven called about Rolex availability. Explained our current Rolex inventory. Booked a consultation.' },
  { client_id:18, type:'email', content:'Nicole reached out via Instagram DM. Interested in Cartier and Chanel watches. Booked a viewing appointment.' },
  { client_id:1, type:'note', content:'VIP — always offer first look at new Patek and Rolex arrivals. Prefers morning appointments.' },
  { client_id:2, type:'note', content:'VIP — anniversary is in September. Always interested in AP and Cartier. Prefers afternoon appointments.' },
  { client_id:3, type:'note', content:'Very technical buyer. Appreciates detailed specs and movement information. Good candidate for complicated watches.' },
  { client_id:4, type:'note', content:'Referred Emily Nakamura and several other clients. Very social and active on Instagram. Consider for influencer partnership.' },
  { client_id:5, type:'note', content:'Collector focused on sports watches. Has expressed interest in vintage pieces. Monitor auction listings for him.' },
  { client_id:6, type:'note', content:'Gift buyer — purchases for husband and family members. Good candidate for holiday promotions.' }
];
const insertNote = db.prepare(`INSERT INTO client_notes (client_id, user_id, type, content, created_at) VALUES (?,?,?,?,datetime('now',?))`);
noteContents.forEach((n, i) => {
  const userId = (i % 3) + 1;
  const daysAgo = `-${120 - i * 3} days`;
  insertNote.run(n.client_id, userId, n.type, n.content, daysAgo);
});
console.log(`  ✓ ${noteContents.length} client notes created`);

// ── Contact Submissions ───
const contacts = [
  { first_name:'Alex', last_name:'Turner', email:'alex.turner@gmail.com', phone:'778-555-0201', interest:'buy', message:'I\'m looking for a Rolex Submariner in excellent condition. Budget around $15K. Do you have anything available?' },
  { first_name:'Sophie', last_name:'Martin', email:'sophie.m@outlook.com', phone:'604-555-0202', interest:'sell', message:'I have a vintage Omega Speedmaster (1969) that I\'d like to sell. It\'s been in the family for years. What would be the process?' },
  { first_name:'Derek', last_name:'Chang', email:'d.chang@proton.me', phone:null, interest:'appraisal', message:'I recently inherited a collection of watches and need them appraised. There are about 8 pieces including what I believe is a Patek Philippe.' },
  { first_name:'Maria', last_name:'Santos', email:'maria.santos@icloud.com', phone:'604-555-0204', interest:'repair', message:'My Cartier Tank needs a battery replacement and the crown seems loose. Is this something you can service?' },
  { first_name:'Ryan', last_name:'Peters', email:'ryan.p@gmail.com', phone:'778-555-0205', interest:'trade', message:'I want to trade my Omega Seamaster for a Rolex. What trade options do you offer? The Omega is in excellent condition with full set.' },
  { first_name:'Linda', last_name:'Zhao', email:'l.zhao@shaw.ca', phone:'604-555-0206', interest:'consignment', message:'I have a Patek Philippe Aquanaut that I\'d like to consign. What are your terms and commission rates?' }
];
const insertContact = db.prepare(`INSERT INTO contact_submissions (first_name, last_name, email, phone, interest, message, status, created_at) VALUES (?,?,?,?,?,?,?,datetime('now',?))`);
const contactStatuses = ['Read','Read','New','New','Responded','New'];
contacts.forEach((c, i) => {
  const daysAgo = `-${30 - i * 5} days`;
  insertContact.run(c.first_name, c.last_name, c.email, c.phone, c.interest, c.message, contactStatuses[i], daysAgo);
});
console.log(`  ✓ ${contacts.length} contact submissions created`);

// ── Transaction Audit Log ───
const auditEntries = [];
transactions.forEach((t, i) => {
  const txnId = i + 1;
  auditEntries.push({ transaction_id: txnId, action: 'Created', details: `${t.type} transaction created for $${t.amount.toLocaleString()}`, user_id: 1, daysAgo: t.daysAgo });
  if (t.status === 'Completed') {
    auditEntries.push({ transaction_id: txnId, action: 'Completed', details: 'Transaction marked as completed', user_id: 1, daysAgo: t.daysAgo - 1 });
  }
  if (i === 0) {
    auditEntries.push({ transaction_id: txnId, action: 'Updated', details: 'Payment method confirmed: Wire Transfer', user_id: 1, daysAgo: t.daysAgo - 0.5 });
  }
});
const insertAudit = db.prepare(`INSERT INTO transaction_log (transaction_id, action, details, user_id, created_at) VALUES (?,?,?,?,datetime('now',?))`);
auditEntries.forEach(a => {
  insertAudit.run(a.transaction_id, a.action, a.details, a.user_id, `-${a.daysAgo} days`);
});
console.log(`  ✓ ${auditEntries.length} audit log entries created`);

// ── Settings ───
db.prepare("INSERT INTO settings (key, value) VALUES ('business_name', 'Time Meets Luxury Watches Inc.')").run();
db.prepare("INSERT INTO settings (key, value) VALUES ('business_phone', '(604) 555-0100')").run();
db.prepare("INSERT INTO settings (key, value) VALUES ('business_email', 'info@timemeetsluxury.com')").run();
db.prepare("INSERT INTO settings (key, value) VALUES ('consignment_commission', '10')").run();
console.log('  ✓ Settings configured');

console.log('\n✅ Database seeded successfully!');
console.log('   Login: admin / TMLuxury2026!');
