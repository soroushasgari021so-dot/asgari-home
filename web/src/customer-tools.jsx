import React, { useEffect, useState } from 'react';
import { Building2, Calculator, LogIn, LogOut, Moon, Sun, X } from 'lucide-react';
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';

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
  return <section className="customer-tools" id="customer-tools">
    <div className="section-heading"><div><span className="eyebrow">ابزارهای کاربردی مشتریان</span><h2>محاسبه و تصمیم‌گیری آسان‌تر</h2><p>ابزارهای اولیه برای برآورد هزینه‌ها و بررسی گزینه‌های ملکی</p></div></div>
    <div className="tools-grid">
      <article className="tool-card" id="rent-calculator"><div className="tool-card-heading"><span className="tool-icon"><Calculator size={22}/></span><div><span className="tool-category-tag">محاسبات مالی</span><h3>تبدیل رهن و اجاره</h3><p>محاسبه معادل تقریبی رهن و اجاره با نرخ دلخواه</p></div></div>
        <div className="tool-fields">{field('مبلغ رهن (تومان)',deposit,setDeposit)}{field('اجاره ماهانه (تومان)',rent,setRent)}{field('مبلغ رهن معادل یک میلیون تومان اجاره ماهانه (تومان)',ratio,setRatio,'مثلاً نرخ ۳۰٬۰۰۰٬۰۰۰ یعنی هر یک میلیون تومان اجاره ماهانه معادل ۳۰ میلیون تومان رهن است.')}</div>
        <div className="tool-results"><div><small>اجاره معادل مبلغ رهن</small><strong>{money(rentEquivalent)} تومان در ماه</strong></div><div><small>رهن معادل اجاره واردشده</small><strong>{money(depositEquivalent)} تومان</strong></div></div>
        <p className="tool-disclaimer">این محاسبه صرفاً برآورد است؛ نرخ تبدیل در هر معامله ممکن است متفاوت باشد.</p>
      </article>
      <article className="tool-card" id="construction-calculator"><div className="tool-card-heading"><span className="tool-icon"><Building2 size={22}/></span><div><span className="tool-category-tag">ساخت‌وساز و سرمایه‌گذاری</span><h3>برآورد مشارکت در ساخت</h3><p>محاسبه اولیه ارزش فروش، هزینه ساخت و سهم طرفین</p></div></div>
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
  const [requestQuery,setRequestQuery]=useState(''); const [requestStatusFilter,setRequestStatusFilter]=useState('all'); const [requests,setRequests]=useState([]); const [listings,setListings]=useState([]); const [owners,setOwners]=useState([]); const [customers,setCustomers]=useState([]); const [loading,setLoading]=useState(true); const [message,setMessage]=useState(''); const [tab,setTab]=useState('requests'); const [overviewExpanded,setOverviewExpanded]=useState(false); const [refresh,setRefresh]=useState(0); const [showCustomerForm,setShowCustomerForm]=useState(false); const [editingCustomer,setEditingCustomer]=useState(null); const [showOwnerForm,setShowOwnerForm]=useState(false); const [editingOwner,setEditingOwner]=useState(null); const [savingOwner,setSavingOwner]=useState(false); const [ownerForm,setOwnerForm]=useState({full_name:'',phone:'',notes:''}); const [savingCustomer,setSavingCustomer]=useState(false); const emptyCustomer={full_name:'',phone:'',demand:'',budget:'',property_type:'',neighborhood:'',notes:'',status:'جدید',follow_up_date:''}; const [customerForm,setCustomerForm]=useState(emptyCustomer); const [showListingForm,setShowListingForm]=useState(false); const [editingListing,setEditingListing]=useState(null); const [listingQuery,setListingQuery]=useState(''); const [listingStatusFilter,setListingStatusFilter]=useState('all'); const [savingListing,setSavingListing]=useState(false); const emptyListing={title:'',property_type:'آپارتمان',category:'فروش',deal_type:'فروش',area_m2:'',bedrooms:'',floor_number:'',price:'',mortgage:'',monthly_rent:'',neighborhood:'',file_code:'',description:'',owner_id:'',full_address:'',latitude:'',longitude:''}; const [listingForm,setListingForm]=useState(emptyListing); const [listingImages,setListingImages]=useState({}); const [listingImageFiles,setListingImageFiles]=useState([]); const [savingImages,setSavingImages]=useState(false);
  useEffect(()=>{let active=true;async function load(){setLoading(true);setMessage('');const [r,l,o,locations,c,images]=await Promise.all([ supabase.from('property_requests').select('id,customer_name,phone,request_type,status,property_type,area,deposit_amount,monthly_rent,applicant_role,details,latitude,longitude,created_at,budget,floor_number,parking_status,elevator_status,storage_status').order('created_at',{ascending:false}).limit(100),supabase.from('public_listings').select('id,title,property_type,category,deal_type,area_m2,area,bedrooms,floor_number,price,sale_price,mortgage,deposit_amount,monthly_rent,description,is_published,neighborhood,file_code,owner_id').order('created_at',{ascending:false}).limit(100),supabase.from('owners').select('id,full_name,phone,notes').order('created_at',{ascending:false}).limit(200),supabase.from('admin_property_locations').select('listing_id,latitude,longitude,full_address'),supabase.from('customers').select('id,full_name,phone,demand,budget,notes,created_at,property_type,neighborhood,follow_up_date,status,updated_at').order('created_at',{ascending:false}).limit(300),supabase.from('listing_images').select('id,listing_id,image_url,sort_order').order('sort_order',{ascending:true})]);if(!active)return;if(r.error||l.error||o.error||locations.error||c.error||images.error)setMessage('دریافت بخشی از اطلاعات ممکن نشد؛ سطح دسترسی مدیر را بررسی کنید.');const locationsByListing=new Map((locations.data||[]).map(location=>[location.listing_id,location]));setRequests(r.data||[]);setListings((l.data||[]).map(item=>({...item,...(locationsByListing.get(item.id)||{})})));setOwners(o.data||[]);setCustomers(c.data||[]);const imageMap={};(images.data||[]).forEach(image=>{(imageMap[image.listing_id]??=[]).push(image);});setListingImages(imageMap);setLoading(false);}load();return()=>{active=false};},[refresh,supabase]);
  async function updateStatus(id,status){
    try{
      const {error}=await supabase.from('property_requests').update({status}).eq('id',id);
      if(error){setMessage('تغییر وضعیت درخواست انجام نشد.');return;}
      setRequests(items=>items.map(item=>item.id===id?{...item,status}:item));
      setMessage('وضعیت درخواست بروزرسانی شد.');
    }catch(error){setMessage('ارتباط هنگام تغییر وضعیت درخواست قطع شد؛ پنل را بروزرسانی کنید.');setRefresh(value=>value+1);}
  }
  function openCustomerEditor(customer=null){setEditingCustomer(customer);setCustomerForm(customer?{...emptyCustomer,...customer,budget:customer.budget==null?'':String(customer.budget),follow_up_date:customer.follow_up_date||''}:{...emptyCustomer});setShowCustomerForm(true);}
  async function saveCustomer(event){
    event.preventDefault();
    if(savingCustomer)return;
    if(!customerForm.full_name.trim()||!customerForm.phone.trim()){setMessage('نام و شماره تماس مشتری الزامی است.');return;}
    const normalizedPhone=digits(customerForm.phone.trim()).replace(/[\s()+-]/g,'').replace(/^0098/,'0').replace(/^98/,'0');
    if(!/^09\d{9}$/.test(normalizedPhone)){setMessage('شماره همراه مشتری باید معتبر و با 09 شروع شود.');return;}
    const rawBudget=customerForm.budget.trim()?Number(digits(customerForm.budget).replace(/[٬,\s]/g,'')):null;
    if(rawBudget!==null&&(!Number.isFinite(rawBudget)||rawBudget<0)){setMessage('مبلغ بودجه را به‌صورت عدد معتبر و غیرمنفی وارد کنید.');return;}
    setSavingCustomer(true);
    try{
      const payload={
        full_name:customerForm.full_name.trim(),phone:normalizedPhone,demand:customerForm.demand.trim(),budget:rawBudget,
        property_type:customerForm.property_type.trim(),neighborhood:customerForm.neighborhood.trim(),notes:customerForm.notes.trim(),
        status:customerForm.status,follow_up_date:customerForm.follow_up_date||null,updated_at:new Date().toISOString()
      };
      const result=editingCustomer
        ?await supabase.from('customers').update(payload).eq('id',editingCustomer.id)
        :await supabase.from('customers').insert(payload).select('id').single();
      if(result.error){setMessage('ذخیره اطلاعات مشتری انجام نشد. سطح دسترسی مدیر را بررسی کنید.');return;}
      setCustomers(items=>editingCustomer?items.map(item=>item.id===editingCustomer.id?{...item,...payload}:item):[{id:result.data.id,...payload},...items]);
      setShowCustomerForm(false);
      setMessage('اطلاعات مشتری ذخیره شد.');
    }catch(error){
      setMessage('خطای غیرمنتظره هنگام ذخیره اطلاعات مشتری رخ داد؛ فهرست را بروزرسانی کنید.');
      setRefresh(value=>value+1);
    }finally{setSavingCustomer(false);}
  }
  async function deleteCustomer(customer){
    if(!window.confirm(`مشتری «${customer.full_name}» حذف شود؟`))return;
    try{
      const {error}=await supabase.from('customers').delete().eq('id',customer.id);
      if(error){setMessage('حذف مشتری انجام نشد.');return;}
      setCustomers(items=>items.filter(item=>item.id!==customer.id));
      setMessage('مشتری حذف شد.');
    }catch(error){setMessage('هنگام حذف مشتری خطای ارتباط رخ داد؛ فهرست را بروزرسانی کنید.');setRefresh(value=>value+1);}
  }
  function openOwnerEditor(owner=null){setEditingOwner(owner);setOwnerForm(owner?{full_name:owner.full_name||'',phone:owner.phone||'',notes:owner.notes||''}:{full_name:'',phone:'',notes:''});setShowOwnerForm(true);}
  async function saveOwner(event){
    event.preventDefault();
    if(savingOwner)return;
    if(!ownerForm.full_name.trim()){setMessage('نام مالک الزامی است.');return;}
    const phone=digits(ownerForm.phone.trim()).replace(/[\s()+-]/g,'').replace(/^0098/,'0').replace(/^98/,'0');
    if(phone&&!/^09\d{9}$/.test(phone)){setMessage('شماره همراه مالک معتبر نیست.');return;}
    setSavingOwner(true);
    try{
      const payload={full_name:ownerForm.full_name.trim(),phone:phone||null,notes:ownerForm.notes.trim()||null};
      const result=editingOwner
        ?await supabase.from('owners').update(payload).eq('id',editingOwner.id)
        :await supabase.from('owners').insert(payload).select('id').single();
      if(result.error){setMessage('ذخیره اطلاعات مالک انجام نشد؛ سطح دسترسی مدیر و محدودیت‌های دیتابیس را بررسی کنید.');return;}
      setOwners(items=>editingOwner?items.map(item=>item.id===editingOwner.id?{...item,...payload}:item):[{id:result.data.id,...payload},...items]);
      setShowOwnerForm(false);
      setMessage('اطلاعات مالک ذخیره شد.');
    }catch(error){
      setMessage('خطای غیرمنتظره هنگام ذخیره اطلاعات مالک رخ داد؛ فهرست را بروزرسانی کنید.');
      setRefresh(value=>value+1);
    }finally{setSavingOwner(false);}
  }
  async function deleteOwner(owner){
    if(!window.confirm(`اطلاعات مالک «${owner.full_name}» حذف شود؟ اگر به فایلی متصل باشد حذف انجام نمی‌شود.`))return;
    try{
      const {error}=await supabase.from('owners').delete().eq('id',owner.id);
      if(error){setMessage('حذف مالک انجام نشد؛ ممکن است هنوز به یک یا چند فایل متصل باشد. ابتدا ارتباط فایل‌ها را اصلاح کنید.');return;}
      setOwners(items=>items.filter(item=>item.id!==owner.id));
      setMessage('اطلاعات مالک حذف شد.');
    }catch(error){setMessage('هنگام حذف مالک خطای ارتباط رخ داد؛ فهرست را بروزرسانی کنید.');setRefresh(value=>value+1);}
  }
  function openListingEditor(item=null){setEditingListing(item);setListingImageFiles([]);setListingForm(item?{...emptyListing,...item,area_m2:item.area_m2??'',bedrooms:item.bedrooms??'',floor_number:item.floor_number??'',price:item.price??'',mortgage:item.mortgage??'',monthly_rent:item.monthly_rent??'',owner_id:item.owner_id||'',full_address:item.full_address||'',latitude:item.latitude??'',longitude:item.longitude??''}:{...emptyListing});setShowListingForm(true);}
  async function saveListing(event){
    event.preventDefault();
    if(savingListing)return;
    if(!listingForm.title.trim()||!listingForm.neighborhood.trim()){setMessage('عنوان فایل و محله الزامی است.');return;}
    const numeric=value=>value===''?null:Number(digits(value).replace(/[٬,\s]/g,''));
    const keys=['area_m2','bedrooms','floor_number','price','mortgage','monthly_rent'];
    const nums=Object.fromEntries(keys.map(key=>[key,numeric(String(listingForm[key]??''))]));
    if(keys.some(key=>nums[key]!==null&&(!Number.isFinite(nums[key])||nums[key]<0))){setMessage('مقادیر عددی فایل معتبر نیستند.');return;}
    const lat=listingForm.latitude===''?null:Number(digits(listingForm.latitude));
    const lng=listingForm.longitude===''?null:Number(digits(listingForm.longitude));
    if((lat===null)!==(lng===null)||(lat!==null&&(!Number.isFinite(lat)||lat < -90||lat>90||!Number.isFinite(lng)||lng < -180||lng>180))){setMessage('برای موقعیت دقیق، طول و عرض جغرافیایی معتبر را هر دو وارد کنید.');return;}
    setSavingListing(true);
    try{
      const payload={
        title:listingForm.title.trim(),property_type:listingForm.property_type,category:listingForm.category,deal_type:listingForm.deal_type,
        area_m2:nums.area_m2,area:nums.area_m2,bedrooms:nums.bedrooms,floor_number:nums.floor_number,
        price:nums.price,sale_price:nums.price,mortgage:nums.mortgage,deposit_amount:nums.mortgage,monthly_rent:nums.monthly_rent,
        neighborhood:listingForm.neighborhood.trim(),file_code:listingForm.file_code.trim()||null,
        description:listingForm.description.trim()||null,owner_id:listingForm.owner_id||null
      };
      const result=editingListing
        ?await supabase.from('public_listings').update(payload).eq('id',editingListing.id).select('id').single()
        :await supabase.from('public_listings').insert({...payload,is_published:false}).select('id').single();
      if(result.error){setMessage('ذخیره فایل انجام نشد؛ محدودیت‌های دیتابیس یا دسترسی مدیر را بررسی کنید.');return;}
      const listingId=result.data.id;
      const locationPayload={listing_id:listingId,latitude:lat,longitude:lng,full_address:listingForm.full_address.trim()||null,updated_at:new Date().toISOString()};
      const locationResult=await supabase.from('admin_property_locations').upsert(locationPayload,{onConflict:'listing_id'});
      if(locationResult.error){
        setMessage('فایل ذخیره شد اما نشانی و موقعیت خصوصی ذخیره نشد؛ فایل را ویرایش و دوباره تلاش کنید.');
        setRefresh(value=>value+1);
        return;
      }
      const saved={...payload,id:listingId,is_published:editingListing?.is_published||false,...locationPayload};
      setListings(items=>editingListing?items.map(item=>item.id===listingId?{...item,...saved}:item):[saved,...items]);
      if(listingImageFiles.length){
        const imageResult=await uploadListingImages(listingId,listingImageFiles);
        if(!imageResult){
          setMessage('فایل ذخیره شد اما بارگذاری تصاویر کامل نشد؛ از بخش ویرایش دوباره تلاش کنید.');
          setRefresh(value=>value+1);
          return;
        }
      }
      setListingImageFiles([]);
      setShowListingForm(false);
      setMessage('فایل ذخیره شد و تا زمان انتشار، پیش‌نویس باقی می‌ماند.');
    }catch(error){
      setMessage('خطای غیرمنتظره هنگام ذخیره فایل رخ داد. وضعیت فایل را با بروزرسانی پنل بررسی کنید.');
      setRefresh(value=>value+1);
    }finally{
      setSavingListing(false);
    }
  }
  async function uploadListingImages(listingId,files){
    const existing=listingImages[listingId]||[];
    if(existing.length+files.length>12){setMessage('برای هر فایل حداکثر ۱۲ تصویر مجاز است.');return false;}
    if(files.some(file=>!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024)){setMessage('تصاویر باید JPG، PNG یا WebP و حداکثر ۱۰ مگابایت باشند.');return false;}
    setSavingImages(true);
    const uploaded=[];
    try{
      for(let i=0;i<files.length;i++){
        const file=files[i],ext=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':'webp';
        const path=listingId+'/'+Date.now()+'-'+i+'.'+ext;
        const {error}=await supabase.storage.from('property-images').upload(path,file,{cacheControl:'3600',upsert:false,contentType:file.type});
        if(error)throw error;
        const {data}=supabase.storage.from('property-images').getPublicUrl(path);
        uploaded.push({path,image_url:data.publicUrl,listing_id:listingId,sort_order:existing.length+i});
      }
      const {data,error}=await supabase.from('listing_images').insert(uploaded.map(({image_url,listing_id,sort_order})=>({image_url,listing_id,sort_order}))).select('id,listing_id,image_url,sort_order');
      if(error)throw error;
      const allUrls=[...existing.map(item=>item.image_url),...(data||[]).map(item=>item.image_url)];
      const {error:syncError}=await supabase.from('public_listings').update({image_urls:allUrls}).eq('id',listingId);
      if(syncError){
        await supabase.from('listing_images').delete().in('id',(data||[]).map(item=>item.id));
        await supabase.storage.from('property-images').remove(uploaded.map(item=>item.path));
        throw syncError;
      }
      setListingImages(current=>({...current,[listingId]:[...(current[listingId]||[]),...(data||[])]}));
      return true;
    }catch(error){
      if(uploaded.length){
        await supabase.storage.from('property-images').remove(uploaded.map(item=>item.path)).catch(()=>{});
      }
      setMessage('بارگذاری تصاویر کامل نشد؛ عملیات نیمه‌تمام پاک‌سازی شد. دوباره تلاش کنید.');
      return false;
    }finally{setSavingImages(false);}
  }
  async function deleteListingImage(image){
    if(!window.confirm('این تصویر از فایل حذف شود؟'))return;
    const original=[...(listingImages[image.listing_id]||[])];
    const remaining=original.filter(item=>item.id!==image.id);
    const restoreOrder=async()=>Promise.all(original.map((item,order)=>supabase.from('listing_images').update({sort_order:order}).eq('id',item.id)));
    try{
      const orderResults=await Promise.all(remaining.map((item,order)=>supabase.from('listing_images').update({sort_order:order}).eq('id',item.id)));
      if(orderResults.some(result=>result.error)){
        const rollback=await restoreOrder();
        setMessage(rollback.some(result=>result.error)?'مرتب‌سازی تصاویر ناموفق بود و بازگردانی کامل نشد؛ بررسی مدیر لازم است.':'حذف تصویر انجام نشد؛ ترتیب قبلی حفظ شد.');
        return;
      }
      const galleryResult=await supabase.from('public_listings').update({image_urls:remaining.map(item=>item.image_url)}).eq('id',image.listing_id);
      if(galleryResult.error){
        const rollback=await restoreOrder();
        setMessage(rollback.some(result=>result.error)?'همگام‌سازی گالری ناموفق بود و بازگردانی ترتیب کامل نشد؛ بررسی مدیر لازم است.':'به‌روزرسانی گالری عمومی انجام نشد؛ ترتیب قبلی حفظ شد.');
        return;
      }
      const {error}=await supabase.from('listing_images').delete().eq('id',image.id);
      if(error){
        const [rollbackOrder,rollbackGallery]=await Promise.all([
          restoreOrder(),
          supabase.from('public_listings').update({image_urls:original.map(item=>item.image_url)}).eq('id',image.listing_id)
        ]);
        setMessage(rollbackOrder.some(result=>result.error)||rollbackGallery.error?'حذف تصویر ناموفق بود و بازگردانی کامل نشد؛ بررسی مدیر لازم است.':'حذف تصویر انجام نشد؛ گالری قبلی بازگردانی شد.');
        return;
      }
      const marker='/storage/v1/object/public/property-images/';
      const path=image.image_url.includes(marker)?decodeURIComponent(image.image_url.split(marker)[1].split('?')[0]):null;
      let cleanupFailed=false;
      if(path){const storageResult=await supabase.storage.from('property-images').remove([path]);cleanupFailed=!!storageResult.error;}
      setListingImages(current=>({...current,[image.listing_id]:remaining.map((item,order)=>({...item,sort_order:order}))}));
      setMessage(cleanupFailed?'تصویر از گالری حذف شد اما پاک‌سازی فایل ذخیره‌سازی نیازمند بررسی است.':'تصویر حذف شد.');
    }catch(error){setMessage('در حذف تصویر خطای غیرمنتظره رخ داد؛ وضعیت گالری را دوباره بررسی کنید.');}
  }
  async function moveListingImage(listingId,index,direction){
    const original=[...(listingImages[listingId]||[])],items=[...original],next=index+direction;
    if(next<0||next>=items.length)return;
    [items[index],items[next]]=[items[next],items[index]];
    try{
      const updates=await Promise.all(items.map((item,order)=>supabase.from('listing_images').update({sort_order:order}).eq('id',item.id)));
      if(updates.some(result=>result.error)){
        const rollback=await Promise.all(original.map((item,order)=>supabase.from('listing_images').update({sort_order:order}).eq('id',item.id)));
        setMessage(rollback.some(result=>result.error)?'ذخیره ترتیب تصاویر ناموفق بود و بازگردانی کامل نشد؛ گالری نیازمند بررسی مدیر است.':'تغییر ترتیب ذخیره نشد؛ ترتیب قبلی بازگردانی شد.');
        return;
      }
      const galleryResult=await supabase.from('public_listings').update({image_urls:items.map(item=>item.image_url)}).eq('id',listingId);
      if(galleryResult.error){
        const rollback=await Promise.all(original.map((item,order)=>supabase.from('listing_images').update({sort_order:order}).eq('id',item.id)));
        setMessage(rollback.some(result=>result.error)?'همگام‌سازی گالری ناموفق بود و بازگردانی ترتیب کامل نشد؛ بررسی مدیر لازم است.':'همگام‌سازی گالری عمومی انجام نشد؛ ترتیب قبلی بازگردانی شد.');
        return;
      }
      setListingImages(current=>({...current,[listingId]:items.map((item,order)=>({...item,sort_order:order}))}));
      setMessage('ترتیب تصاویر ذخیره شد.');
    }catch(error){
      const rollback=await Promise.all(original.map((item,order)=>supabase.from('listing_images').update({sort_order:order}).eq('id',item.id).catch(()=>({error:true}))));
      setMessage(rollback.some(result=>result.error)?'خطای غیرمنتظره و بازگردانی ناقص ترتیب؛ بررسی مدیر لازم است.':'خطای غیرمنتظره؛ ترتیب قبلی بازگردانی شد.');
    }
  }
  async function toggleListingPublished(item){
    const next=!item.is_published;
    if(next&&!window.confirm('این فایل برای عموم منتشر شود؟ پیش از تأیید، محله و اطلاعات عمومی را بررسی کنید.'))return;
    try{
      const {error}=await supabase.from('public_listings').update({is_published:next}).eq('id',item.id);
      if(error){setMessage('تغییر وضعیت انتشار انجام نشد.');return;}
      setListings(items=>items.map(row=>row.id===item.id?{...row,is_published:next}:row));
      setMessage(next?'فایل منتشر شد.':'فایل از انتشار خارج شد.');
    }catch(error){setMessage('هنگام تغییر وضعیت انتشار خطای ارتباط رخ داد؛ وضعیت فایل را بروزرسانی کنید.');setRefresh(value=>value+1);}
  }
  async function deleteListing(item){
    if(!window.confirm('فایل «'+item.title+'» حذف شود؟ این عملیات قابل بازگشت نیست.'))return;
    const images=listingImages[item.id]||[];
    try{
      const {error}=await supabase.from('public_listings').delete().eq('id',item.id);
      if(error){setMessage('حذف فایل انجام نشد. ابتدا وابستگی‌های آن را بررسی کنید.');return;}
      setListingImages(current=>{const next={...current};delete next[item.id];return next;});
      setListings(items=>items.filter(row=>row.id!==item.id));
      const marker='/storage/v1/object/public/property-images/';
      const paths=images.map(image=>image.image_url.includes(marker)?decodeURIComponent(image.image_url.split(marker)[1].split('?')[0]):null).filter(Boolean);
      if(paths.length){
        const cleanup=await supabase.storage.from('property-images').remove(paths);
        setMessage(cleanup.error?'فایل ملکی حذف شد؛ پاک‌سازی برخی تصاویر ذخیره‌سازی نیازمند بررسی است.':'فایل و تصاویر وابسته حذف شدند.');
      }else setMessage('فایل ملکی حذف شد.');
    }catch(error){
      setMessage('هنگام حذف فایل خطای ارتباط رخ داد؛ وضعیت فایل را بروزرسانی و دوباره بررسی کنید.');
      setRefresh(value=>value+1);
    }
  }
  const ownerById=new Map(owners.map(owner=>[owner.id,owner]));const mappedListings=listings.filter(item=>item.latitude!=null&&item.longitude!=null&&Number.isFinite(Number(item.latitude))&&Number.isFinite(Number(item.longitude)));
  const normalizedListingQuery=listingQuery.trim().toLocaleLowerCase('fa-IR');
  const visibleListings=listings.filter(item=>{
    const matchesStatus=listingStatusFilter==='all'||(listingStatusFilter==='published'?item.is_published:!item.is_published);
    const searchable=[item.title,item.neighborhood,item.file_code,item.property_type,item.category].filter(Boolean).join(' ').toLocaleLowerCase('fa-IR');
    return matchesStatus&&(!normalizedListingQuery||searchable.includes(normalizedListingQuery));
  });
  const todayKey=(()=>{const now=new Date();return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');})();
  const normalizedRequestQuery=digits(requestQuery.trim()).toLocaleLowerCase('fa-IR');
  const visibleRequests=requests.filter(item=>{
    const status=item.status||'جدید';
    const matchesStatus=requestStatusFilter==='all'||(requestStatusFilter==='pending'&&!['انجام شد','رد شد'].includes(status))||(requestStatusFilter==='new'&&status==='جدید')||(requestStatusFilter==='following'&&status==='در حال پیگیری')||(requestStatusFilter==='done'&&status==='انجام شد')||(requestStatusFilter==='rejected'&&status==='رد شد');
    const searchable=digits([item.customer_name,item.phone,item.request_type,item.property_type,item.applicant_role,item.details].filter(Boolean).join(' ')).toLocaleLowerCase('fa-IR');
    return matchesStatus&&(!normalizedRequestQuery||searchable.includes(normalizedRequestQuery));
  });
  const newRequests=requests.filter(item=>(item.status||'جدید')==='جدید').length;
  const followingRequests=requests.filter(item=>item.status==='در حال پیگیری').length;
  const completedRequests=requests.filter(item=>item.status==='انجام شد').length;
  const pendingRequests=requests.filter(item=>!['انجام شد','رد شد'].includes(item.status||'جدید')).length;
  const publishedListings=listings.filter(item=>item.is_published).length;
  const dueFollowups=customers.filter(item=>item.follow_up_date&&item.follow_up_date<=todayKey).length;
  return <div className="modal-backdrop admin-backdrop"><section className="admin-dashboard" role="dialog" aria-modal="true" aria-label="پنل مدیریت">
    <header className="admin-dashboard-header"><div><span className="eyebrow">مرکز مدیریت و کنترل</span><h2>مدیریت ASGARI HOME</h2><small>{user.email}</small></div><div className="admin-actions"><button className="button button-light" onClick={()=>setRefresh(v=>v+1)}>بروزرسانی اطلاعات</button><button className="button button-outline" onClick={onLogout}><LogOut size={15}/> خروج</button><button className="icon-button" onClick={onClose} aria-label="بستن"><X/></button></div></header>
    <section className={`admin-overview ${overviewExpanded?'is-expanded':'is-collapsed'}`} aria-label="خلاصه وضعیت مدیریت"><div className="admin-overview-heading"><div><strong>نمای کلی دفتر</strong><span>{overviewExpanded?'خلاصه‌ای از وضعیت اطلاعات ثبت‌شده':'خلاصه وضعیت؛ برای مشاهده جزئیات باز کنید'}</span></div><div className="admin-overview-controls"><span className="admin-live-label"><i/> اطلاعات پنل</span><button type="button" className="admin-overview-toggle" aria-expanded={overviewExpanded} aria-controls="admin-overview-details" onClick={()=>setOverviewExpanded(value=>!value)}>{overviewExpanded?'جمع‌کردن':'نمایش جزئیات'}</button></div></div>{overviewExpanded&&<div className="admin-overview-grid" id="admin-overview-details"><article><span>درخواست‌های در انتظار</span><strong>{pendingRequests}</strong><small>نیازمند بررسی و پیگیری</small></article><article><span>فایل‌های منتشرشده</span><strong>{publishedListings}</strong><small>از {listings.length} فایل ثبت‌شده</small></article><article><span>بانک مالکین</span><strong>{owners.length}</strong><small>اطلاعات محرمانه مدیریتی</small></article><article className={dueFollowups?'is-attention':''}><span>پیگیری‌های سررسیدشده</span><strong>{dueFollowups}</strong><small>امروز یا تاریخ گذشته</small></article></div>}</section>
    <div className="admin-section-caption"><strong>بخش‌های مدیریتی</strong><span>برای ورود به هر بخش، گزینه مربوط را انتخاب کنید.</span></div>
    <div className="admin-tabs" role="tablist" aria-label="بخش‌های پنل مدیریت"><button role="tab" aria-selected={tab==='requests'} className={tab==='requests'?'active':''} onClick={()=>setTab('requests')}>درخواست‌ها <b>{requests.length}</b></button><button role="tab" aria-selected={tab==='listings'} className={tab==='listings'?'active':''} onClick={()=>setTab('listings')}>فایل‌های ملکی <b>{listings.length}</b></button><button role="tab" aria-selected={tab==='map'} className={tab==='map'?'active':''} onClick={()=>setTab('map')}>نقشه دقیق <b>{mappedListings.length}</b></button><button role="tab" aria-selected={tab==='owners'} className={tab==='owners'?'active':''} onClick={()=>setTab('owners')}>مالکین <b>{owners.length}</b></button><button role="tab" aria-selected={tab==='customers'} className={tab==='customers'?'active':''} onClick={()=>setTab('customers')}>مشتریان <b>{customers.length}</b></button><button role="tab" aria-selected={tab==='followups'} className={tab==='followups'?'active':''} onClick={()=>setTab('followups')}>یادآوری‌ها <b>{customers.filter(item=>item.follow_up_date).length}</b></button></div>
    {loading?<div className="empty-state">در حال دریافت اطلاعات مدیریتی…</div>:<div className="admin-content">
      {tab==='requests'&&<section className="request-management"><div className="request-summary-grid"><article><span>همه درخواست‌ها</span><strong>{requests.length}</strong></article><article><span>جدید</span><strong>{newRequests}</strong></article><article><span>در حال پیگیری</span><strong>{followingRequests}</strong></article><article><span>انجام‌شده</span><strong>{completedRequests}</strong></article></div><div className="request-admin-filters"><label>جست‌وجوی درخواست<input type="search" value={requestQuery} onChange={e=>setRequestQuery(e.target.value)} placeholder="نام، شماره تماس، نوع ملک یا توضیحات…"/></label><label>فیلتر وضعیت<select value={requestStatusFilter} onChange={e=>setRequestStatusFilter(e.target.value)}><option value="all">همه وضعیت‌ها</option><option value="pending">نیازمند پیگیری</option><option value="new">جدید</option><option value="following">در حال پیگیری</option><option value="done">انجام‌شده</option><option value="rejected">ردشده</option></select></label><span className="request-filter-count">{visibleRequests.length} مورد از {requests.length} درخواست</span></div>{requests.length===0?<div className="empty-state">درخواستی ثبت نشده است.</div>:visibleRequests.length===0?<div className="empty-state">درخواستی با این جست‌وجو یا وضعیت پیدا نشد.</div>:visibleRequests.map(item=><article className="admin-record" key={item.id}><div className="admin-record-title"><strong>{item.customer_name||'بدون نام'} · {item.request_type||'درخواست ملک'}</strong><span>{item.status||'جدید'}</span></div><p>{item.phone||'شماره تماس ثبت نشده'} · {item.property_type||'نوع ملک نامشخص'} · {item.area?item.area+' متر':'متراژ نامشخص'}</p><p>متقاضی: {item.applicant_role||'—'} · رهن: {money(item.deposit_amount)} · اجاره: {money(item.monthly_rent)}</p>{item.details&&<p>{item.details}</p>}{item.latitude!=null&&item.longitude!=null&&<a target="_blank" rel="noreferrer" href={'https://www.google.com/maps?q='+item.latitude+','+item.longitude}>مشاهده موقعیت دقیق درخواست</a>}<div className="admin-record-actions">{item.phone&&<a href={'tel:'+item.phone}>تماس با متقاضی</a>}<select aria-label="وضعیت درخواست" value={item.status||'جدید'} onChange={e=>updateStatus(item.id,e.target.value)}><option>جدید</option><option>در حال پیگیری</option><option>انجام شد</option><option>رد شد</option></select></div></article>)}</section>}
      {tab==='map'&&<section className="admin-exact-map-panel"><div className="admin-exact-map-heading"><strong>نقشه موقعیت دقیق فایل‌ها</strong><span>این نقشه فقط در پنل مدیر و با دسترسی مجاز نمایش داده می‌شود.</span></div>{mappedListings.length?<MapContainer center={[34.1885,48.3764]} zoom={13} scrollWheelZoom={false} className="admin-exact-map"><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{mappedListings.map(item=>{const owner=ownerById.get(item.owner_id);return <CircleMarker key={item.id} center={[Number(item.latitude),Number(item.longitude)]} radius={8} pathOptions={{color:'#8d6b22',fillColor:'#c7a34b',fillOpacity:0.9}}><Popup><div className="admin-map-popup"><strong>{item.title||'فایل ملکی'}</strong><p>{item.neighborhood||'محله ثبت نشده'} · {item.file_code||'بدون کد'}</p>{item.full_address&&<p>{item.full_address}</p>}<p>مختصات: {Number(item.latitude).toFixed(6)} ، {Number(item.longitude).toFixed(6)}</p>{owner&&<p>مالک: {owner.full_name} · {owner.phone||'بدون شماره'}</p>}<button type="button" className="text-action" onClick={()=>openListingEditor(item)}>ویرایش فایل</button></div></Popup></CircleMarker>;})}</MapContainer>:<div className="empty-state">برای فایل‌ها هنوز مختصات دقیق مدیریتی ثبت نشده است.</div>}</section>}
      {tab==='listings'&&<><div className="admin-toolbar"><div><strong>مدیریت فایل‌های ملکی</strong><small className="admin-toolbar-hint">{visibleListings.length} فایل از {listings.length} مورد</small></div><button className="button button-primary" onClick={()=>openListingEditor()}>ثبت فایل جدید</button></div><div className="listing-admin-filters"><label className="listing-admin-search">جست‌وجوی فایل<input type="search" value={listingQuery} onChange={e=>setListingQuery(e.target.value)} placeholder="عنوان، محله یا کد فایل…"/></label><label>وضعیت انتشار<select value={listingStatusFilter} onChange={e=>setListingStatusFilter(e.target.value)}><option value="all">همه فایل‌ها</option><option value="published">منتشرشده</option><option value="draft">پیش‌نویس‌ها</option></select></label></div>{visibleListings.length?visibleListings.map(item=>{const owner=ownerById.get(item.owner_id);return <article className="admin-record" key={item.id}><div className="admin-record-title"><strong>{item.title||'فایل بدون عنوان'}</strong><span>{item.is_published?'منتشرشده':'پیش‌نویس'}</span></div><p>{item.property_type||'نوع ملک نامشخص'} · {item.category||item.deal_type||'نوع معامله نامشخص'} · {item.neighborhood||'محله ثبت نشده'} · {item.file_code||'بدون کد فایل'}</p><p>{item.area_m2??item.area??'—'} مترمربع · {item.is_published?'قابل مشاهده برای عموم':'فقط در پنل مدیریت'}</p><p className="admin-private-detail">نشانی دقیق مدیریتی: {item.full_address||'ثبت نشده'} · مختصات: {item.latitude??'—'} ، {item.longitude??'—'}</p>{(listingImages[item.id]||[])[0]&&<img className="admin-listing-thumb" src={listingImages[item.id][0].image_url} alt="تصویر فایل ملکی" loading="lazy"/>}{owner&&<p>مالک: {owner.full_name} · {owner.phone||'بدون شماره'}</p>}{owner?.phone&&<a href={'tel:'+owner.phone}>تماس با مالک</a>}<div className="admin-record-actions"><button className="text-action" onClick={()=>openListingEditor(item)}>ویرایش</button><button className="text-action" onClick={()=>toggleListingPublished(item)}>{item.is_published?'عدم انتشار':'انتشار'}</button><button className="text-action danger" onClick={()=>deleteListing(item)}>حذف</button></div></article>}) : <div className="empty-state">{listings.length?'با این جست‌وجو یا فیلتر فایلی پیدا نشد.':'هنوز فایلی ثبت نشده است.'}</div>}</>}
      {tab==='owners'&&<><div className="admin-toolbar"><strong>مدیریت اطلاعات مالکین</strong><button className="button button-primary" onClick={()=>openOwnerEditor()}>ثبت مالک جدید</button></div>{owners.length?owners.map(owner=><article className="admin-record" key={owner.id}><div className="admin-record-title"><strong>{owner.full_name}</strong><span>{owner.phone||'بدون شماره تماس'}</span></div>{owner.notes&&<p>{owner.notes}</p>}<div className="admin-record-actions">{owner.phone&&<a href={'tel:'+owner.phone}>تماس با مالک</a>}<span><button className="text-action" onClick={()=>openOwnerEditor(owner)}>ویرایش</button><button className="text-action danger" onClick={()=>deleteOwner(owner)}>حذف</button></span></div></article>):<div className="empty-state">هنوز اطلاعات مالکی ثبت نشده است.</div>}</>}
      {tab==='customers'&&<><div className="admin-toolbar"><strong>مدیریت ارتباط با مشتریان</strong><button className="button button-primary" onClick={()=>openCustomerEditor()}>ثبت مشتری جدید</button></div>{customers.length?customers.map(customer=><article className="admin-record" key={customer.id}><div className="admin-record-title"><strong>{customer.full_name}</strong><span>{customer.status||'جدید'}</span></div><p>{customer.phone} · {customer.demand||'نوع درخواست ثبت نشده'} · {customer.property_type||'نوع ملک نامشخص'}</p><p>بودجه: {money(customer.budget)} تومان · محله: {customer.neighborhood||'—'} · پیگیری: {customer.follow_up_date||'تعیین نشده'}</p>{customer.notes&&<p>{customer.notes}</p>}<div className="admin-record-actions"><a href={'tel:'+customer.phone}>تماس با مشتری</a><span><button className="text-action" onClick={()=>openCustomerEditor(customer)}>ویرایش</button><button className="text-action danger" onClick={()=>deleteCustomer(customer)}>حذف</button></span></div></article>):<div className="empty-state">هنوز مشتری‌ای ثبت نشده است.</div>}</>}
      {tab==='followups'&&(()=>{const scheduled=customers.filter(item=>item.follow_up_date).sort((a,b)=>a.follow_up_date.localeCompare(b.follow_up_date));const now=new Date();const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');return scheduled.length?scheduled.map(customer=>{const overdue=customer.follow_up_date<today;const dueToday=customer.follow_up_date===today;return <article className="admin-record" key={customer.id}><div className="admin-record-title"><strong>{customer.full_name}</strong><span>{overdue?'عقب‌افتاده':dueToday?'امروز':'آینده'} · {customer.follow_up_date}</span></div><p>{customer.phone} · {customer.demand||'بدون نوع درخواست'} · وضعیت: {customer.status||'جدید'}</p><div className="admin-record-actions"><a href={'tel:'+customer.phone}>تماس با مشتری</a><button className="text-action" onClick={()=>openCustomerEditor(customer)}>ویرایش پیگیری</button></div></article>}) : <div className="empty-state">تاریخ پیگیری ثبت‌شده‌ای وجود ندارد.</div>})()}
    </div>}{message&&<div className="form-message">{message}</div>}
    {showListingForm&&<div className="crm-modal-backdrop"><form className="crm-modal" onSubmit={saveListing}><div className="admin-record-title"><strong>{editingListing?'ویرایش فایل ملکی':'ثبت فایل ملکی جدید'}</strong><button type="button" className="icon-button" onClick={()=>setShowListingForm(false)} aria-label="بستن">×</button></div><div className="crm-form-grid"><div className="crm-form-section-title"><strong>۱. مشخصات پایه ملک</strong><span>عنوان، نوع ملک، معامله و محل قرارگیری فایل</span></div><label>عنوان فایل<input required value={listingForm.title} onChange={e=>setListingForm(v=>({...v,title:e.target.value}))}/></label><label>نوع ملک<select value={listingForm.property_type} onChange={e=>setListingForm(v=>({...v,property_type:e.target.value}))}><option>آپارتمان</option><option>خانه</option><option>زمین</option><option>مغازه تجاری</option><option>باغ</option><option>ویلا</option></select></label><label>نوع معامله<select value={listingForm.category} onChange={e=>setListingForm(v=>({...v,category:e.target.value,deal_type:e.target.value}))}><option>فروش</option><option>رهن و اجاره</option></select></label><label>محله<input required value={listingForm.neighborhood} onChange={e=>setListingForm(v=>({...v,neighborhood:e.target.value}))}/></label><label>کد فایل<input value={listingForm.file_code} onChange={e=>setListingForm(v=>({...v,file_code:e.target.value}))}/></label><label>مالک فایل<select value={listingForm.owner_id} onChange={e=>setListingForm(v=>({...v,owner_id:e.target.value}))}><option value="">بدون اتصال به مالک</option>{owners.map(owner=><option key={owner.id} value={owner.id}>{owner.full_name} · {owner.phone||'بدون شماره'}</option>)}</select></label><div className="crm-form-section-title"><strong>۲. مشخصات و قیمت‌گذاری</strong><span>اطلاعات متراژ، امکانات و مبالغ معامله</span></div><label>متراژ (مترمربع)<input inputMode="decimal" value={listingForm.area_m2} onChange={e=>setListingForm(v=>({...v,area_m2:e.target.value}))}/></label><label>تعداد اتاق<input inputMode="numeric" value={listingForm.bedrooms} onChange={e=>setListingForm(v=>({...v,bedrooms:e.target.value}))}/></label><label>طبقه<input inputMode="numeric" value={listingForm.floor_number} onChange={e=>setListingForm(v=>({...v,floor_number:e.target.value}))}/></label><label>قیمت فروش (تومان)<input inputMode="numeric" value={listingForm.price} onChange={e=>setListingForm(v=>({...v,price:e.target.value}))}/></label><label>مبلغ رهن (تومان)<input inputMode="numeric" value={listingForm.mortgage} onChange={e=>setListingForm(v=>({...v,mortgage:e.target.value}))}/></label><label>اجاره ماهانه (تومان)<input inputMode="numeric" value={listingForm.monthly_rent} onChange={e=>setListingForm(v=>({...v,monthly_rent:e.target.value}))}/></label><div className="crm-form-section-title"><strong>۳. اطلاعات محرمانه و موقعیت</strong><span>این اطلاعات فقط در بخش مدیریتی ثبت و نگهداری می‌شوند.</span></div><label className="crm-notes">نشانی دقیق (فقط مدیران)<input value={listingForm.full_address} onChange={e=>setListingForm(v=>({...v,full_address:e.target.value}))}/></label><label>عرض جغرافیایی دقیق (فقط مدیران)<input inputMode="decimal" value={listingForm.latitude} onChange={e=>setListingForm(v=>({...v,latitude:e.target.value}))}/></label><label>طول جغرافیایی دقیق (فقط مدیران)<input inputMode="decimal" value={listingForm.longitude} onChange={e=>setListingForm(v=>({...v,longitude:e.target.value}))}/></label><div className="crm-form-section-title"><strong>۴. معرفی عمومی و تصاویر</strong><span>متن این قسمت برای معرفی فایل به مشتریان استفاده می‌شود.</span></div><label className="crm-notes">توضیحات عمومی ملک<textarea rows="3" value={listingForm.description} onChange={e=>setListingForm(v=>({...v,description:e.target.value}))}/></label></div><section className="listing-image-manager"><strong>تصاویر فایل</strong><p>حداکثر ۱۲ تصویر برای هر فایل؛ فرمت JPG، PNG یا WebP و حداکثر ۱۰ مگابایت برای هر تصویر. اولین تصویر، تصویر اصلی خواهد بود. تصاویر قبل از انتشار نیز در پیش‌نویس ذخیره می‌شوند.</p>{editingListing&&((listingImages[editingListing.id]||[]).length>0)?<div className="listing-image-grid">{(listingImages[editingListing.id]||[]).map((image,index)=><div className="listing-image-item" key={image.id}><img src={image.image_url} alt={'تصویر فایل '+(index+1)} loading="lazy"/><small>{index===0?'تصویر اصلی':'تصویر '+(index+1)}</small><div><button type="button" className="text-action" disabled={index===0} onClick={()=>moveListingImage(editingListing.id,index,-1)}>←</button><button type="button" className="text-action" disabled={index===(listingImages[editingListing.id]||[]).length-1} onClick={()=>moveListingImage(editingListing.id,index,1)}>→</button><button type="button" className="text-action danger" onClick={()=>deleteListingImage(image)}>حذف</button></div></div>)}</div>:<p>هنوز تصویری برای این فایل ثبت نشده است.</p>}<label>افزودن تصاویر<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>{const files=Array.from(e.target.files||[]);const current=(editingListing&&listingImages[editingListing.id]||[]).length;if(current+files.length>12){setListingImageFiles([]);setMessage("حداکثر ۱۲ تصویر برای هر فایل مجاز است.");e.target.value="";return;}if(files.some(file=>!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>10*1024*1024)){setListingImageFiles([]);setMessage("هر تصویر باید JPG، PNG یا WebP و حداکثر ۱۰ مگابایت باشد.");e.target.value="";return;}setListingImageFiles(files);}}/></label>{listingImageFiles.length>0&&<small>انتخاب‌شده: {listingImageFiles.length} تصویر</small>}</section><div className="crm-modal-actions"><button type="button" className="button button-light" onClick={()=>setShowListingForm(false)}>انصراف</button><button className="button button-primary" disabled={savingListing||savingImages}>{savingListing||savingImages?'در حال ذخیره…':'ذخیره پیش‌نویس'}</button></div></form></div>}
    {showOwnerForm&&<div className="crm-modal-backdrop"><form className="crm-modal" onSubmit={saveOwner}><div className="admin-record-title"><strong>{editingOwner?'ویرایش اطلاعات مالک':'ثبت مالک جدید'}</strong><button type="button" className="icon-button" onClick={()=>setShowOwnerForm(false)} aria-label="بستن">×</button></div><div className="crm-form-grid"><label>نام و نام خانوادگی<input required value={ownerForm.full_name} onChange={e=>setOwnerForm(v=>({...v,full_name:e.target.value}))}/></label><label>شماره همراه<input type="tel" inputMode="tel" value={ownerForm.phone} onChange={e=>setOwnerForm(v=>({...v,phone:e.target.value}))}/></label><label className="crm-notes">توضیحات<textarea rows="3" value={ownerForm.notes} onChange={e=>setOwnerForm(v=>({...v,notes:e.target.value}))}/></label></div><div className="crm-modal-actions"><button type="button" className="button button-light" onClick={()=>setShowOwnerForm(false)}>انصراف</button><button className="button button-primary" disabled={savingOwner}>{savingOwner?'در حال ذخیره…':'ذخیره مالک'}</button></div></form></div>}
    {showCustomerForm&&<div className="crm-modal-backdrop"><form className="crm-modal" onSubmit={saveCustomer}><div className="admin-record-title"><strong>{editingCustomer?'ویرایش مشتری':'ثبت مشتری جدید'}</strong><button type="button" className="icon-button" onClick={()=>setShowCustomerForm(false)} aria-label="بستن">×</button></div><div className="crm-form-grid"><label>نام و نام خانوادگی<input required value={customerForm.full_name} onChange={e=>setCustomerForm(v=>({...v,full_name:e.target.value}))}/></label><label>شماره تماس<input required type="tel" inputMode="tel" value={customerForm.phone} onChange={e=>setCustomerForm(v=>({...v,phone:e.target.value}))}/></label><label>نوع درخواست<input value={customerForm.demand} onChange={e=>setCustomerForm(v=>({...v,demand:e.target.value}))} placeholder="خرید، فروش، رهن یا اجاره"/></label><label>بودجه (تومان)<input inputMode="numeric" value={customerForm.budget} onChange={e=>setCustomerForm(v=>({...v,budget:e.target.value}))}/></label><label>نوع ملک<input value={customerForm.property_type} onChange={e=>setCustomerForm(v=>({...v,property_type:e.target.value}))}/></label><label>محله موردنظر<input value={customerForm.neighborhood} onChange={e=>setCustomerForm(v=>({...v,neighborhood:e.target.value}))}/></label><label>وضعیت مشتری<select value={customerForm.status} onChange={e=>setCustomerForm(v=>({...v,status:e.target.value}))}>{['جدید','در حال پیگیری','مشتری جدی','معامله انجام شد','بایگانی'].map(value=><option key={value}>{value}</option>)}</select></label><label>تاریخ پیگیری<input type="date" value={customerForm.follow_up_date} onChange={e=>setCustomerForm(v=>({...v,follow_up_date:e.target.value}))}/></label><label className="crm-notes">توضیحات<textarea rows="3" value={customerForm.notes} onChange={e=>setCustomerForm(v=>({...v,notes:e.target.value}))}/></label></div><div className="crm-modal-actions"><button type="button" className="button button-light" onClick={()=>setShowCustomerForm(false)}>انصراف</button><button className="button button-primary" disabled={savingCustomer}>{savingCustomer?'در حال ذخیره…':'ذخیره مشتری'}</button></div></form></div>}
  </section></div>;
}
