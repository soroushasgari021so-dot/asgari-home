import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { ArrowLeft, ArrowUpLeft, Building2, Calculator, ClipboardList, Download, Hammer, Home, LogIn, MapPin, MapPinned, Menu, Search, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { AdminDashboard, AdminLogin, CustomerTools, ThemeToggle } from './customer-tools.jsx';
import { CircleMarker, MapContainer, Popup, TileLayer, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './styles.css';

const configuredSupabaseUrl = import.meta.env.VITE_SUPABASE_URL;
// Accept either the project root URL or a URL that accidentally includes the REST path.
// supabase-js appends /rest/v1 itself, so remove any duplicated REST suffix here.
const supabaseUrl = configuredSupabaseUrl?.trim().replace(/\/+$/, '').replace(/(?:\/rest\/v1)+$/i, '');
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const apkUrl = 'https://github.com/soroushasgari021so-dot/asgari-home/releases/latest/download/app-release.apk';
const officeAddress = 'شهرک شهید حیدری، خیابان رضوان ۹، جنب کوچه محمد مراد کیانی';

function money(value) {
  if (value === null || value === undefined || value === '') return '';
  return new Intl.NumberFormat('fa-IR').format(Number(value));
}

function normalizeDigits(value) {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return String(value ?? '')
    .replace(/[۰-۹]/g, digit => String(persian.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String(arabic.indexOf(digit)));
}

function normalizeSearchText(value) {
  return String(value ?? '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u200c\u200f\u200e]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('fa');
}

function ListingCard({ item, onOpen }) {
  const image = Array.isArray(item.image_urls) ? item.image_urls[0] : '';
  const category = item.category || item.deal_type || '';
  const area = item.area ?? item.area_m2;
  const price = item.display_price || (category === 'فروش'
    ? (item.sale_price || item.price ? money(item.sale_price ?? item.price) + ' تومان' : 'قیمت توافقی')
    : `رهن ${item.deposit_amount || item.mortgage ? money(item.deposit_amount ?? item.mortgage) + ' تومان' : 'توافقی'} · اجاره ${item.monthly_rent ? money(item.monthly_rent) + ' تومان' : 'توافقی'}`);
  return <article className="listing-card">
    <div className="listing-photo">
      {image ? <img src={image} alt={item.title || 'تصویر ملک'} loading="lazy" /> : <div className="photo-placeholder"><Building2 size={42}/><span>تصویر ملک</span></div>}
      <span className="deal-tag">{category || 'ملک'}</span>
    </div>
    <div className="listing-content">
      <h3>{item.title || 'فایل ملکی املاک عسگری'}</h3>
      <p className="listing-location"><MapPin size={15}/>{item.neighborhood || 'نهاوند'}</p>
      <div className="listing-specs">
        {area && <span>{money(area)} متر</span>}
        {item.bedrooms && <span>{money(item.bedrooms)} خواب</span>}
        {item.property_type && <span>{item.property_type}</span>}
      </div>
      <div className="listing-bottom"><strong>{price}</strong><span>کد فایل: {item.file_code || '—'}</span></div>
      <button type="button" className="listing-details-button" onClick={() => onOpen(item)}>مشاهده جزئیات <ArrowLeft size={15}/></button>
    </div>
  </article>;
}


function ListingDetails({ item, onClose }) {
  const [activeImage, setActiveImage] = useState(0);
  useEffect(() => setActiveImage(0), [item?.id]);
  if (!item) return null;
  const images = Array.isArray(item.image_urls) ? item.image_urls.filter(Boolean) : [];
  const image = images[activeImage] || images[0] || '';
  const category = item.category || item.deal_type || 'ملک';
  const area = item.area ?? item.area_m2;
  const price = item.display_price || (category === 'فروش'
    ? (item.sale_price || item.price ? money(item.sale_price ?? item.price) + ' تومان' : 'قیمت توافقی')
    : `رهن ${item.deposit_amount || item.mortgage ? money(item.deposit_amount ?? item.mortgage) + ' تومان' : 'توافقی'} · اجاره ${item.monthly_rent ? money(item.monthly_rent) + ' تومان' : 'توافقی'}`);
  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <section className="listing-details-modal" role="dialog" aria-modal="true" aria-label="جزئیات ملک">
      <button className="icon-button close-button" onClick={onClose} aria-label="بستن"><X/></button>
      {image ? <img className="details-image" src={image} alt={item.title || 'تصویر ملک'} /> : <div className="details-image details-image-placeholder"><Building2 size={42}/><span>تصویر ملک</span></div>}
      {images.length > 1 && <div className="details-gallery-thumbs" aria-label="تصاویر بیشتر ملک">{images.map((url,index)=><button type="button" key={url+'-'+index} className={activeImage===index?'active':''} onClick={()=>setActiveImage(index)} aria-label={'نمایش تصویر '+(index+1)}><img src={url} alt="" loading="lazy"/></button>)}</div>}
      <div className="details-body">
        <span className="deal-tag details-tag">{category}</span>
        <h2>{item.title || 'فایل ملکی املاک عسگری'}</h2>
        <p className="listing-location"><MapPin size={15}/>{item.neighborhood || 'نهاوند'}</p>
        <strong className="details-price">{price}</strong>
        <div className="details-specs">
          {area != null && <span>متراژ: {money(area)} متر</span>}
          {item.bedrooms != null && <span>تعداد خواب: {money(item.bedrooms)}</span>}
          {item.property_type && <span>نوع ملک: {item.property_type}</span>}
          {item.floor_number != null && <span>طبقه: {money(item.floor_number)}</span>}
          {item.parking_type && <span>پارکینگ: {item.parking_type}</span>}
          {item.storage_status && <span>انباری: {item.storage_status}</span>}
          {item.elevator_status && <span>آسانسور: {item.elevator_status}</span>}
          <span>کد فایل: {item.file_code || '—'}</span>
        </div>
        {item.description && <div className="details-description"><h3>توضیحات ملک</h3><p>{item.description}</p></div>}
        <p className="details-privacy"><ShieldCheck size={16}/> موقعیت و نشانی دقیق ملک برای حفظ حریم خصوصی نمایش داده نمی‌شود.</p>
        <a className="button button-primary full" href="https://t.me/amlak_asgari" target="_blank" rel="noreferrer">دریافت اطلاعات بیشتر از املاک عسگری <ArrowLeft size={16}/></a>
      </div>
    </section>
  </div>;
}

function PublicListingsMap({ listings }) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const mapped = listings.filter(item => item.public_latitude != null && item.public_longitude != null && Number.isFinite(Number(item.public_latitude)) && Number.isFinite(Number(item.public_longitude)));
  const visible = mapped.filter(item => {
    const haystack = normalizeSearchText(`${item.title || ''} ${item.neighborhood || ''} ${item.property_type || ''} ${item.file_code || ''}`);
    return haystack.includes(normalizeSearchText(search));
  });
  const selected = visible.find(item => String(item.id) === selectedId);
  const shown = selected ? [selected] : visible;
  return <section className="map-section" id="map">
    <div className="section-heading"><div><span className="eyebrow">موقعیت تقریبی فایل‌ها</span><h2>ملک‌ها را روی نقشه ببین</h2><p>موقعیت‌ها تقریبی هستند و نشانی دقیق ملک نمایش داده نمی‌شود.</p></div><span className="result-count">{money(visible.length)} موقعیت</span></div>
    <div className="map-filter-panel">
      <label className="map-search-field"><Search size={17}/><input value={search} onChange={event => {setSearch(event.target.value);setSelectedId('');}} placeholder="جستجو بر اساس عنوان، محله یا کد فایل…"/></label>
      <label className="map-select-field">انتخاب یک فایل
        <select value={selectedId} onChange={event => setSelectedId(event.target.value)}>
          <option value="">نمایش همه فایل‌های پیدا شده</option>
          {visible.map(item => <option key={item.id} value={String(item.id)}>{item.title || 'فایل ملکی'} · {item.neighborhood || 'نهاوند'} · {item.file_code || 'بدون کد'}</option>)}
        </select>
      </label>
      {selected && <button type="button" className="map-show-all" onClick={() => setSelectedId('')}>نمایش همه موقعیت‌ها</button>}
    </div>
    <div className="public-map">
      <MapContainer center={[34.19, 48.37]} zoom={13} scrollWheelZoom={false}>
        <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {shown.map(item => <CircleMarker key={item.id} center={[Number(item.public_latitude), Number(item.public_longitude)]} radius={selected ? 11 : 8} pathOptions={{ color: '#9f7d2d', fillColor: '#c7a34b', fillOpacity: 0.85 }} eventHandlers={{ click: () => setSelectedId(String(item.id)) }}>
          <Popup><b>{item.title || 'فایل ملکی'}</b><br/>{item.neighborhood || 'نهاوند'}<br/>{item.display_price || 'برای اطلاع از قیمت تماس بگیرید'}<br/><span>کد فایل: {item.file_code || '—'}</span></Popup>
        </CircleMarker>)}
      </MapContainer>
      {!shown.length && <div className="map-empty">{mapped.length ? 'موقعیتی مطابق جستجوی شما پیدا نشد.' : 'برای فایل‌های منتشرشده موقعیت تقریبی ثبت نشده است.'}</div>}
    </div>
    <p className="map-privacy-caption"><ShieldCheck size={15}/> برای حفظ حریم خصوصی، فقط موقعیت تقریبی و محله نمایش داده می‌شود.</p>
  </section>;
}


function RequestMapClick({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect([event.latlng.lat, event.latlng.lng]);
    }
  });
  return null;
}

function RequestForm({ onClose }) {
  const [form, setForm] = useState({
    customer_name: '', phone: '', applicant_role: '', request_type: 'خرید',
    property_type: 'آپارتمان', budget: '', area: '', deposit_amount: '',
    monthly_rent: '', floor_number: '', parking_status: '',
    elevator_status: '', storage_status: '', details: ''
  });
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const submitLock = useRef(false);
  const [message, setMessage] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const isApartment = form.property_type === 'آپارتمان';
  const isRental = form.request_type === 'رهن و اجاره';
  const facilityOptions = form.applicant_role === 'مستاجر'
    ? ['الزامی', 'فرقی ندارد'] : ['دارد', 'ندارد'];
  const update = (key) => (event) => setForm(old => ({
    ...old,
    [key]: event.target.value,
    ...(key === 'applicant_role' ? { parking_status: '', elevator_status: '', storage_status: '' } : {}),
    ...(key === 'property_type' && event.target.value !== 'آپارتمان' ? { floor_number: '', elevator_status: '' } : {})
  }));
  async function submit(event) {
    event.preventDefault();
    if (submitLock.current || submitted) return;
    if (!supabase) { setMessage('اتصال وب‌سایت به سامانه هنوز تنظیم نشده است.'); return; }
    let phone = normalizeDigits(form.phone.trim()).replace(/\D/g, '');
    if (phone.startsWith('0098') && phone.length === 14) phone = '0' + phone.slice(4);
    else if (phone.startsWith('98') && phone.length === 12) phone = '0' + phone.slice(2);
    if (!/^09\d{9}$/.test(phone)) { setMessage('شماره همراه معتبر نیست؛ شماره را به شکل ۰۹۱۲۳۴۵۶۷۸۹ وارد کنید.'); return; }
    const numericValues = [form.area, form.budget, form.deposit_amount, form.monthly_rent, form.floor_number].filter(value => value.trim());
    if (numericValues.some(value => { const parsed = Number(normalizeDigits(value).replace(/[٬,\s]/g, '')); return !Number.isFinite(parsed) || parsed < 0; })) { setMessage('لطفاً مبلغ‌ها، متراژ و طبقه را فقط با عدد صفر یا بزرگ‌تر وارد کنید.'); return; }
    if (form.area.trim() && Number(normalizeDigits(form.area).replace(/[٬,\s]/g, '')) < 1) { setMessage('متراژ باید حداقل یک متر باشد.'); return; }
    if (!form.applicant_role || !form.parking_status || !form.storage_status || (isApartment && !form.elevator_status)) {
      setMessage('لطفاً مالک یا مستأجر بودن و وضعیت امکانات ملک را مشخص کنید.'); return;
    }
    if (isRental && !form.deposit_amount.trim() && !form.monthly_rent.trim()) {
      setMessage('برای درخواست رهن و اجاره، مبلغ رهن یا اجاره را وارد کنید.'); return;
    }
    submitLock.current = true;
    setBusy(true); setMessage('');
    const numberOrNull = value => value.trim() ? Number(normalizeDigits(value).replace(/[٬,]/g, '')) : null;
    try {
      const { error } = await supabase.from('property_requests').insert({
        customer_name: form.customer_name.trim(),
        phone,
        applicant_role: form.applicant_role,
        request_type: form.request_type,
        budget: isRental ? null : numberOrNull(form.budget),
        area: numberOrNull(form.area),
        property_type: form.property_type,
        deposit_amount: isRental ? numberOrNull(form.deposit_amount) : null,
        monthly_rent: isRental ? numberOrNull(form.monthly_rent) : null,
        floor_number: isApartment ? numberOrNull(form.floor_number) : null,
        parking_status: form.parking_status,
        elevator_status: isApartment ? form.elevator_status : null,
        storage_status: form.storage_status,
        latitude: selectedLocation?.[0] ?? null,
        longitude: selectedLocation?.[1] ?? null,
        details: form.details.trim(),
        status: 'جدید'
      });
      if (error) throw error;
      setSubmitted(true);
      setSelectedLocation(null);
    } catch (error) {
      submitLock.current = false;
      setMessage('ثبت درخواست انجام نشد. لطفاً اتصال اینترنت و اطلاعات را بررسی و دوباره تلاش کنید.');
    } finally { setBusy(false); }
  }
  const input = (label, key, props = {}) => <label>{label}<input value={form[key]} onChange={update(key)} {...props}/></label>;
  const select = (label, key, options) => <label>{label}<select value={form[key]} onChange={update(key)}><option value="">انتخاب کنید</option>{options.map(x => <option key={x} value={x}>{x}</option>)}</select></label>;
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className="request-modal">
      <button className="icon-button close-button" onClick={onClose} aria-label="بستن"><X/></button>
      <span className="eyebrow">درخواست مشتری</span><h2>ملک موردنظرت را پیدا می‌کنیم</h2>
      <p>اطلاعات تماس و مشخصات اولیه را وارد کن تا با تو هماهنگ کنیم.</p>
      {submitted ? <div className="request-success" role="status" aria-live="polite" tabIndex="-1">
        <div className="request-success-icon"><ShieldCheck size={34}/></div>
        <h3>درخواست شما با موفقیت ثبت شد</h3>
        <p>درخواست شما به املاک عسگری رسید. کارشناسان ما برای پیگیری با شما تماس می‌گیرند.</p>
        <strong>لطفاً درخواست را دوباره ثبت نکنید؛ ثبت مجدد لازم نیست.</strong>
        <button type="button" className="button button-primary full" onClick={onClose}>متوجه شدم</button>
      </div> : <form onSubmit={submit} className="request-form">
        {input('نام و نام خانوادگی', 'customer_name', { required: true, placeholder: 'نام شما' })}
        {input('شماره همراه', 'phone', { required: true, type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: '09123456789' })}
        <div className="form-grid">
          {select('وضعیت متقاضی', 'applicant_role', ['مالک', 'مستاجر'])}
          {select('نوع درخواست', 'request_type', ['خرید', 'فروش', 'رهن و اجاره'])}
          {select('نوع ملک', 'property_type', ['آپارتمان', 'خانه', 'زمین', 'مغازه تجاری', 'باغ', 'سایر'])}
          {input('متراژ (متر)', 'area', { type: 'text', inputMode: 'numeric', placeholder: 'مثلاً ۱۲۰' })}
          {isApartment && input('طبقه', 'floor_number', { type: 'text', inputMode: 'numeric', placeholder: 'مثلاً ۲' })}
          {isRental
            ? <>{input('مبلغ رهن (تومان)', 'deposit_amount', { type: 'text', inputMode: 'numeric', placeholder: 'مبلغ رهن' })}{input('اجاره ماهانه (تومان)', 'monthly_rent', { type: 'text', inputMode: 'numeric', placeholder: 'اجاره ماهانه' })}</>
            : input('بودجه (تومان)', 'budget', { type: 'text', inputMode: 'numeric', placeholder: 'بودجه موردنظر' })}
          {select('پارکینگ', 'parking_status', facilityOptions)}
          {isApartment && select('آسانسور', 'elevator_status', facilityOptions)}
          {select('انباری', 'storage_status', facilityOptions)}
        </div>
        <label>موقعیت ملک روی نقشه <span className="map-private-note">(اختیاری؛ فقط برای بررسی مدیریت ثبت می‌شود)</span></label>
        <div className="request-location-map">
          <MapContainer center={selectedLocation || [34.1885, 48.3764]} zoom={13} scrollWheelZoom={false}>
            <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <RequestMapClick onSelect={setSelectedLocation}/>
            {selectedLocation && <CircleMarker center={selectedLocation} radius={9} pathOptions={{ color: '#9f7d2d', fillColor: '#c7a34b', fillOpacity: 0.9 }}/>}
          </MapContainer>
        </div>
        {selectedLocation && <button type="button" className="clear-location" onClick={() => setSelectedLocation(null)}>حذف موقعیت انتخاب‌شده</button>}
        <label>توضیحات<textarea rows="3" value={form.details} onChange={update('details')} placeholder="محله یا توضیحات تکمیلی (اختیاری)"/></label>
        <button className="button button-primary full" disabled={busy}>{busy ? 'در حال ثبت…' : 'ثبت درخواست'}<ArrowLeft size={17}/></button>
        {message && <div className="form-message" role="alert">{message}</div>}
      </form>}
    </section>
  </div>;
}

function App() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('همه');
  const [propertyType, setPropertyType] = useState('همه');
  const [neighborhood, setNeighborhood] = useState('همه');
  const [minArea, setMinArea] = useState('');
  const [maxArea, setMaxArea] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [showRequest, setShowRequest] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [theme, setTheme] = useState('light');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [page, setPage] = useState(() => {
    const route = window.location.hash.replace(/^#\/?/, '').split('/')[0];
    return ['home', 'listings', 'map', 'services', 'about'].includes(route) ? route : 'home';
  });

  useEffect(() => {
    const syncRoute = () => {
      const route = window.location.hash.replace(/^#\/?/, '').split('/')[0];
      setPage(['home', 'listings', 'map', 'services', 'about'].includes(route) ? route : 'home');
      setMobileMenu(false);
    };
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);


  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  useEffect(() => {
    let active = true;
    async function restoreAdminSession() {
      if (!supabase) return;
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (!user) return;
      const { data: membership } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
      if (active && membership) { setAdminUser(user); setShowAdminDashboard(true); }
      else if (active) await supabase.auth.signOut({ scope: 'local' });
    }
    restoreAdminSession();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    let active = true;
    async function load() {
      if (!supabase) { setError('اتصال به پایگاه داده هنوز پیکربندی نشده است.'); setLoading(false); return; }
      try {
        // Explicit public fields only: never request exact coordinates, full address, or owner identifiers.
        const publicFields = 'id,title,property_type,deal_type,area_m2,bedrooms,price,mortgage,monthly_rent,description,is_published,created_at,floor_number,deposit_amount,sale_price,area,category,neighborhood,display_price,image_urls,parking_type,storage_status,document_status,elevator_status,view_count,file_code,public_latitude,public_longitude';
        const { data, error } = await supabase.from('public_listings').select(publicFields).eq('is_published', true).order('created_at', { ascending: false }).limit(60);
        if (error) throw error;
        if (active) setListings(data || []);
      } catch (e) { if (active) setError('دریافت فایل‌های ملکی با مشکل روبه‌رو شد.'); }
      finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [reloadKey]);

  const propertyTypes = useMemo(() => [...new Set(listings.map(item => item.property_type).filter(Boolean))].sort(), [listings]);
  const neighborhoods = useMemo(() => [...new Set(listings.map(item => item.neighborhood).filter(Boolean))].sort(), [listings]);
  const toNumber = value => {
    const normalized = normalizeDigits(String(value ?? '')).replace(/[٬,\s]/g, '');
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  };
  const filtered = useMemo(() => listings.filter(item => {
    const text = normalizeSearchText(`${item.title || ''} ${item.neighborhood || ''} ${item.property_type || ''} ${item.description || ''} ${item.file_code || ''}`);
    const matchesText = text.includes(normalizeSearchText(query));
    const itemCategory = item.category || item.deal_type || '';
    const areaValue = toNumber(item.area ?? item.area_m2);
    const priceValue = toNumber(itemCategory === 'فروش'
      ? (item.sale_price ?? item.price)
      : (item.monthly_rent ?? item.deposit_amount ?? item.mortgage));
    return matchesText
      && (category === 'همه' || itemCategory === category)
      && (propertyType === 'همه' || item.property_type === propertyType)
      && (neighborhood === 'همه' || item.neighborhood === neighborhood)
      && (!minArea || (areaValue !== null && areaValue >= toNumber(minArea)))
      && (!maxArea || (areaValue !== null && areaValue <= toNumber(maxArea)))
      && (!minPrice || (priceValue !== null && priceValue >= toNumber(minPrice)))
      && (!maxPrice || (priceValue !== null && priceValue <= toNumber(maxPrice)));
  }), [listings, query, category, propertyType, neighborhood, minArea, maxArea, minPrice, maxPrice]);
  const sortedFiltered = useMemo(() => [...filtered].sort((a, b) => {
    if (sortOrder === 'newest') return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    const priceOf = item => toNumber((item.category || item.deal_type) === 'فروش' ? (item.sale_price ?? item.price) : (item.monthly_rent ?? item.deposit_amount ?? item.mortgage));
    const areaOf = item => toNumber(item.area ?? item.area_m2);
    const av = sortOrder.startsWith('price') ? priceOf(a) : areaOf(a);
    const bv = sortOrder.startsWith('price') ? priceOf(b) : areaOf(b);
    if (av === null) return 1;
    if (bv === null) return -1;
    return sortOrder.endsWith('asc') ? av - bv : bv - av;
  }), [filtered, sortOrder]);

  return <>
    <header className="site-header">
      <a className="brand" href="#home" aria-label="املاک عسگری نهاوند - ASGARI HOME"><img className="brand-logo" src={`${import.meta.env.BASE_URL}asgari_logo.png`} alt="لوگوی رسمی املاک عسگری نهاوند - ASGARI HOME"/><span className="brand-copy"><b>املاک عسگری نهاوند</b><small>ASGARI HOME</small></span></a>
      <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
        <a href="#/home" onClick={() => setMobileMenu(false)}>خانه</a><a href="#/listings" onClick={() => setMobileMenu(false)}>فایل‌های ملکی</a><a href="#/services" onClick={() => setMobileMenu(false)}>ابزارهای مشتریان</a><a href="#/map" onClick={() => setMobileMenu(false)}>نقشه املاک</a><a href="#/about" onClick={() => setMobileMenu(false)}>درباره ما و تماس</a>
      </nav>
      <div className="header-actions"><ThemeToggle theme={theme} setTheme={setTheme}/><button className="button button-outline admin-entry" onClick={() => adminUser ? setShowAdminDashboard(true) : setShowAdminLogin(true)}>{adminUser ? 'پنل مدیریت' : 'ورود مدیران'} <LogIn size={15}/></button><a className="button button-outline desktop-download" href={apkUrl} target="_blank" rel="noreferrer"><Download size={16}/> دریافت اپلیکیشن</a><button className="icon-button mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="منو">{mobileMenu ? <X/> : <Menu/>}</button></div>
    </header>

    <main id="home">
      {page !== 'home' && <div className="page-intro"><span className="eyebrow">ASGARI HOME · املاک عسگری نهاوند</span><h1>{page === 'listings' ? 'فایل‌های ملکی' : page === 'map' ? 'نقشه املاک' : page === 'services' ? 'ابزارهای مشتریان' : 'درباره ما و ارتباط با ما'}</h1><p>{page === 'listings' ? 'جست‌وجو و بررسی فایل‌های منتشرشده' : page === 'map' ? 'مشاهده موقعیت تقریبی فایل‌های ملکی در نهاوند' : page === 'services' ? 'ابزارهای کاربردی برای تصمیم‌گیری آسان‌تر' : 'همراه شما در خرید، فروش، رهن و اجاره ملک در نهاوند'}</p><a className="page-home-link" href="#/home">بازگشت به صفحه اصلی</a></div>}

      {page === "home" && <>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow"><span className="eyebrow-dot"/> همراه مطمئن شما در بازار ملک نهاوند</span>
          <h1>خانه بعدی‌ات،<br/><em>از اینجا</em> شروع می‌شود.</h1>
          <p>فایل‌های منتخب خرید، فروش، رهن و اجاره را در املاک عسگری ببین و با اطمینان برای انتخابت قدم بردار.</p>
          <div className="hero-actions"><a href="#/listings" className="button button-primary">مشاهده فایل‌ها <ArrowLeft size={18}/></a><button className="button button-light" onClick={() => setShowRequest(true)}>ثبت درخواست ملک</button></div>
          <div className="hero-trust"><ShieldCheck size={17}/> همراهی و مشاوره املاک عسگری نهاوند</div>
        </div>
        <div className="hero-visual"><div className="hero-image"></div><div className="floating-note"><span className="note-icon"><Home size={18}/></span><span><b>انتخاب آگاهانه ملک</b><small>با همراهی کارشناسان املاک عسگری</small></span></div><div className="gold-orbit"></div></div>
      </section>

      <section className="quick-access" aria-labelledby="quick-access-title">
        <div className="quick-access-heading"><span className="eyebrow">دسترسی سریع</span><h2 id="quick-access-title">چه خدمتی نیاز دارید؟</h2><p>بدون جست‌وجو در میان آگهی‌ها، مستقیم به ابزار موردنظرتان بروید.</p></div>
        <div className="quick-access-grid">
          <a className="quick-access-card" href="#/listings"><span className="quick-access-icon"><Building2 size={22}/></span><span><b>مشاهده فایل‌ها</b><small>خرید، فروش، رهن و اجاره</small></span><ArrowLeft className="quick-access-arrow" size={16}/></a>
          <button type="button" className="quick-access-card" onClick={() => setShowRequest(true)}><span className="quick-access-icon"><ClipboardList size={22}/></span><span><b>ثبت درخواست ملک</b><small>ملک دلخواهتان را درخواست کنید</small></span><ArrowLeft className="quick-access-arrow" size={16}/></button>
          <a className="quick-access-card" href="#/services"><span className="quick-access-icon"><Calculator size={22}/></span><span><b>تبدیل رهن و اجاره</b><small>محاسبه معادل رهن یا اجاره</small></span><ArrowLeft className="quick-access-arrow" size={16}/></a>
          <a className="quick-access-card" href="#/services"><span className="quick-access-icon"><Hammer size={22}/></span><span><b>مشارکت در ساخت</b><small>برآورد اولیه هزینه و سهم طرفین</small></span><ArrowLeft className="quick-access-arrow" size={16}/></a>
          <a className="quick-access-card" href="#/map"><span className="quick-access-icon"><MapPinned size={22}/></span><span><b>نقشه املاک</b><small>مشاهده موقعیت تقریبی فایل‌ها</small></span><ArrowLeft className="quick-access-arrow" size={16}/></a>
        </div>
      </section>

      <section className="home-start-guide" aria-labelledby="home-start-title">
        <div className="home-start-heading"><span className="eyebrow">شروعی ساده و روشن</span><h2 id="home-start-title">چطور از ASGARI HOME استفاده کنید؟</h2><p>برای پیدا کردن ملک یا ثبت نیازتان، کافی است از یکی از مسیرهای زیر شروع کنید.</p></div>
        <div className="home-start-grid">
          <article className="home-start-card"><span className="home-start-number">۰۱</span><span className="home-start-icon"><Search size={21}/></span><h3>جست‌وجوی فایل مناسب</h3><p>فایل‌های خرید، فروش، رهن و اجاره را بر اساس نوع ملک، محله و بودجه بررسی کنید.</p><a href="#/listings">رفتن به فایل‌های ملکی <ArrowLeft size={15}/></a></article>
          <article className="home-start-card"><span className="home-start-number">۰۲</span><span className="home-start-icon"><ClipboardList size={21}/></span><h3>ثبت درخواست ملک</h3><p>اگر فایل مناسب پیدا نکردید، مشخصات ملک موردنیازتان را برای پیگیری ثبت کنید.</p><button type="button" onClick={() => setShowRequest(true)}>ثبت درخواست <ArrowLeft size={15}/></button></article>
          <article className="home-start-card"><span className="home-start-number">۰۳</span><span className="home-start-icon"><MapPinned size={21}/></span><h3>بررسی موقعیت روی نقشه</h3><p>برای آشنایی با محدوده فایل‌های ثبت‌شده، نقشه عمومی املاک را مشاهده کنید.</p><a href="#/map">مشاهده نقشه <ArrowLeft size={15}/></a></article>
        </div>
      </section>

      </>}
      {page === "listings" && <>
      <section className="search-panel" aria-label="جستجوی ملک">
        <div className="search-title"><Search size={20}/><b>دنبال چه ملکی هستی؟</b></div>
        <div className="search-controls">
          <div className="search-input"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="جستجو بر اساس عنوان یا محله…"/></div>
          <div className="category-tabs">{['همه','فروش','رهن و اجاره'].map(x => <button key={x} className={category === x ? 'active' : ''} onClick={() => setCategory(x)}>{x}</button>)}</div>
        </div>
        <div className="advanced-filters">
          <label>نوع ملک<select value={propertyType} onChange={e => setPropertyType(e.target.value)}><option value="همه">همه انواع</option>{propertyTypes.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
          <label>محله<select value={neighborhood} onChange={e => setNeighborhood(e.target.value)}><option value="همه">همه محله‌ها</option>{neighborhoods.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
          <label>حداقل متراژ<input type="text" inputMode="numeric" value={minArea} onChange={e => setMinArea(e.target.value)} placeholder="مثلاً ۸۰"/></label>
          <label>حداکثر متراژ<input type="text" inputMode="numeric" value={maxArea} onChange={e => setMaxArea(e.target.value)} placeholder="مثلاً ۱۵۰"/></label>
          <label>حداقل مبلغ (تومان)<input type="text" inputMode="numeric" value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="حداقل"/></label>
          <label>حداکثر مبلغ (تومان)<input type="text" inputMode="numeric" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="حداکثر"/></label>
          <button type="button" className="clear-filters" onClick={() => {setQuery('');setCategory('همه');setPropertyType('همه');setNeighborhood('همه');setMinArea('');setMaxArea('');setMinPrice('');setMaxPrice('');}}>پاک‌کردن فیلترها</button>
        </div>
        <p className="filter-hint">در فروش، مبلغ فروش و در رهن و اجاره، اجاره ماهانه مبناست؛ اگر اجاره ثبت نشده باشد، مبلغ رهن ملاک قرار می‌گیرد.</p>
      </section>

      </>}
      {page === "services" && <CustomerTools />}
      {page === "map" && !loading && !error && <PublicListingsMap listings={filtered}/>}
      {page === "map" && loading && <div className="empty-state">در حال دریافت موقعیت فایل‌ها…</div>}
      {page === "map" && error && <div className="empty-state">{error}<button type="button" className="button button-light" onClick={() => setReloadKey(value => value + 1)}>تلاش دوباره</button></div>}
      {page === "listings" && <>
      <section className="listings-section" id="listings"><div className="section-heading"><div><span className="eyebrow">فایل‌های املاک عسگری</span><h2>فرصت‌های ملکی منتخب</h2><p>فایل‌های منتشرشده را بررسی کن و برای اطلاعات بیشتر با ما در ارتباط باش.</p></div><span className="result-count">{loading ? '…' : `${money(filtered.length)} فایل`}</span></div>
        <div className="listing-results-toolbar"><span><SlidersHorizontal size={16}/> مرتب‌سازی نمایش فایل‌ها</span><select aria-label="مرتب‌سازی فایل‌ها" value={sortOrder} onChange={e => setSortOrder(e.target.value)}><option value="newest">جدیدترین فایل‌ها</option><option value="price-asc">قیمت: از کم به زیاد</option><option value="price-desc">قیمت: از زیاد به کم</option><option value="area-desc">متراژ: از زیاد به کم</option><option value="area-asc">متراژ: از کم به زیاد</option></select></div>
        {loading ? <div className="empty-state">در حال دریافت فایل‌های ملکی…</div> : error ? <div className="empty-state"><b>{error}</b><button type="button" className="button button-light" onClick={() => setReloadKey(value => value + 1)}>تلاش دوباره</button></div> : filtered.length ? <div className="listing-grid">{sortedFiltered.map(item => <ListingCard key={item.id} item={item} onOpen={setSelectedListing}/>)}</div> : <div className="empty-state"><Building2 size={32}/><b>فایلی مطابق جستجوی شما پیدا نشد</b><span>عبارت دیگری جستجو کنید یا درخواست ملک ثبت کنید.</span><button className="button button-primary" onClick={() => setShowRequest(true)}>ثبت درخواست ملک</button></div>}
      </section>


      </>}
      {page === "about" && <>
      <section className="app-promo"><div className="promo-icon"><Download size={27}/></div><div><span className="eyebrow">همیشه همراه شما</span><h2>ASGARI HOME را روی گوشی داشته باش</h2><p>نسخه اندروید را دریافت کن یا همین نسخه وب را به صفحه اصلی گوشی اضافه کن.</p></div><a className="button button-primary" href={apkUrl} target="_blank" rel="noreferrer">دریافت اپلیکیشن <ArrowUpLeft size={17}/></a></section>

      <section className="about-section" id="about"><div className="about-symbol">A</div><div><span className="eyebrow">درباره املاک عسگری</span><h2>انتخاب ملک، با شناخت و اعتماد</h2><p>املاک عسگری نهاوند در مسیر خرید، فروش، رهن و اجاره همراه شماست. برای بررسی فایل‌ها و دریافت مشاوره با ما در تماس باشید.</p></div><div className="about-contact"><b>{officeAddress}</b><a href="https://t.me/amlak_asgari" target="_blank" rel="noreferrer">کانال تلگرام املاک عسگری <ArrowLeft size={15}/></a></div></section>
      <section className="local-seo-section" aria-labelledby="local-seo-title">
        <span className="eyebrow">راهنمای بازار ملک در نهاوند</span>
        <h2 id="local-seo-title">برای خرید، فروش یا اجاره ملک در نهاوند از کجا شروع کنیم؟</h2>
        <p className="local-seo-intro">پیدا کردن ملک مناسب فقط به دیدن چند آگهی محدود نمی‌شود. ابتدا نوع معامله، بودجه، متراژ و محله موردنظر را مشخص کنید؛ سپس فایل‌ها را بررسی کنید و برای جزئیات بیشتر با املاک عسگری نهاوند در ارتباط باشید.</p>
        <div className="local-seo-grid">
          <article>
            <h3>خرید و فروش خانه و آپارتمان در نهاوند</h3>
            <p>اگر قصد خرید یا فروش خانه و آپارتمان در نهاوند را دارید، به متراژ، تعداد اتاق‌ها، وضعیت سند، امکانات و موقعیت محله توجه کنید. در فایل‌های منتشرشده، مشخصات و قیمت اعلام‌شده را بررسی کنید و پیش از تصمیم نهایی، اطلاعات ملک و شرایط معامله را با مشاور املاک هماهنگ کنید.</p>
          </article>
          <article>
            <h3>رهن و اجاره ملک در نهاوند</h3>
            <p>برای انتخاب خانه یا آپارتمان اجاره‌ای، مبلغ ودیعه، اجاره ماهانه، متراژ، تعداد خواب و امکانات موردنیاز را از ابتدا مشخص کنید. با استفاده از جستجو و فیلترهای سایت، فایل‌های موجود را بررسی کنید یا درخواست ملک خود را ثبت کنید تا نیازتان به املاک عسگری برسد.</p>
          </article>
          <article>
            <h3>زمین، باغ و مغازه در نهاوند</h3>
            <p>برای بررسی زمین، باغ یا مغازه تجاری، نوع کاربری، مدارک و شرایط ملک اهمیت زیادی دارد. مشخصات هر فایل را جداگانه بررسی کنید؛ اطلاعات درج‌شده در سایت جایگزین استعلام‌های قانونی و بررسی مدارک پیش از معامله نیست.</p>
          </article>
        </div>
        <nav className="local-seo-links" aria-label="راهنماهای تخصصی املاک نهاوند">
          <h3>راهنمای تخصصی خرید، فروش و اجاره در نهاوند</h3>
          <div>
            <a href="./guide/buy-house.html">خرید خانه و آپارتمان در نهاوند</a>
            <a href="./guide/rent-house.html">رهن و اجاره خانه در نهاوند</a>
            <a href="./guide/rent-apartment.html">اجاره آپارتمان در نهاوند</a>
            <a href="./guide/buy-land.html">خرید زمین و باغ در نهاوند</a>
            <a href="./guide/commercial.html">خرید و اجاره مغازه در نهاوند</a>
            <a href="./guide/sell-property.html">فروش ملک در نهاوند</a>
          </div>
        </nav>
        <div className="local-seo-faq">
          <h3>پرسش‌های متداول درباره جستجوی ملک در نهاوند</h3>
          <details>
            <summary>چطور می‌توانم ملک موردنظرم را پیدا کنم؟</summary>
            <p>در بخش فایل‌های ملکی، نوع معامله، نوع ملک، محله، متراژ و مبلغ را فیلتر کنید. اگر فایل مناسبی پیدا نکردید، فرم درخواست ملک را تکمیل کنید.</p>
          </details>
          <details>
            <summary>چطور درخواست خرید یا اجاره ملک ثبت کنم؟</summary>
            <p>از دکمه «ثبت درخواست ملک» استفاده کنید و اطلاعات تماس و مشخصات ملک موردنظر را وارد کنید تا درخواست برای پیگیری به املاک عسگری ارسال شود.</p>
          </details>
          <details>
            <summary>آیا نشانی دقیق ملک‌ها روی سایت نمایش داده می‌شود؟</summary>
            <p>خیر. برای حفظ حریم خصوصی، در بخش عمومی فقط محله و موقعیت تقریبی فایل نمایش داده می‌شود؛ نشانی و موقعیت دقیق عمومی نیست.</p>
          </details>
        </div>
        <a className="local-seo-link" href="#/listings">مشاهده فایل‌های ملکی منتشرشده در نهاوند <ArrowLeft size={15}/></a>
      </section>
      </>}

    </main>

    <footer id="contact" className={page === "about" ? "" : "site-footer-compact"}><div className="footer-brand"><b>ASGARI HOME</b><span>املاک عسگری نهاوند</span></div><p>خرید، فروش، رهن و اجاره ملک با همراهی املاک عسگری</p><a href="https://t.me/amlak_asgari" target="_blank" rel="noreferrer">ارتباط از طریق تلگرام</a><small>© {new Date().getFullYear()} ASGARI HOME. تمامی حقوق محفوظ است.</small></footer>
    <nav className="mobile-bottom-nav" aria-label="دسترسی سریع مشتریان">
      <a href="#/home" className={page === 'home' ? 'active' : ''}><Home size={19}/><span>خانه</span></a>
      <a href="#/listings" className={page === 'listings' ? 'active' : ''}><Building2 size={19}/><span>فایل‌ها</span></a>
      <a href="#/map" className={page === 'map' ? 'active' : ''}><MapPinned size={19}/><span>نقشه</span></a>
      <button type="button" className="mobile-nav-request" onClick={() => setShowRequest(true)}><span><ClipboardList size={20}/></span><small>درخواست</small></button>
      <a href="#/services" className={page === 'services' ? 'active' : ''}><Calculator size={19}/><span>ابزارها</span></a>
    </nav>
    {showRequest && <RequestForm onClose={() => setShowRequest(false)}/> }
    {showAdminLogin && <AdminLogin supabase={supabase} onClose={() => setShowAdminLogin(false)} onLogin={user => { setAdminUser(user); setShowAdminLogin(false); setShowAdminDashboard(true); }}/>}
    {adminUser && showAdminDashboard && <AdminDashboard supabase={supabase} user={adminUser} onClose={() => setShowAdminDashboard(false)} onLogout={async () => { await supabase.auth.signOut({ scope: 'local' }); setAdminUser(null); setShowAdminDashboard(false); }}/>}
    {selectedListing && <ListingDetails item={selectedListing} onClose={() => setSelectedListing(null)}/>}
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).catch(() => {}));
}
