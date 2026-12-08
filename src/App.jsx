import { useEffect, useMemo, useState } from 'react';
import { Building2, Calculator, CheckCircle2, FileText, Phone, Plus, Printer, Trash2, UserRound, Wallet } from 'lucide-react';
import './styles.css';

const defaultSettings = {
  company: 'আব্বাস আলী এন্টারপ্রাইজ',
  building: 'আক্কাস আলী মার্কেট',
  address: 'বাড়ী নং ৪৬, বামনারটেক মেইন রোড, তুরাগ, ঢাকা ১৭১১',
  phone1: '01914219868',
  phone2: '01728822448',
};
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const blankForm = () => ({
  room: '', name: '', mobile: '', occupation: '', currentAddress: '', permanentAddress: '', nid: '', familyNumber: '',
  members: '', memberDocuments: '', relativePhone: '', month: 'January', year: '2026', date: '', rent: '', advance: '', previousDue: '',
  meter: '', previousUnit: '', currentUnit: '', electricityRate: '', electricityDue: '', electricityAdvance: '', gas: '', service: '', waste: '', paid: '', notes: '',
});
const readStorage = (key, fallback) => {
  try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) : fallback; } catch { return fallback; }
};
const amount = (value) => Math.max(0, Number(value) || 0);
const toBanglaDigits = (value) => String(value).replace(/[0-9]/g, (digit) => '০১২৩৪৫৬৭৮৯'[Number(digit)]);
const localToIntl = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.startsWith('0') ? `88${digits}` : digits;
};
const hotlineNumbers = [
  ['৯৯৯', 'জাতীয় জরুরি সেবা — পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্স'],
  ['৩৩৩', 'জাতীয় তথ্য ও সেবা হটলাইন'], ['১০৬', 'দুর্নীতি দমন কমিশন (দুদক)'],
  ['১০৯', 'নারী ও শিশু নির্যাতন প্রতিরোধ হেল্পলাইন'], ['১০৯৮', 'শিশু সহায়তা হটলাইন'],
  ['১৬২৬৩', 'স্বাস্থ্য বাতায়ন ও সরকারি অ্যাম্বুলেন্স সেবা'], ['১০৯০', 'দুর্যোগের পূর্বাভাস ও বার্তা'],
  ['১৬৪৩০', 'সরকারি আইনি সহায়তা'], ['১০৫', 'জাতীয় পরিচয়পত্র (NID) সেবা'],
];

export default function App() {
  const [settings, setSettings] = useState(() => readStorage('ae-settings', defaultSettings));
  const [tenants, setTenants] = useState(() => readStorage('ae-tenants', []));
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [localPolice, setLocalPolice] = useState(() => readStorage('ae-police', ''));
  const [localHospital, setLocalHospital] = useState(() => readStorage('ae-hospital', ''));
  const [ambulance, setAmbulance] = useState(() => readStorage('ae-ambulance', ''));

  useEffect(() => localStorage.setItem('ae-settings', JSON.stringify(settings)), [settings]);
  useEffect(() => localStorage.setItem('ae-tenants', JSON.stringify(tenants)), [tenants]);
  useEffect(() => localStorage.setItem('ae-police', JSON.stringify(localPolice)), [localPolice]);
  useEffect(() => localStorage.setItem('ae-hospital', JSON.stringify(localHospital)), [localHospital]);
  useEffect(() => localStorage.setItem('ae-ambulance', JSON.stringify(ambulance)), [ambulance]);

  const usedUnits = Math.max(0, amount(form.currentUnit) - amount(form.previousUnit));
  const electricBill = usedUnits * amount(form.electricityRate);
  const total = amount(form.rent) + amount(form.previousDue) + amount(form.electricityDue) + electricBill + amount(form.gas) + amount(form.service) + amount(form.waste);
  const balance = total - amount(form.advance) - amount(form.electricityAdvance) - amount(form.paid);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const savedRecords = useMemo(() => tenants, [tenants]);

  const saveTenant = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    const record = { ...form, usedUnits, electricBill, total, balance, id: editingId || (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`) };
    setTenants((current) => editingId ? current.map((item) => item.id === editingId ? record : item) : [record, ...current]);
    setForm(blankForm());
    setEditingId(null);
  };
  const editTenant = (tenant) => {
    setForm({ ...blankForm(), ...tenant });
    setEditingId(tenant.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const removeTenant = (id) => {
    if (window.confirm('এই ভাড়াটিয়ার হিসাবটি মুছে ফেলবেন?')) setTenants((current) => current.filter((item) => item.id !== id));
  };
  const callLink = (phone) => `tel:${String(phone || '').replace(/[^+\d]/g, '')}`;
  const whatsappLink = (phone) => `https://wa.me/${localToIntl(phone)}`;
  const Field = ({ label, value, onChange, type = 'text', placeholder = '', ...props }) => (
    <label className="field">{label}<input type={type} value={value ?? ''} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} {...props} /></label>
  );
  const MoneyField = ({ label, field }) => <Field label={label} type="number" min="0" value={form[field]} onChange={(value) => set(field, value)} />;

  return (
    <main>
      <section className="cover" aria-label="প্রতিষ্ঠানের পরিচিতি">
        <div className="cover-shade" />
        <div className="cover-content">
          <div className="cover-brand"><span className="cover-mark"><Building2 size={26} /></span><span>বিশ্বস্ত আবাসন ও ভাড়া ব্যবস্থাপনা</span></div>
          <h1>{settings.company}</h1>
          <p className="cover-address">{settings.address}</p>
          <div className="cover-phones"><a href={callLink(settings.phone1)}><Phone size={16} /> {toBanglaDigits(settings.phone1)}</a><a href={callLink(settings.phone2)}><Phone size={16} /> {toBanglaDigits(settings.phone2)}</a></div>
          <button className="cover-print" type="button" onClick={() => window.print()}><Printer size={17} /> প্রিন্ট / PDF</button>
        </div>
        <div className="cover-caption">আবাসন • নিরাপত্তা • সেবা</div>
      </section>

      <header className="topbar"><div className="brand"><div className="brand-icon"><Building2 /></div><div><strong>{settings.company}</strong><span>{settings.building} · {settings.address}</span></div></div><div className="phones"><a href={callLink(settings.phone1)}>{toBanglaDigits(settings.phone1)}</a><a href={callLink(settings.phone2)}>{toBanglaDigits(settings.phone2)}</a></div></header>

      <div className="shell">
        <section className="form-card">
          <div className="section-title"><div><UserRound /><b>{editingId ? 'ভাড়াটিয়ার তথ্য সম্পাদনা' : 'ভাড়াটিয়ার তথ্য'}</b></div><span>নতুন ভাড়া হিসাব</span></div>
          <form onSubmit={saveTenant}>
            <div className="grid-3">
              <Field label="রুম / ফ্ল্যাট নাম্বার" value={form.room} onChange={(value) => set('room', value)} placeholder="যেমন: ২য় তলা, 3A" />
              <Field label="ভাড়াটিয়ার নাম *" value={form.name} onChange={(value) => set('name', value)} placeholder="পূর্ণ নাম" required />
              <Field label="মোবাইল নাম্বার" value={form.mobile} onChange={(value) => set('mobile', value)} placeholder="01XXXXXXXXX" />
              <Field label="পেশা / কর্মস্থল" value={form.occupation} onChange={(value) => set('occupation', value)} />
              <Field label="বর্তমান ঠিকানা" value={form.currentAddress} onChange={(value) => set('currentAddress', value)} />
              <Field label="স্থায়ী ঠিকানা" value={form.permanentAddress} onChange={(value) => set('permanentAddress', value)} />
              <Field label="এনআইডি নাম্বার" value={form.nid} onChange={(value) => set('nid', value)} />
              <Field label="ফ্যামিলি নাম্বার / যোগাযোগ" value={form.familyNumber} onChange={(value) => set('familyNumber', value)} />
              <Field label="পরিবারের সদস্য সংখ্যা" type="number" min="0" value={form.members} onChange={(value) => set('members', value)} />
              <Field label="সদস্যদের NID / জন্ম নিবন্ধন" value={form.memberDocuments} onChange={(value) => set('memberDocuments', value)} />
              <Field label="জরুরি আত্মীয়ের নাম ও নাম্বার" value={form.relativePhone} onChange={(value) => set('relativePhone', value)} />
            </div>

            <div className="section-title compact"><div><Calculator /><b>মাসিক ভাড়া ও বিলের হিসাব</b></div></div>
            <div className="grid-4">
              <label className="field">মাস<select value={form.month} onChange={(event) => set('month', event.target.value)}>{months.map((month) => <option key={month}>{month}</option>)}</select></label>
              <Field label="বছর" type="number" value={form.year} onChange={(value) => set('year', value)} />
              <Field label="তারিখ" type="date" value={form.date} onChange={(value) => set('date', value)} />
              <MoneyField label="মাসের ভাড়া (টাকা)" field="rent" />
              <MoneyField label="অ্যাডভান্স / অগ্রিম" field="advance" />
              <MoneyField label="পূর্বের বকেয়া" field="previousDue" />
              <Field label="মিটার নাম্বার" value={form.meter} onChange={(value) => set('meter', value)} />
              <MoneyField label="পূর্বের ইউনিট" field="previousUnit" />
              <MoneyField label="বর্তমান ইউনিট" field="currentUnit" />
              <MoneyField label="প্রতি ইউনিট বিদ্যুৎ বিল" field="electricityRate" />
              <MoneyField label="বিদ্যুৎ বিল বকেয়া" field="electricityDue" />
              <MoneyField label="বিদ্যুৎ বিল বাবদ অগ্রিম" field="electricityAdvance" />
              <MoneyField label="গ্যাস বিল বাবদ" field="gas" />
              <MoneyField label="সার্ভিস চার্জ বাবদ" field="service" />
              <MoneyField label="ময়লা বিল" field="waste" />
              <MoneyField label="এই মাসে পরিশোধ" field="paid" />
            </div>
            <div className="summary">
              <div><span>ব্যবহৃত ইউনিট</span><b>{toBanglaDigits(usedUnits)}</b></div>
              <div><span>হিসাবকৃত বিদ্যুৎ বিল</span><b>৳ {toBanglaDigits(electricBill)}</b></div>
              <div><span>সর্বমোট বিল</span><b>৳ {toBanglaDigits(total)}</b></div>
              <div className="balance"><span>বর্তমান বকেয়া</span><b>৳ {toBanglaDigits(balance)}</b></div>
            </div>
            <label className="field notes-field">বিশেষ নোট / মন্তব্য<textarea rows="5" value={form.notes} onChange={(event) => set('notes', event.target.value)} placeholder="এখানে বড় করে নোট লিখুন…" /></label>
            <div className="form-actions"><button className="primary" type="submit"><Plus size={18} /> {editingId ? 'পরিবর্তন সেভ করুন' : 'হিসাব সেভ করুন'}</button>{editingId && <button className="secondary" type="button" onClick={() => { setForm(blankForm()); setEditingId(null); }}>বাতিল</button>}</div>
          </form>
        </section>

        <aside>
          <section className="side-card emergency"><div className="section-title"><div><Phone /><b>জরুরি সেবা হেল্পলাইন</b></div></div>
            <p className="side-intro">কল করতে নাম্বারে চাপ দিন। WhatsApp-এ যোগাযোগের জন্য WhatsApp বাটন ব্যবহার করুন।</p>
            {[['01960195440', 'জরুরি সেবা'], [settings.phone1, 'প্রতিষ্ঠান'], [settings.phone2, 'প্রতিষ্ঠান']].map(([phone, title], index) => <div className="contact-row" key={`${phone}-${index}`}><div><strong>{title}</strong><span>{toBanglaDigits(phone)}</span></div><div className="contact-actions"><a href={callLink(phone)} aria-label={`${phone} কল করুন`}>কল</a><a href={whatsappLink(phone)} target="_blank" rel="noreferrer">WhatsApp</a></div></div>)}
            <p className="imo-note">IMO ব্যবহারের জন্য নাম্বারটি কপি করে IMO অ্যাপে খুঁজুন।</p>
          </section>
          <section className="side-card"><div className="section-title"><div><Building2 /><b>স্থানীয় জরুরি যোগাযোগ</b></div></div>
            <Field label="নিকটস্থ থানা নাম্বার" value={localPolice} onChange={setLocalPolice} placeholder="ফোন নাম্বার লিখুন" />
            <Field label="নিকটস্থ হাসপাতাল" value={localHospital} onChange={setLocalHospital} placeholder="হাসপাতালের নাম / নাম্বার" />
            <Field label="অ্যাম্বুলেন্স নাম্বার" value={ambulance} onChange={setAmbulance} placeholder="ফোন নাম্বার লিখুন" />
          </section>
          <section className="side-card hotline-card"><div className="section-title"><div><CheckCircle2 /><b>জাতীয় জরুরি হটলাইন</b></div></div><ul>{hotlineNumbers.map(([phone, description]) => <li key={phone}><a href={`tel:${phone}`}>{phone}</a><span>{description}</span></li>)}</ul></section>
          <section className="side-card settings-card"><div className="section-title"><div><FileText /><b>প্রতিষ্ঠানের তথ্য</b></div></div>
            <Field label="প্রতিষ্ঠানের নাম" value={settings.company} onChange={(value) => setSettings((current) => ({ ...current, company: value }))} />
            <Field label="বিল্ডিং / মার্কেট" value={settings.building} onChange={(value) => setSettings((current) => ({ ...current, building: value }))} />
            <Field label="ঠিকানা" value={settings.address} onChange={(value) => setSettings((current) => ({ ...current, address: value }))} />
            <Field label="যোগাযোগের নাম্বার ১" value={settings.phone1} onChange={(value) => setSettings((current) => ({ ...current, phone1: value }))} />
            <Field label="যোগাযোগের নাম্বার ২" value={settings.phone2} onChange={(value) => setSettings((current) => ({ ...current, phone2: value }))} />
          </section>
        </aside>
      </div>

      <section className="records"><div className="section-title"><div><Wallet /><b>সেভ করা ভাড়াটিয়া ও হিসাব</b></div><span>{toBanglaDigits(savedRecords.length)} জন ভাড়াটিয়া</span></div>
        {savedRecords.length === 0 ? <div className="empty">এখনও কোনো হিসাব সেভ করা হয়নি। উপরের ফর্ম পূরণ করে হিসাব সেভ করুন।</div> : <div className="record-list">{savedRecords.map((tenant) => <article className="record" key={tenant.id}>
          <div className="record-main"><div className="record-avatar"><UserRound /></div><div><h3>{tenant.name}</h3><p>রুম {tenant.room || '—'} · {tenant.month} {tenant.year} · {tenant.mobile || 'মোবাইল দেওয়া নেই'}</p><strong>বকেয়া: ৳ {toBanglaDigits(tenant.balance ?? 0)}</strong></div></div>
          <div className="record-actions"><button type="button" className="secondary" onClick={() => editTenant(tenant)}>সম্পাদনা</button>{tenant.mobile && <a className="secondary" href={`${whatsappLink(tenant.mobile)}?text=${encodeURIComponent(`প্রিয় ${tenant.name}, ${tenant.month} ${tenant.year} মাসের বকেয়া ৳ ${tenant.balance ?? 0}।`)}`} target="_blank" rel="noreferrer">WhatsApp</a>}<button type="button" className="delete" onClick={() => removeTenant(tenant.id)} aria-label="হিসাব মুছুন"><Trash2 size={17} /></button></div>
        </article>)}</div>}
      </section>
      <footer>© {toBanglaDigits(new Date().getFullYear())} {settings.company} <span>· ভাড়াটিয়া ও মাসিক হিসাব</span></footer>
    </main>
  );
}
