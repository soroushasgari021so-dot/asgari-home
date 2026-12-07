import React, { useEffect, useState } from 'react';
import { Building2, Calculator, LogIn, LogOut, Moon, Sun, X } from 'lucide-react';

const digits = value => String(value ?? '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
const num = value => { const n = Number(digits(value).replace(/[٬,\s]/g, '')); return Number.isFinite(n) && n >= 0 ? n : 0; };
const money = value => new Intl.NumberFormat('fa-IR').format(Math.round(value || 0));

export function CustomerTools() {
  const [deposit, setDeposit] = useState('300000000');
  const [rent, setRent] = useState('10000000');
  const [ratio, setRatio] = useState('30000000');
  const [landArea, setLandArea] = useState('200');
  const [landPrice, setLandPrice] = useState('30000000');
  const [buildArea, setBuildArea] = useState('600');
  const [buildCost, setBuildCost] = useState('18000000');
  const [salePrice, setSalePrice] = useState('45000000');
  const [ownerShare, setOwnerShare] = useState('45');
  const rentEquivalent = num(ratio) ? num(deposit) * 1000000 / num(ratio) : 0;
  const depositEquivalent = num(ratio) ? num(rent) * num(ratio) / 1000000 : 0;
  const gross = num(buildArea) * num(salePrice);
  const landValue = num(landArea) * num(landPrice);
  const costs = num(buildArea) * num(buildCost);
  const net = gross - costs - landValue;
  const ownerAmount = net * Math.min(100, num(ownerShare)) / 100;
  const field = (label, value, setter, hint) => <label className="tool-field">{label}<input type="text" inputMode="numeric" value={value} onChange={e => setter(e.target.value)}/>{hint && <small>{hint}</small>}</label>;
  return <section className="customer-tools" id="tools">
    <div className="section-heading"><div><span className="eyebrow">ابزارهای کاربردی مشتریان</span><h2>محاسبه و تصمیم‌گیری آسان‌تر</h2><p>ابزارهای اولیه برای برآورد هزینه‌ها و بررسی گزینه‌های ملکی</p></div></div>
    <div className="tools-grid">
      <article className="tool-card"><div className="tool-card-heading"><span className="tool-icon"><Calculator size={22}/></span><div><h3>تبدیل رهن و اجاره</h3><p>محاسبه معادل تقریبی رهن و اجاره با نرخ دلخواه</p></div></div>
        <div className="tool-fields">{field('مبلغ رهن (تومان)',deposit,setDeposit)}{field('اجاره ماهانه (تومان)',rent,setRent)}{field('مبلغ رهن معادل یک میلیون تومان اجاره ماهانه (تومان)',ratio,setRatio,'مثلاً نرخ ۳۰٬۰۰۰٬۰۰۰ یعنی هر یک میلیون تومان اجاره ماهانه معادل ۳۰ میلیون تومان رهن است.')}</div>
        <div className="tool-results"><div><small>اجاره معادل مبلغ رهن</small><strong>{money(rentEquivalent)} تومان در ماه</strong></div><div><small>رهن معادل اجاره واردشده</small><strong>{money(depositEquivalent)} تومان</strong></div></div>
        <p className="tool-disclaimer">این محاسبه صرفاً برآورد است؛ نرخ تبدیل در هر معامله ممکن است متفاوت باشد.</p>
      </article>
      <article className="tool-card"><div className="tool-card-heading"><span className="tool-icon"><Building2 size={22}/></span><div><h3>برآورد مشارکت در ساخت</h3><p>محاسبه اولیه ارزش فروش، هزینه ساخت و سهم طرفین</p></div></div>
        <div className="tool-fields">{field('مساحت زمین (مترمربع)',landArea,setLandArea)}{field('ارزش هر متر زمین (تومان)',landPrice,setLandPrice)}{field('زیربنای کل قابل ساخت (مترمربع)',buildArea,setBuildArea)}{field('هزینه ساخت هر متر (تومان)',buildCost,setBuildCost)}{field('قیمت فروش هر متر (تومان)',salePrice,setSalePrice)}{field('درصد سهم مالک از سود برآوردی',ownerShare,setOwnerShare)}</div>
        <div className="tool-results"><div><small>ارزش زمین</small><strong>{money(landValue)} تومان</strong></div><div><small>ارزش فروش برآوردی</small><strong>{money(gross)} تومان</strong></div><div><small>هزینه ساخت برآوردی</small><strong>{money(costs)} تومان</strong></div><div><small>سود/مازاد اولیه پس از کسر ارزش زمین</small><strong>{money(net)} تومان</strong></div><div><small>سهم مالک / سازنده از مازاد</small><strong>{money(ownerAmount)} / {money(net-ownerAmount)} تومان</strong></div></div>
        <p className="tool-disclaimer">برآورد ساده است و هزینه‌های عوارض، مجوز، مالیات، مشاعات، خواب سرمایه، تأمین مالی و جزئیات قرارداد را لحاظ نمی‌کند؛ جایگزین کارشناسی و قرارداد رسمی نیست.</p>
      </article>
    </div>
  </section>;
}

export function ThemeToggle({ theme, setTheme }) {
  return <button className="icon-button theme-toggle" onClick={() => setTheme(v => v === 'light' ? 'dark' : 'light')} aria-label="تغییر پوسته">{theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button>;
}

export function AdminLogin({ supabase, onClose, onLogin }) {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [busy,setBusy]=useState(false); const [message,setMessage]=useState('');
  async function submit(event) {
    event.preventDefault(); if (!supabase || busy) return; setBusy(true); setMessage('');
    const {data,error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
    if(error || !data.user){setMessage('ورود انجام نشد. ایمیل و رمز عبور را بررسی کنید.');setBusy(false);return;}
    const {data:membership,error:membershipError}=await supabase.from('admin_users').select('user_id').eq('user_id',data.user.id).maybeSingle();
    if(membershipError || !membership){await supabase.auth.signOut({scope:'local'});setMessage('این حساب دسترسی مدیریت وب‌سایت را ندارد. با مدیر اصلی تماس بگیرید.');setBusy(false);return;}
    onLogin(data.user); setBusy(false);
  }
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="admin-login-modal" role="dialog" aria-modal="true" aria-label="ورود مدیران">
    <button className="icon-button close-button" onClick={onClose} aria-label="بستن"><X/></button><span className="eyebrow">دسترسی محدود</span><h2>ورود مدیران ASGARI HOME</h2><p>ورود فقط برای حساب‌هایی امکان‌پذیر است که قبلاً توسط مدیر اصلی مجاز شده‌اند.</p>
    <form className="request-form" onSubmit={submit}><label>ایمیل مدیر<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com"/></label><label>رمز عبور<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="رمز عبور"/></label><button className="button button-primary full" disabled={busy}>{busy?'در حال بررسی…':'ورود امن مدیر'}<LogIn size={16}/></button>{message&&<div className="form-message" role="alert">{message}</div>}</form>
  </section></div>;
}

export function AdminDashboard({ supabase, user, onClose, onLogout }) {
  const [requests,setRequests]=useState([]); const [listings,setListings]=useState([]); const [owners,setOwners]=useState([]); const [loading,setLoading]=useState(true); const [message,setMessage]=useState(''); const [tab,setTab]=useState('requests'); const [refresh,setRefresh]=useState(0);
  useEffect(()=>{let active=true;async function load(){setLoading(true);setMessage('');const [r,l,o,locations]=await Promise.all([supabase.from('property_requests').select('id,customer_name,phone,request_type,status,property_type,area,deposit_amount,monthly_rent,applicant_role,details,latitude,longitude,created_at,budget,floor_number,parking_status,elevator_status,storage_status').order('created_at',{ascending:false}).limit(100),supabase.from('public_listings').select('id,title,is_published,neighborhood,file_code,owner_id').order('created_at',{ascending:false}).limit(100),supabase.from('owners').select('id,full_name,phone,notes').order('created_at',{ascending:false}).limit(200),supabase.from('admin_property_locations').select('listing_id,latitude,longitude,full_address')]);if(!active)return;if(r.error||l.error||o.error||locations.error)setMessage('دریافت بخشی از اطلاعات ممکن نشد؛ سطح دسترسی مدیر را بررسی کنید.');const locationsByListing=new Map((locations.data||[]).map(location=>[location.listing_id,location]));setRequests(r.data||[]);setListings((l.data||[]).map(item=>({...item,...(locationsByListing.get(item.id)||{})})));setOwners(o.data||[]);setLoading(false);}load();return()=>{active=false};},[refresh,supabase]);
  async function updateStatus(id,status){const {error}=await supabase.from('property_requests').update({status}).eq('id',id);if(error)setMessage('تغییر وضعیت درخواست انجام نشد.');else setRequests(items=>items.map(item=>item.id===id?{...item,status}:item));}
  const ownerById=new Map(owners.map(owner=>[owner.id,owner]));
  return <div className="modal-backdrop admin-backdrop"><section className="admin-dashboard" role="dialog" aria-modal="true" aria-label="پنل مدیریت">
    <header className="admin-dashboard-header"><div><span className="eyebrow">پنل مدیریت</span><h2>مدیریت ASGARI HOME</h2><small>{user.email}</small></div><div className="admin-actions"><button className="button button-light" onClick={()=>setRefresh(v=>v+1)}>بروزرسانی</button><button className="button button-outline" onClick={onLogout}><LogOut size={15}/> خروج</button><button className="icon-button" onClick={onClose} aria-label="بستن"><X/></button></div></header>
    <div className="admin-tabs"><button className={tab==='requests'?'active':''} onClick={()=>setTab('requests')}>درخواست‌ها ({requests.length})</button><button className={tab==='listings'?'active':''} onClick={()=>setTab('listings')}>فایل‌ها ({listings.length})</button><button className={tab==='owners'?'active':''} onClick={()=>setTab('owners')}>مالکین ({owners.length})</button></div>
    {loading?<div className="empty-state">در حال دریافت اطلاعات مدیریتی…</div>:<div className="admin-content">
      {tab==='requests'&&(requests.length?requests.map(item=><article className="admin-record" key={item.id}><div className="admin-record-title"><strong>{item.customer_name||'بدون نام'} · {item.request_type}</strong><span>{item.status||'جدید'}</span></div><p>{item.phone} · {item.property_type||'نوع ملک نامشخص'} · {item.area?item.area+' متر':'متراژ نامشخص'}</p><p>متقاضی: {item.applicant_role||'—'} · رهن: {money(item.deposit_amount)} · اجاره: {money(item.monthly_rent)}</p>{item.details&&<p>{item.details}</p>}{item.latitude!=null&&item.longitude!=null&&<a target="_blank" rel="noreferrer" href={'https://www.google.com/maps?q='+item.latitude+','+item.longitude}>مشاهده موقعیت دقیق درخواست</a>}<div className="admin-record-actions"><a href={'tel:'+item.phone}>تماس با متقاضی</a><select aria-label="وضعیت درخواست" value={item.status||'جدید'} onChange={e=>updateStatus(item.id,e.target.value)}><option>جدید</option><option>در حال پیگیری</option><option>انجام شد</option><option>رد شد</option></select></div></article>):<div className="empty-state">درخواستی ثبت نشده است.</div>)}
      {tab==='listings'&&(listings.length?listings.map(item=>{const owner=ownerById.get(item.owner_id);return <article className="admin-record" key={item.id}><div className="admin-record-title"><strong>{item.title||'فایل بدون عنوان'}</strong><span>{item.is_published?'منتشرشده':'پیش‌نویس'}</span></div><p>{item.neighborhood||'محله ثبت نشده'} · {item.file_code||'بدون کد فایل'} · {item.full_address||'نشانی دقیق ثبت نشده'}</p><p>مختصات دقیق: {item.latitude??'—'} ، {item.longitude??'—'}</p>{owner&&<p>مالک: {owner.full_name} · {owner.phone} {owner.notes||''}</p>}{owner?.phone&&<a href={'tel:'+owner.phone}>تماس با مالک</a>}</article>;}):<div className="empty-state">فایلی ثبت نشده است.</div>)}
      {tab==='owners'&&(owners.length?owners.map(owner=><article className="admin-record" key={owner.id}><div className="admin-record-title"><strong>{owner.full_name}</strong><a href={'tel:'+owner.phone}>تماس {owner.phone}</a></div>{owner.notes&&<p>{owner.notes}</p>}</article>):<div className="empty-state">اطلاعات مالکین در دسترس نیست.</div>)}
    </div>}{message&&<div className="form-message">{message}</div>}
  </section></div>;
}
