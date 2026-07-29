import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/axios';
import { 
  ShieldCheckIcon, 
  UserIcon, 
  IdentificationIcon,
  CameraIcon,
  ExclamationCircleIcon,
  ArrowPathIcon,
  PlusIcon,
  TrashIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
  ClipboardDocumentCheckIcon,
  CheckBadgeIcon,
  ScaleIcon,
  FingerPrintIcon
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (name: string) => `var(--${name})`;

interface Person {
  id?: string | number | null;
  full_name: string;
  national_id: string;
  father_name?: string | null;
  mother_name?: string | null;
  birth_date?: string | null;
  birth_place?: string | null;
  registry_office?: string | null;
  registry_number?: string | null;
  gender?: string | null;
  face_color?: string | null;
  eye_color?: string | null;
  distinctive_marks?: string | null;
  issue_date?: string | null;
  address?: string;
  phone?: string;
  risk_level?: 'high' | 'low' | string;
  is_ocr?: boolean;
  confidence?: number;
}

interface GoldItem {
  type: string;
  weight: string;
  karat: string;
  description: string;
  image_data?: string;
  image_preview?: string;
  phash?: string;
  dhash?: string;
  ahash?: string;
}

interface Shop {
  id: string | number;
  name: string;
  location?: string | null;
}

const emptyPersonDraft: Person = {
  id: null,
  full_name: '',
  national_id: '',
  father_name: '',
  mother_name: '',
  birth_date: '',
  birth_place: '',
  registry_office: '',
  registry_number: '',
  gender: '',
  face_color: '',
  eye_color: '',
  distinctive_marks: '',
  issue_date: '',
  address: '',
  phone: '',
};

const CreateReport: React.FC = () => {
  usePageTitle('reports/create');
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProcessingOcr, setIsProcessingOcr] = useState(false);

  // Form State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Person[]>([]);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedShopId, setSelectedShopId] = useState<string>('');
  const [isManualPerson, setIsManualPerson] = useState(false);
  const [manualPerson, setManualPerson] = useState<Person>(emptyPersonDraft);
  
  const [goldItems, setGoldItems] = useState<GoldItem[]>([{ type: 'ring', weight: '', karat: '21', description: '', phash: '' }]);
  const [suspicionReasons, setSuspicionReasons] = useState<string[]>([]);
  const [details, setDetails] = useState('');
  const [hasInvoice, setHasInvoice] = useState(true);

  useEffect(() => {
    const fetchShops = async () => {
      try {
        const res = await api.get('/api/shops?per_page=100');
        const shopList = Array.isArray(res.data?.data) ? res.data.data : (Array.isArray(res.data) ? res.data : []);
        setShops(shopList);
        if (shopList.length === 1) {
          setSelectedShopId(String(shopList[0].id));
        }
      } catch (err) {
        console.error('Shops Load Error:', err);
      }
    };

    fetchShops();
  }, []);

  // Search Logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length >= 2) {
        try {
          const res = await api.get(`/api/persons/search?q=${encodeURIComponent(searchQuery)}`);
          setSearchResults(res.data);
        } catch (err) {
          console.error('Search Error:', err);
        }
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleOcrUpload = async (file: File, type: 'id' | 'gold') => {
    setIsProcessingOcr(true);
    const body = new FormData();
    body.append('file', file);
    const imageData = type === 'gold' ? await readFileAsDataUrl(file) : null;

    if (type === 'gold' && imageData) {
      const updated = [...goldItems];
      const last = updated[updated.length - 1];
      last.image_data = imageData;
      last.image_preview = imageData;
      setGoldItems(updated);
    }
    
    try {
      const endpoint = type === 'id'
        ? '/api/ocr/id-card'
        : '/api/ocr/gold';
      const res = await api.post(endpoint, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const data = res.data.data ?? res.data;
      
      if (type === 'id') {
        setManualPerson({
          id: null,
          full_name: data.full_name || '',
          national_id: data.national_id || '',
          father_name: data.father_name || '',
          mother_name: data.mother_name || '',
          birth_date: data.birth_date || '',
          birth_place: data.birth_place || '',
          registry_office: data.registry_office || '',
          registry_number: data.registry_number || '',
          gender: data.gender || '',
          face_color: data.face_color || '',
          eye_color: data.eye_color || '',
          distinctive_marks: data.distinctive_marks || '',
          issue_date: data.issue_date || '',
          address: data.address || '',
          phone: '',
          is_ocr: true,
          confidence: res.data.confidence ?? data.confidence
        });
        setSelectedPerson(null);
        setIsManualPerson(true);
      } else {
        const updated = [...goldItems];
        const last = updated[updated.length - 1];
        if (imageData) {
          last.image_data = imageData;
          last.image_preview = imageData;
        }
        last.phash = data.image_hashes?.phash;
        last.dhash = data.image_hashes?.dhash;
        last.ahash = data.image_hashes?.ahash;
        last.description = data.engravings || '';
        setGoldItems(updated);
      }
    } catch (err) {
      console.error('OCR Error:', err);
      alert('خطأ في خدمة المسح الضوئي. يرجى إدخال البيانات يدوياً.');
    } finally {
      setIsProcessingOcr(false);
    }
  };

  const addGoldItem = () => {
    setGoldItems([...goldItems, { type: 'ring', weight: '', karat: '21', description: '' }]);
  };

  const removeGoldItem = (index: number) => {
    setGoldItems(goldItems.filter((_, i) => i !== index));
  };

  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  };

  const updateManualPerson = (field: keyof Person, value: string) => {
    setManualPerson((current) => ({ ...current, [field]: value }));
  };

  const toggleReason = (reason: string) => {
    if (suspicionReasons.includes(reason)) {
      setSuspicionReasons(suspicionReasons.filter(r => r !== reason));
    } else {
      setSuspicionReasons([...suspicionReasons, reason]);
    }
  };

  const getApiErrorMessage = (error: any) => {
    const responseData = error?.response?.data;
    const validationErrors = responseData?.errors;
    if (validationErrors && typeof validationErrors === 'object') {
      return Object.values(validationErrors).flat().join('\n');
    }
    return responseData?.message || 'خطأ في إرسال البلاغ.';
  };

  const handleSubmit = async () => {
    if (!selectedPerson && !isManualPerson) return alert('يرجى تحديد الشخص');
    if (suspicionReasons.length === 0) return alert('يرجى تحديد سبب واحد على الأقل للاشتباه');

    setIsSubmitting(true);
    try {
      const preparedGoldItems = goldItems
        .filter(item =>
          item.weight.trim() !== '' ||
          item.description.trim() !== '' ||
          Boolean(item.image_data) ||
          Boolean(item.phash || item.dhash || item.ahash)
        )
        .map(item => ({
          ...item,
          image_preview: undefined,
          weight: Number(item.weight)
        }))
        .filter(item => Number.isFinite(item.weight) && item.weight > 0);

      await api.post('/api/reports', {
        shop_id: selectedShopId || undefined,
        person_id: selectedPerson?.id,
        person_data: !selectedPerson?.id ? {
          full_name: isManualPerson ? manualPerson.full_name : selectedPerson?.full_name,
          national_id: isManualPerson ? manualPerson.national_id : selectedPerson?.national_id,
          father_name: isManualPerson ? manualPerson.father_name : selectedPerson?.father_name,
          mother_name: isManualPerson ? manualPerson.mother_name : selectedPerson?.mother_name,
          birth_date: isManualPerson ? manualPerson.birth_date : selectedPerson?.birth_date,
          birth_place: isManualPerson ? manualPerson.birth_place : selectedPerson?.birth_place,
          registry_office: isManualPerson ? manualPerson.registry_office : selectedPerson?.registry_office,
          registry_number: isManualPerson ? manualPerson.registry_number : selectedPerson?.registry_number,
          gender: isManualPerson ? manualPerson.gender : selectedPerson?.gender,
          face_color: isManualPerson ? manualPerson.face_color : selectedPerson?.face_color,
          eye_color: isManualPerson ? manualPerson.eye_color : selectedPerson?.eye_color,
          distinctive_marks: isManualPerson ? manualPerson.distinctive_marks : selectedPerson?.distinctive_marks,
          issue_date: isManualPerson ? manualPerson.issue_date : selectedPerson?.issue_date,
          address: isManualPerson ? manualPerson.address : selectedPerson?.address,
          phone: isManualPerson ? manualPerson.phone : selectedPerson?.phone
        } : null,
        suspicion_reasons: suspicionReasons,
        has_invoice: hasInvoice,
        details: details,
        gold_items: preparedGoldItems
      });

      navigate('/reports');
    } catch (err) {
      console.error('Submit Error:', err);
      alert(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { id: 1, name: 'هوية المتعامل', icon: UserIcon },
    { id: 2, name: 'بيانات الذهب', icon: ClipboardDocumentCheckIcon },
    { id: 3, name: 'التقييم الأمني', icon: ShieldCheckIcon },
  ];

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32" dir="rtl">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div style={{ backgroundColor: v('gold') }} className="w-2 h-2 rounded-full animate-pulse" />
            <span style={{ color: v('gold') }} className="meta-label opacity-40 uppercase tracking-[0.3em]">فتح ملف جنائي جديد</span>
          </div>
          <h1 style={{ color: v('text-primary') }} className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter">تسجيل بلاغ مركزي</h1>
          <p style={{ color: v('text-muted') }} className="text-xs font-bold uppercase tracking-[0.2em] max-w-xl leading-relaxed">
            إجراءات التحقق الأمني الرقمي الموحدة والمدعومة بالذكاء الاصطناعي
          </p>
        </div>
        
        {/* Step Indicator */}
        <div style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} className="flex items-center gap-1 md:gap-2 p-1.5 md:p-2 rounded-2xl border backdrop-blur-xl overflow-x-auto">
          {steps.map((s, i) => (
            <React.Fragment key={s.id}>
              <div 
                style={step === s.id ? { backgroundColor: v('gold'), boxShadow: `0 8px 20px ${v('gold-dim')}` } : {}}
                className="flex items-center gap-2 md:gap-3 px-3 md:px-6 py-2 md:py-2.5 rounded-xl transition-all shrink-0"
              >
                <div 
                  style={{
                    backgroundColor: step === s.id ? v('bg-page') : step > s.id ? v('emerald-bg') : v('bg-input'),
                    borderColor: step === s.id ? v('border-strong') : step > s.id ? v('emerald-bg') : v('border'),
                    color: step === s.id ? v('text-primary') : step > s.id ? v('emerald') : v('text-muted')
                  }}
                  className="w-7 h-7 md:w-8 md:h-8 rounded-lg flex items-center justify-center meta-label font-black transition-all border shrink-0"
                >
                  {step > s.id ? <CheckCircleIcon className="w-4 h-4 md:w-5 md:h-5" /> : `0${s.id}`}
                </div>
                <span 
                  style={{ color: step === s.id ? v('text-on-gold') : v('text-muted') }}
                  className="meta-label uppercase tracking-widest whitespace-nowrap text-[10px] md:text-xs"
                >
                  {s.name}
                </span>
              </div>
              {i < steps.length - 1 && <div style={{ backgroundColor: v('border') }} className="w-2 md:w-4 h-px shrink-0" />}
            </React.Fragment>
          ))}
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden border rounded-[40px] mx-2 backdrop-blur-sm"
          style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-lg') }}
        >
          {/* Main Form Content */}
          <div className="p-4 md:p-8 lg:p-16 space-y-16">
            {step === 1 && (
              <div className="space-y-16">
                <div className="flex items-center gap-8">
                  <div style={{ backgroundColor: v('gold-glow'), borderColor: v('border'), color: v('gold') }} className="p-5 rounded-3xl border shadow-2xl">
                    <IdentificationIcon className="w-10 h-10" />
                  </div>
                  <div>
                    <h2 style={{ color: v('text-primary') }} className="text-3xl font-black tracking-tighter">التحقق من هوية المتعامل</h2>
                    <p style={{ color: v('text-secondary') }} className="meta-label opacity-40 uppercase tracking-[0.3em] mt-2">مطابقة البيانات حيوياً مع السجل المدني والجنائي المركزي</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                  {/* OCR Upload Zone */}
                  <div className="space-y-6">
                    <div className="flex items-center justify-between px-1">
                       <label style={{ color: v('text-secondary') }} className="meta-label uppercase tracking-widest">المسح الضوئي الذكي (AI OCR)</label>
                       <div className="flex items-center gap-2">
                           <div className="w-1 h-1 rounded-full animate-ping" style={{ backgroundColor: v('emerald') }} />
                           <span className="meta-label" style={{ color: v('emerald') }}>محرك التحقق نشط</span>
                       </div>
                    </div>
                    <motion.div 
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      style={{
                        backgroundColor: isProcessingOcr ? v('gold-dim') : v('bg-sidebar'),
                        borderColor: isProcessingOcr ? v('gold') : v('border')
                      }}
                      className="h-[380px] border-2 border-dashed rounded-[3rem] flex flex-col items-center justify-center gap-10 transition-all relative overflow-hidden group hover:brightness-110"
                    >
                      {/* Decorative Background */}
                      <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
                         <FingerPrintIcon className="w-full h-full scale-110" />
                      </div>

                      {isProcessingOcr ? (
                        <div className="flex flex-col items-center gap-8 relative z-10">
                          <div className="relative">
                            <div style={{ backgroundColor: v('gold-bright') }} className="absolute inset-0 blur-3xl opacity-30 animate-pulse" />
                            <ArrowPathIcon style={{ color: v('gold') }} className="w-20 h-20 animate-spin relative z-10" />
                          </div>
                          <div className="text-center space-y-3">
                            <span style={{ color: v('text-primary') }} className="text-sm font-black uppercase tracking-[0.3em] block">جاري معالجة البيانات السيادية...</span>
                            <span style={{ color: v('text-secondary') }} className="meta-label block">تحليل الأنماط الحيوية وتدقيق الرقم الوطني</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} className="p-10 rounded-[2.5rem] border group-hover:scale-110 transition-all shadow-2xl relative z-10">
                            <CameraIcon style={{ color: v('gold') }} className="w-16 h-16 opacity-20 group-hover:opacity-100 transition-all" />
                          </div>
                          <div className="text-center space-y-4 px-12 relative z-10">
                            <div style={{ color: v('text-primary') }} className="font-black text-lg tracking-tight">إدراج صورة الهوية الشخصية</div>
                            <p style={{ color: v('text-muted') }} className="meta-label leading-relaxed max-w-sm mx-auto">اسحب الملف هنا أو انقر للإلتقاط. سيتم ملء البيانات آلياً وتدقيقها أمنياً فوراً.</p>
                          </div>
                        </>
                      )}
                      {!isProcessingOcr && (
                        <div className="flex flex-col sm:flex-row gap-3 justify-center relative z-10">
                          <button
                            type="button"
                            onClick={() => document.getElementById('id-upload-file')?.click()}
                            className="px-5 py-3 rounded-2xl meta-label border transition-all hover:brightness-110"
                            style={{ backgroundColor: v('gold-glow'), borderColor: v('gold-dim'), color: v('gold') }}
                          >
                            رفع من الملفات
                          </button>
                          <button
                            type="button"
                            onClick={() => document.getElementById('id-upload-camera')?.click()}
                            className="px-5 py-3 rounded-2xl meta-label border transition-all hover:brightness-110"
                            style={{ backgroundColor: v('emerald-bg'), borderColor: v('emerald'), color: v('emerald') }}
                          >
                            تصوير بالكاميرا
                          </button>
                        </div>
                      )}
                      <input id="id-upload-file" type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleOcrUpload(e.target.files[0], 'id')} />
                      <input id="id-upload-camera" type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && handleOcrUpload(e.target.files[0], 'id')} />
                    </motion.div>
                  </div>

                  {/* Manual Entry/Search */}
                  <div className="space-y-10">
                    <div className="flex items-center justify-between px-1">
                      <label style={{ color: v('gold') }} className="meta-label opacity-60 uppercase tracking-widest">قاعدة بيانات المتعاملين</label>
                      <button 
                        onClick={() => { setIsManualPerson(!isManualPerson); setSelectedPerson(null); }}
                        style={{
                          backgroundColor: isManualPerson ? v('red-bg') : v('gold-glow'),
                          borderColor: isManualPerson ? v('red-bg') : v('border'),
                          color: isManualPerson ? v('red') : v('gold')
                        }}
                        className="px-4 py-1.5 rounded-full meta-label border transition-all hover:brightness-110"
                      >
                        {isManualPerson ? 'استخدام البحث المركزي' : 'تسجيل متعامل غير مدرج'}
                      </button>
                    </div>

                    {isManualPerson ? (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                        {manualPerson.is_ocr && (
                          <div
                            className="rounded-2xl border px-5 py-4 flex items-center justify-between gap-4"
                            style={{ backgroundColor: v('emerald-bg'), borderColor: v('emerald-bg'), color: v('emerald') }}
                          >
                            <div className="flex items-center gap-3">
                              <CheckBadgeIcon className="w-5 h-5" />
                              <span className="meta-label">تم استخراج البيانات عبر OCR — يمكنك تعديل أي حقل قبل الحفظ</span>
                            </div>
                            {manualPerson.confidence && (
                              <span className="text-xs font-black">{Math.round(manualPerson.confidence * 100)}%</span>
                            )}
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {[
                            ['full_name', 'الاسم والكنية', 'الاسم كما هو في الهوية...'],
                            ['national_id', 'الرقم الوطني / رقم الهوية', 'أدخل الرقم الوطني أو رقم الهوية...'],
                            ['father_name', 'اسم الأب', 'اسم الأب...'],
                            ['mother_name', 'اسم الأم', 'اسم الأم...'],
                            ['birth_date', 'تاريخ الولادة', 'مثال: 1990-01-06'],
                            ['birth_place', 'محل الولادة', 'مثال: حمص'],
                            ['registry_office', 'الأمانة', 'مثال: حمص'],
                            ['registry_number', 'القيد', 'رقم أو اسم القيد...'],
                            ['gender', 'الجنس', 'ذكر / أنثى'],
                            ['face_color', 'لون الوجه', 'مثال: أبيض'],
                            ['eye_color', 'لون العينين', 'مثال: أخضر'],
                            ['distinctive_marks', 'علامات مميزة', 'أي علامات موجودة على الهوية...'],
                            ['issue_date', 'تاريخ المنح', 'مثال: 2013-04-02'],
                            ['phone', 'رقم الهاتف', '+963 9xx xxx xxx'],
                          ].map(([field, label, placeholder]) => (
                            <div className="space-y-3" key={field}>
                              <label style={{ color: v('text-secondary') }} className="meta-label opacity-60 uppercase tracking-widest px-1">{label}</label>
                              <input
                                type={field === 'birth_date' || field === 'issue_date' ? 'date' : 'text'}
                                className="vercel-input w-full h-14 px-5 rounded-2xl text-sm font-bold"
                                placeholder={placeholder}
                                value={String(manualPerson[field as keyof Person] ?? '')}
                                onChange={e => updateManualPerson(field as keyof Person, e.target.value)}
                              />
                            </div>
                          ))}
                        </div>

                        <div className="space-y-3">
                          <label style={{ color: v('text-secondary') }} className="meta-label opacity-60 uppercase tracking-widest px-1">العنوان الحالي</label>
                          <textarea
                            className="vercel-input w-full min-h-24 px-5 py-4 rounded-2xl text-sm font-bold resize-none"
                            placeholder="المحافظة - المدينة - الحي - تفاصيل إضافية..."
                            value={manualPerson.address || ''}
                            onChange={e => updateManualPerson('address', e.target.value)}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setManualPerson(emptyPersonDraft);
                            setIsManualPerson(false);
                          }}
                          className="meta-label transition-all flex items-center gap-2"
                          style={{ color: v('red') }}
                        >
                          <TrashIcon className="w-4 h-4" />
                          تفريغ البيانات والعودة للبحث
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-8">
                        <div className="relative group">
                          <div className="absolute inset-y-0 right-6 flex items-center pointer-events-none transition-transform group-focus-within:scale-110">
                            <MagnifyingGlassIcon style={{ color: v('gold') }} className="w-6 h-6 opacity-30 group-focus-within:opacity-100 transition-opacity" />
                          </div>
                          <input 
                            type="text" 
                            placeholder="ابحث بالاسم، الرقم الوطني، أو بصمة السجل..." 
                            className="vercel-input w-full h-20 pr-16 pl-8 rounded-[2rem] text-xl font-medium tracking-tight"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                          />
                        </div>
                        
                        <AnimatePresence>
                          {searchResults.length > 0 && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              style={{ backgroundColor: v('bg-card'), borderColor: v('border-strong') }}
                              className="border divide-y overflow-hidden shadow-[0_40px_80px_rgba(0,0,0,0.6)] rounded-[2.5rem] relative z-20"
                            >
                              {searchResults.map(p => (
                                <div 
                                  key={p.id} 
                                  className="p-6 hover:bg-[var(--gold-glow)] cursor-pointer flex items-center justify-between transition-all group"
                                  onClick={() => {
                                    setSelectedPerson(p);
                                    setSearchQuery(p.full_name);
                                    setSearchResults([]);
                                  }}
                                >
                                  <div className="flex items-center gap-5">
                                    <div style={{ backgroundColor: v('gold'), color: v('text-on-gold') }} className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shadow-inner group-hover:scale-110 transition-transform">
                                      {p.full_name[0]}
                                    </div>
                                    <div>
                                      <div style={{ color: v('text-primary') }} className="text-base font-black tracking-tighter">{p.full_name}</div>
                                      <div style={{ color: v('text-secondary') }} className="meta-label font-bold opacity-40 uppercase font-mono tracking-widest">{p.national_id}</div>
                                    </div>
                                  </div>
                                  <div 
                                    style={{
                                      backgroundColor: p.risk_level === 'high' ? v('red-bg') : v('emerald-bg'),
                                      color: p.risk_level === 'high' ? v('red') : v('emerald'),
                                      borderColor: p.risk_level === 'high' ? v('red-bg') : v('emerald-bg')
                                    }}
                                    className="px-4 py-1.5 rounded-full meta-label border"
                                  >
                                    {p.risk_level === 'high' ? 'مطلوب أمنياً' : 'سجل مدني سليم'}
                                  </div>
                                </div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {selectedPerson && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      style={{ backgroundColor: v('bg-card'), borderColor: v('border-strong') }}
                      className="p-10 rounded-[3rem] border flex flex-col md:flex-row items-center justify-between gap-10 shadow-2xl relative overflow-hidden group"
                    >
                      <div style={{ backgroundColor: v('gold-glow') }} className="absolute top-0 right-0 w-64 h-64 rounded-full blur-[100px] -translate-y-32 translate-x-32 group-hover:opacity-100 transition-opacity" />
                      <div className="flex items-center gap-8 relative z-10">
                        <div style={{ backgroundColor: v('gold'), color: v('text-on-gold'), boxShadow: `0 20px 40px ${v('gold-dim')}` }} className="w-24 h-24 rounded-[2rem] flex items-center justify-center font-black text-3xl transition-transform group-hover:rotate-3">
                          {selectedPerson.full_name[0]}
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                             <h4 style={{ color: v('text-primary') }} className="text-3xl font-black tracking-tighter">{selectedPerson.full_name}</h4>
                             {selectedPerson.is_ocr && (
                                <div style={{ backgroundColor: v('emerald-bg'), borderColor: v('emerald-bg'), color: v('emerald') }} className="px-3 py-1 rounded-lg border meta-label">AI Verified</div>
                             )}
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                               <IdentificationIcon style={{ color: v('gold') }} className="w-4 h-4 opacity-40" />
                               <span style={{ color: v('gold') }} className="text-xs font-mono tracking-widest">{selectedPerson.national_id}</span>
                            </div>
                            <div style={{ backgroundColor: v('border') }} className="w-px h-4" />
                            <div className="flex items-center gap-2">
                               <ScaleIcon style={{ color: v('gold') }} className="w-4 h-4 opacity-40" />
                               <span style={{ color: v('text-secondary') }} className="meta-label">{selectedPerson.address || 'دمشق، سوريا'}</span>
                            </div>
                          </div>
                          {selectedPerson.is_ocr && (
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-5 max-w-3xl">
                              {[
                                ['اسم الأب', selectedPerson.father_name],
                                ['اسم الأم', selectedPerson.mother_name],
                                ['تاريخ الولادة', selectedPerson.birth_date],
                                ['محل الولادة', selectedPerson.birth_place],
                                ['الأمانة', selectedPerson.registry_office],
                                ['القيد', selectedPerson.registry_number],
                                ['الجنس', selectedPerson.gender],
                                ['لون الوجه', selectedPerson.face_color],
                                ['لون العينين', selectedPerson.eye_color],
                                ['علامات مميزة', selectedPerson.distinctive_marks],
                                ['تاريخ المنح', selectedPerson.issue_date],
                              ].filter(([, value]) => value).map(([label, value]) => (
                                <div key={label} style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }} className="rounded-xl border px-3 py-2">
                                  <div style={{ color: v('text-muted') }} className="text-[10px] font-black uppercase tracking-widest">{label}</div>
                                  <div style={{ color: v('text-primary') }} className="text-xs font-bold mt-1">{value}</div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-4 relative z-10">
                        <div 
                          style={{
                            backgroundColor: selectedPerson.risk_level === 'high' ? v('red') : v('emerald-bg'),
                            color: selectedPerson.risk_level === 'high' ? v('text-on-gold') : v('emerald'),
                            borderColor: selectedPerson.risk_level === 'high' ? v('red') : v('emerald-bg'),
                            boxShadow: selectedPerson.risk_level === 'high' ? `0 8px 20px ${v('red-bg')}` : 'none'
                          }}
                          className="flex items-center gap-3 px-8 py-3 rounded-full border meta-label shadow-2xl"
                        >
                          {selectedPerson.risk_level === 'high' ? <ExclamationCircleIcon className="w-5 h-5" /> : <ShieldCheckIcon className="w-5 h-5" />}
                          {selectedPerson.risk_level === 'high' ? 'إخطار أمني: خطر مرتفع' : 'التحقق الأمني الموحد: ناجح'}
                        </div>
                        <button onClick={() => setSelectedPerson(null)} className="meta-label transition-all flex items-center gap-2" style={{ color: v('red') }}>
                           <TrashIcon className="w-4 h-4" />
                           إلغاء التحديد الحالي
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-16">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                  <div className="flex items-center gap-8">
                    <div style={{ backgroundColor: v('gold-glow'), color: v('gold'), borderColor: v('border') }} className="p-5 rounded-3xl border shadow-2xl">
                      <ClipboardDocumentCheckIcon className="w-10 h-10" />
                    </div>
                    <div>
                      <h2 style={{ color: v('text-primary') }} className="text-3xl font-black tracking-tighter">تفاصيل المقتنيات الذهبية</h2>
                      <p style={{ color: v('text-secondary') }} className="meta-label opacity-40 uppercase tracking-[0.3em] mt-2">توثيق البيانات الفنية، الأوزان، والعلامات الفارقة</p>
                    </div>
                  </div>
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={addGoldItem}
                    style={{ borderColor: v('border') }}
                    className="vercel-button-secondary h-14 px-8 meta-label flex items-center gap-3 shadow-xl"
                  >
                    <PlusIcon className="w-5 h-5" /> إضافة قطعة ذهبية أخرى
                  </motion.button>
                </div>

                <div className="space-y-10">
                  {goldItems.map((item, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="vercel-card p-6 md:p-10 lg:p-12 relative group rounded-[2.5rem]"
                    >
                      {goldItems.length > 1 && (
                        <button 
                          onClick={() => removeGoldItem(idx)}
                          className="absolute left-10 top-10 p-3 rounded-2xl transition-all opacity-0 group-hover:opacity-100" style={{ color: v('red'), backgroundColor: v('bg-card') }}
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      )}
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        <div className="space-y-4">
                          <label style={{ color: v('text-secondary') }} className="meta-label px-1">نوع القطعة</label>
                          <div className="relative">
                             <select 
                                value={item.type}
                                onChange={(e) => {
                                  const updated = [...goldItems];
                                  updated[idx].type = e.target.value;
                                  setGoldItems(updated);
                                }}
                                style={{ color: v('text-primary'), backgroundColor: v('bg-card') }}
                                className="vercel-input w-full h-16 appearance-none px-8 text-lg font-bold"
                              >
                                <option value="ring">خاتم</option>
                                <option value="bracelet">سوار / معصم</option>
                                <option value="necklace">عقد / سلسلة</option>
                                <option value="earring">أقراط</option>
                                <option value="other">طقم كامل</option>
                                <option value="coin">ليرة ذهب</option>
                                <option value="bar">سبائك ذهبية</option>
                              </select>
                              <div className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                                  <ChevronLeftIcon className="w-5 h-5 -rotate-90" />
                              </div>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <label style={{ color: v('text-secondary') }} className="meta-label px-1">الوزن الصافي (غرام)</label>
                          <div className="relative">
                            <input 
                              type="text"
                              inputMode="decimal"
                              dir="ltr"
                              value={item.weight}
                              onChange={(e) => {
                                const updated = [...goldItems];
                                updated[idx].weight = e.target.value.replace(/[^\d.]/g, '');
                                setGoldItems(updated);
                              }}
                              style={{ color: v('text-primary'), backgroundColor: v('bg-card') }}
                              className="vercel-input w-full h-16 pl-24 pr-8 text-2xl font-black tracking-normal text-left" 
                              placeholder="0.00"
                            />
                            <div
                              style={{ color: v('gold'), backgroundColor: v('gold-glow'), borderColor: v('gold-dim') }}
                              className="absolute left-3 top-1/2 -translate-y-1/2 meta-label rounded-xl border px-3 py-2 pointer-events-none"
                            >
                              غرام
                            </div>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <label style={{ color: v('text-secondary') }} className="meta-label px-1">العيار القانوني</label>
                          <select 
                            value={item.karat}
                            onChange={(e) => {
                              const updated = [...goldItems];
                              updated[idx].karat = e.target.value;
                              setGoldItems(updated);
                            }}
                            style={{ color: v('text-primary'), backgroundColor: v('bg-card') }}
                            className="vercel-input w-full h-16 px-8 text-lg font-bold"
                          >
                            <option value="24">24 قيراط (صافي)</option>
                            <option value="21">21 قيراط (معياري)</option>
                            <option value="18">18 قيراط</option>
                          </select>
                        </div>
                      </div>

                      <div className="mt-12 flex flex-col lg:flex-row items-stretch gap-8">
                        <div className="flex-1 space-y-4">
                           <label style={{ color: v('text-secondary') }} className="meta-label px-1">تقرير المعاينة الفنية</label>
                           <textarea 
                            value={item.description}
                            onChange={(e) => {
                              const updated = [...goldItems];
                              updated[idx].description = e.target.value;
                              setGoldItems(updated);
                            }}
                            style={{ color: v('text-primary'), backgroundColor: v('bg-card') }}
                            className="vercel-input w-full h-32 p-8 resize-none text-sm leading-relaxed rounded-[2rem]" 
                            placeholder="وصف العلامات الفارقة، النقوش المصنعية، العيوب، أو أي سمات تمييزية للمعدن..."
                          />
                        </div>
                        <div className="flex flex-col gap-4 min-w-[240px]">
                           <label style={{ color: v('text-secondary') }} className="meta-label px-1 text-center">التوثيق البصري</label>
                           <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => document.getElementById(`gold-img-file-${idx}`)?.click()}
                            style={item.phash ? { backgroundColor: v('emerald-bg'), borderColor: v('emerald'), color: v('emerald') } : { backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('text-muted') }}
                            className="flex-1 min-h-40 rounded-[2.5rem] border-2 transition-all flex flex-col items-center justify-center gap-4 px-10 relative overflow-hidden group hover:brightness-110"
                          >
                            {item.image_preview ? (
                              <>
                                <img
                                  src={item.image_preview}
                                  alt="صورة قطعة الذهب"
                                  className="absolute inset-0 w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/35" />
                                <CheckBadgeIcon className="w-10 h-10 relative z-10 text-white drop-shadow" />
                                <span className="meta-label relative z-10 text-center text-white drop-shadow">
                                  تم إرفاق صورة القطعة
                                  {item.phash && <><br />AI Visual Hash Verified</>}
                                </span>
                              </>
                            ) : item.phash ? (
                              <>
                                <div className="absolute inset-0 blur-3xl animate-pulse" style={{ backgroundColor: v('emerald-glow') }} />
                                <CheckBadgeIcon className="w-10 h-10 relative z-10" />
                                <span className="meta-label relative z-10 text-center">AI Visual Hash <br/> Verified</span>
                              </>
                            ) : (
                              <>
                                <CameraIcon className="w-10 h-10 group-hover:scale-110 transition-transform relative z-10" />
                                <span className="meta-label relative z-10 text-center leading-relaxed">بصمة بصرية <br/> (AI Identification)</span>
                              </>
                            )}
                          </motion.button>
                          <button
                            type="button"
                            onClick={() => document.getElementById(`gold-img-camera-${idx}`)?.click()}
                            className="w-full px-4 py-3 rounded-2xl meta-label border transition-all hover:brightness-110"
                            style={{ backgroundColor: v('emerald-bg'), borderColor: v('emerald'), color: v('emerald') }}
                          >
                            تصوير بالكاميرا
                          </button>
                          <input id={`gold-img-file-${idx}`} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleOcrUpload(e.target.files[0], 'gold')} />
                          <input id={`gold-img-camera-${idx}`} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => e.target.files?.[0] && handleOcrUpload(e.target.files[0], 'gold')} />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }} className="flex flex-col lg:flex-row items-center justify-between p-10 border rounded-[2.5rem] gap-8 mt-10">
                  <div className="flex items-center gap-6">
                    <DocumentTextIcon style={{ color: v('gold') }} className="w-10 h-10" />
                    <div>
                      <h3 style={{ color: v('text-primary') }} className="text-xl font-bold">فاتورة الشراء القانونية</h3>
                      <p style={{ color: v('text-secondary') }} className="text-xs">هل تتوفر فاتورة شراء رسمية للقطع الذهبية؟</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setHasInvoice(true)}
                      style={hasInvoice ? { backgroundColor: v('gold'), color: v('text-on-gold'), boxShadow: `0 8px 20px ${v('gold-dim')}` } : { color: v('text-muted'), borderColor: v('border') }}
                      className={`px-12 py-4 rounded-2xl meta-label transition-all ${hasInvoice ? 'scale-105' : 'border hover:brightness-110'}`}
                    >متوفرة</button>
                    <button 
                      onClick={() => setHasInvoice(false)}
                      style={!hasInvoice ? { backgroundColor: v('red'), color: v('text-on-gold'), boxShadow: `0 8px 20px ${v('red-bg')}` } : { color: v('text-muted'), borderColor: v('border') }}
                      className={`px-12 py-4 rounded-2xl meta-label transition-all ${!hasInvoice ? 'scale-105' : 'border hover:brightness-110'}`}
                    >غير متوفرة</button>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-16">
                <div className="flex items-center gap-8">
                  <div style={{ backgroundColor: v('red-bg'), color: v('red'), borderColor: v('red-bg') }} className="p-5 rounded-3xl border shadow-2xl">
                    <ExclamationCircleIcon className="w-10 h-10" />
                  </div>
                  <div>
                    <h2 style={{ color: v('text-primary') }} className="text-3xl font-black tracking-tighter">التقييم الأمني والاشتباه</h2>
                    <p style={{ color: v('red') }} className="meta-label opacity-40 uppercase tracking-[0.3em] mt-2">تحديد الدوافع الأمنية للمعاينة أو فتح ملف التحقيق</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[
                    { id: 'no_invoice', label: 'غياب المستندات القانونية' },
                    { id: 'suspicious_behavior', label: 'سلوك مريب أو ارتباك' },
                    { id: 'low_price', label: 'عرض سعر أقل من القيمة' },
                    { id: 'contradicting_info', label: 'تضارب في الأقوال' },
                    { id: 'repeat_seller', label: 'تكرار البيع بوقت قصير' },
                    { id: 'refuses_info', label: 'التهرب من الهوية' },
                  ].map(reason => (
                    <motion.button
                      key={reason.id}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => toggleReason(reason.id)}
                      style={suspicionReasons.includes(reason.id) ? {
                        backgroundColor: v('red'),
                        borderColor: v('red'),
                        color: v('text-on-gold'),
                        boxShadow: `0 20px 40px ${v('red-bg')}`
                      } : {
                        backgroundColor: v('bg-card'),
                        borderColor: v('border'),
                        color: v('text-secondary')
                      }}
                      className="p-10 rounded-[2.5rem] text-right transition-all flex flex-col justify-between gap-12 border group h-[220px] hover:border-rose-500/40"
                    >
                      <div 
                        style={suspicionReasons.includes(reason.id) ? {
                          backgroundColor: v('gold-glow'),
                          borderColor: v('gold-dim')
                        } : {
                          backgroundColor: v('bg-sidebar'),
                          borderColor: v('border')
                        }}
                        className={`p-4 w-fit rounded-2xl border transition-all ${suspicionReasons.includes(reason.id) ? 'scale-110' : 'group-hover:border-rose-500/20'}`}
                      >
                        <ExclamationCircleIcon className="w-6 h-6" />
                      </div>
                      <div className="flex items-center justify-between w-full">
                        <span className="text-sm font-black uppercase tracking-tight leading-tight">{reason.label}</span>
                        {suspicionReasons.includes(reason.id) && <CheckCircleIcon className="w-6 h-6" />}
                      </div>
                    </motion.button>
                  ))}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <label style={{ color: v('text-secondary') }} className="meta-label opacity-60">المحل المرتبط بالبلاغ</label>
                    <span style={{ color: shops.length ? v('text-muted') : v('red') }} className="meta-label">
                      {shops.length ? 'اختياري إذا كان حسابك مربوطاً بمحل' : 'لا توجد محلات مسجلة حالياً'}
                    </span>
                  </div>
                  <select
                    value={selectedShopId}
                    onChange={(e) => setSelectedShopId(e.target.value)}
                    className="vercel-input w-full h-16 px-6 rounded-2xl font-bold"
                  >
                    <option value="">استخدام المحل المرتبط بالحساب</option>
                    {shops.map(shop => (
                      <option key={shop.id} value={String(shop.id)}>
                        {shop.name}{shop.location ? ` - ${shop.location}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-6">
                 <div className="flex items-center justify-between px-1">
                    <label style={{ color: v('text-secondary') }} className="meta-label opacity-60">تقرير المعاينة الميداني التفصيلي</label>
                    <span style={{ color: v('text-muted') }} className="meta-label">Formal Security Record</span>
                  </div>
                  <textarea 
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="vercel-input w-full min-h-[250px] p-10 resize-none rounded-[3rem] leading-relaxed text-base font-medium shadow-inner" 
                    placeholder="اكتب بالتفصيل أي ملاحظات أمنية أخرى، أو تفاصيل حول سلوك المتعامل أثناء المعاملة، أو أي علامات فارقة أخرى لم تذكر..."
                  />
                </div>

                <div 
                  style={{ backgroundColor: v('emerald-bg'), borderColor: v('emerald-bg') }}
                  className="p-12 rounded-[3.5rem] border flex flex-col md:flex-row items-center gap-12 relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-[100px] -translate-y-32 translate-x-32 transition-colors" style={{ backgroundColor: v('emerald-glow') }} />
                  <div style={{ backgroundColor: v('emerald-bg'), color: v('emerald'), borderColor: v('emerald-bg') }} className="p-8 rounded-[2.5rem] border shadow-2xl relative z-10 transition-transform group-hover:scale-110">
                    <DocumentTextIcon className="w-12 h-12" />
                  </div>
                  <div className="text-center md:text-right relative z-10 flex-1">
                    <div style={{ color: v('text-primary') }} className="text-2xl font-black tracking-tighter mb-3">البيانات جاهزة للإرسال الجنائي</div>
                    <p style={{ color: v('emerald') }} className="meta-label opacity-60 leading-relaxed max-w-2xl">
                      بالضغط على الإرسال، سيتم تعميم هذا البلاغ على كافة الوحدات الرقابية <br /> في القطر فوراً. هذا الإجراء سيادي وغير قابل للتعديل بعد الاعتماد.
                    </p>
                  </div>
                  <div className="relative z-10 hidden lg:block">
                     <div style={{ borderTopColor: v('emerald') }} className="w-20 h-20 rounded-full border-4 border-emerald-500/10 animate-spin" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Form Footer / Navigation */}
          <footer style={{ backgroundColor: v('bg-sidebar'), borderTopColor: v('border') }} className="p-4 md:p-8 lg:p-16 border-t flex flex-col md:flex-row items-center justify-between gap-8">
            <button 
              className="vercel-button-ghost py-4 px-12 rounded-2xl meta-label disabled:opacity-0 group transition-all"
              disabled={step === 1 || isSubmitting}
              onClick={() => setStep(step - 1)}
            >
              <div className="flex items-center gap-4">
                <ChevronRightIcon className="w-5 h-5 group-hover:translate-x-2 transition-transform" /> 
                <span>العودة للخطوة السابقة</span>
              </div>
            </button>
            
            <button 
              disabled={isSubmitting}
              style={step === 3 ? {
                backgroundColor: v('red'),
                color: v('text-on-gold'),
                boxShadow: `0 20px 40px ${v('red-bg')}`
              } : {
                backgroundColor: v('gold'),
                color: v('text-on-gold'),
                boxShadow: `0 20px 40px ${v('gold-dim')}`
              }}
              className="h-12 md:h-16 lg:h-20 px-8 md:px-12 lg:px-20 text-xs md:text-sm font-black uppercase tracking-[0.3em] transition-all rounded-3xl flex items-center gap-4 md:gap-6 hover:brightness-110 hover:scale-105 active:scale-95"
              onClick={() => step === 3 ? handleSubmit() : setStep(step + 1)}
            >
              {isSubmitting ? (
                <>
                  <ArrowPathIcon className="w-6 h-6 animate-spin" />
                  <span>المعالجة المركزية...</span>
                </>
              ) : (
                <>
                  <span>{step === 3 ? 'إرسال البلاغ السيادي' : 'المتابعة للخطوة التالية'}</span>
                  {step < 3 ? (
                     <ChevronLeftIcon className="w-5 h-5" />
                  ) : (
                     <ShieldCheckIcon className="w-6 h-6" />
                  )}
                </>
              )}
            </button>
          </footer>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default CreateReport;
