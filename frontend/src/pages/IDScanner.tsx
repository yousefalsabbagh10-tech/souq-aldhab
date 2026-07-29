import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../lib/axios';
import {
  ArrowPathIcon,
  CameraIcon,
  CheckBadgeIcon,
  ChevronLeftIcon,
  DocumentMagnifyingGlassIcon,
  ExclamationTriangleIcon,
  IdentificationIcon,
  ScaleIcon,
  ShieldCheckIcon,
  UserCircleIcon,
  ViewfinderCircleIcon,
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (name: string) => `var(--${name})`;

type ScanStatus = 'idle' | 'processing' | 'done' | 'failed';
type QuickScanStatus = 'idle' | 'processing' | 'done' | 'failed';

interface QuickOcrResult {
  data: {
    full_name?: string | null;
    father_name?: string | null;
    mother_name?: string | null;
    national_id?: string | null;
    birth_date?: string | null;
    birth_place?: string | null;
    registry_office?: string | null;
    registry_number?: string | null;
    gender?: string | null;
    face_color?: string | null;
    eye_color?: string | null;
    distinctive_marks?: string | null;
    issue_date?: string | null;
    address?: string | null;
    raw_lines?: string[];
  };
  confidence: number | null;
  needs_review: boolean;
}

interface PersonResult {
  id: number;
  full_name: string;
  father_name?: string | null;
  mother_name?: string | null;
  national_id?: string | null;
  birth_date?: string | null;
  birth_place?: string | null;
  registry_office?: string | null;
  registry_number?: string | null;
  gender?: string | null;
  face_color?: string | null;
  eye_color?: string | null;
  distinctive_marks?: string | null;
  issue_date?: string | null;
  address?: string | null;
  risk_score?: number;
  risk_level?: string | null;
  is_blacklisted: boolean;
  is_watchlisted?: boolean;
  total_reports?: number;
  reports_count?: number;
  person_image_path?: string | null;
  id_image_path?: string | null;
  id_back_image_path?: string | null;
  phones?: Array<{ phone?: string; phone_raw?: string; phone_normalized?: string }>;
}

interface SecuritySummary {
  has_records: boolean;
  status_label: string;
  reports_count: number;
  blacklists_count: number;
  watchlists_count: number;
  latest_reports: Array<{
    id: number;
    report_number: string;
    status: string;
    risk_level: string;
    shop_name?: string | null;
    created_at: string;
  }>;
  blacklists: Array<{ id: number; reason: string; created_at: string }>;
  watchlists: Array<{ id: number; reason: string; created_at: string }>;
}

interface FieldScanResult {
  status: 'created' | 'matched';
  message: string;
  confidence: number;
  extracted_data: {
    full_name?: string | null;
    father_name?: string | null;
    mother_name?: string | null;
    national_id?: string | null;
    birth_date?: string | null;
    birth_place?: string | null;
    registry_office?: string | null;
    registry_number?: string | null;
    gender?: string | null;
    face_color?: string | null;
    eye_color?: string | null;
    distinctive_marks?: string | null;
    issue_date?: string | null;
    address?: string | null;
    raw_lines?: string[];
  };
  person: PersonResult;
  security_summary: SecuritySummary;
}

const dataUrlToFile = async (dataUrl: string, filename: string) => {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  return new File([blob], filename, { type: blob.type || 'image/jpeg' });
};

const cropPersonPhoto = async (dataUrl: string): Promise<File | null> => {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = async () => {
      const canvas = document.createElement('canvas');
      const cropX = Math.round(image.width * 0.06);
      const cropY = Math.round(image.height * 0.18);
      const cropW = Math.round(image.width * 0.28);
      const cropH = Math.round(image.height * 0.58);

      canvas.width = cropW;
      canvas.height = cropH;
      const context = canvas.getContext('2d');
      if (!context) {
        resolve(null);
        return;
      }

      context.drawImage(image, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
      canvas.toBlob((blob) => {
        resolve(blob ? new File([blob], 'person-photo.jpg', { type: 'image/jpeg' }) : null);
      }, 'image/jpeg', 0.92);
    };
    image.onerror = () => resolve(null);
    image.src = dataUrl;
  });
};

const formatDate = (value?: string | null) => {
  if (!value) return 'غير متوفر';
  return new Date(value).toLocaleDateString('ar-SY');
};

const getInitials = (name: string) => name.split(' ').slice(0, 2).map((word) => word[0]).join('');

const InfoTile = ({ label, value }: { label: string; value?: string | number | null }) => (
  <div className="p-3 rounded-xl min-h-[68px]" style={{ backgroundColor: v('bg-input') }}>
    <div className="text-[10px] font-black mb-1" style={{ color: v('text-muted') }}>{label}</div>
    <div className="text-sm font-bold break-words" style={{ color: v('text-primary') }}>
      {value || 'غير متوفر'}
    </div>
  </div>
);

const IDScanner: React.FC = () => {
  usePageTitle('id-scanner');
  const navigate = useNavigate();

  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [scanStatus, setScanStatus] = useState<ScanStatus>('idle');
  const [scanResult, setScanResult] = useState<FieldScanResult | null>(null);
  const [scanError, setScanError] = useState('');
  const [capturingSide, setCapturingSide] = useState<'front' | 'back' | null>(null);
  const [manualNationalId, setManualNationalId] = useState('');
  const [quickScanStatus, setQuickScanStatus] = useState<QuickScanStatus>('idle');
  const [quickOcrResult, setQuickOcrResult] = useState<QuickOcrResult | null>(null);
  const [quickScanImage, setQuickScanImage] = useState<string | null>(null);
  const [mode, setMode] = useState<'dual' | 'quick'>('dual');

  const fileInputFrontRef = useRef<HTMLInputElement>(null);
  const fileInputBackRef = useRef<HTMLInputElement>(null);
  const fileInputFallbackFrontRef = useRef<HTMLInputElement>(null);
  const fileInputFallbackBackRef = useRef<HTMLInputElement>(null);
  const fileInputSideRef = useRef<'front' | 'back'>('front');
  const scanStartedRef = useRef(false);

  const fieldScanMutation = useMutation({
    mutationFn: async ({ front, back }: { front: string; back: string }) => {
      const formData = new FormData();
      formData.append('front_image', await dataUrlToFile(front, 'id-front.jpg'));
      formData.append('back_image', await dataUrlToFile(back, 'id-back.jpg'));

      const photo = await cropPersonPhoto(front);
      if (photo) {
        formData.append('person_photo', photo);
      }

      const response = await api.post('/api/ocr/id-card/field-scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      return response.data as FieldScanResult;
    },
    onSuccess: (data) => {
      setScanResult(data);
      setScanStatus('done');
      setScanError('');
      setManualNationalId('');
    },
    onError: (error: any) => {
      setScanStatus('failed');
      const errorData = error?.response?.data;
      const errorCode = errorData?.error_code;
      
      if (errorCode === 'OCR_SERVICE_UNAVAILABLE') {
        setScanError('خدمة قراءة البطاقة غير متاحة. يرجى تشغيل خدمة OCR أو إدخال البيانات يدوياً.');
      } else if (errorCode === 'INSUFFICIENT_DATA') {
        setScanError('تعذر استخراج بيانات كافية من البطاقة. يرجى إعادة التصوير بصورة أوضح.');
      } else {
        setScanError(errorData?.message || 'تعذر تحليل البطاقة. يرجى إعادة التصوير بوضوح أعلى.');
      }
      scanStartedRef.current = false;
    },
  });

  const quickScanMutation = useMutation({
    mutationFn: async (image: string) => {
      const formData = new FormData();
      formData.append('image', await dataUrlToFile(image, 'id-scan.jpg'));
      const response = await api.post('/api/ocr/id-card', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data as QuickOcrResult;
    },
    onSuccess: (data) => {
      setQuickOcrResult(data);
      setQuickScanStatus('done');
    },
    onError: () => {
      setQuickScanStatus('failed');
    },
  });

  const manualSearch = async () => {
    if (!manualNationalId || manualNationalId.length < 10) return;
    
    setScanStatus('processing');
    setScanError('');
    
    try {
      const response = await api.get(`/api/persons/search?q=${manualNationalId}`);
      const persons = response.data as FieldScanResult['person'][];
      
      if (persons.length === 0) {
        setScanStatus('failed');
        setScanError('لم يتم العثور على شخص بهذا الرقم الوطني.');
        return;
      }
      
      // Use the first match
      const person = persons[0];
      person.load?.(['phones', 'reports.shop', 'blacklists', 'watchlists']);
      
      const manualResult: FieldScanResult = {
        status: 'matched',
        message: 'تم العثور على الشخص بالبحث اليدوي.',
        confidence: null,
        extracted_data: {
          full_name: person.full_name,
          father_name: person.father_name,
          mother_name: person.mother_name,
          national_id: person.national_id,
          birth_date: person.birth_date,
          birth_place: person.birth_place,
          registry_office: person.registry_office,
          registry_number: person.registry_number,
          gender: person.gender,
          face_color: person.face_color,
          eye_color: person.eye_color,
          distinctive_marks: person.distinctive_marks,
          issue_date: person.issue_date,
          address: person.address,
        },
        person: {
          ...person,
          reports_count: person.reports_count ?? person.total_reports ?? 0,
          total_reports: person.reports_count ?? person.total_reports ?? 0,
          is_blacklisted: person.is_blacklisted ?? false,
          is_watchlisted: person.is_watchlisted ?? false,
          person_image_path: person.person_image_path,
          id_image_path: person.id_image_path,
        },
        security_summary: {
          has_records: (person.is_blacklisted ?? false) || (person.is_watchlisted ?? false) || (person.reports_count ?? 0) > 0,
          status_label: person.is_blacklisted ? 'مطلوب' : ((person.reports_count ?? 0) > 0 ? 'له سجل' : 'آمن'),
          reports_count: person.reports_count ?? person.total_reports ?? 0,
          blacklists_count: person.blacklists?.length ?? 0,
          watchlists_count: person.watchlists?.length ?? 0,
          latest_reports: person.reports?.slice(0, 8).map((r: any) => ({
            id: r.id,
            report_number: r.report_number,
            status: r.status,
            risk_level: r.risk_level,
            shop_name: r.shop?.name,
            created_at: r.created_at,
          })) ?? [],
          blacklists: person.blacklists?.map((b: any) => ({
            id: b.id,
            reason: b.reason,
            created_at: b.created_at,
          })) ?? [],
          watchlists: person.watchlists?.map((w: any) => ({
            id: w.id,
            reason: w.reason,
            created_at: w.created_at,
          })) ?? [],
        },
      };
      
      setScanResult(manualResult);
      setScanStatus('done');
    } catch (err) {
      setScanStatus('failed');
      setScanError('حدث خطأ أثناء البحث. يرجى المحاولة مرة أخرى.');
    }
  };

  const handleCapture = (side: 'front' | 'back') => {
    fileInputSideRef.current = side;
    setCapturingSide(side);
    if (side === 'front') {
      fileInputFrontRef.current?.click();
    } else {
      fileInputBackRef.current?.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setCapturingSide(null);
      return;
    }

    const capturedSide = fileInputSideRef.current;
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const dataUrl = readerEvent.target?.result as string;
      if (capturedSide === 'front') {
        setFrontImage(dataUrl);

        if (mode === 'quick') {
          setQuickScanImage(dataUrl);
          setQuickScanStatus('processing');
          quickScanMutation.mutate(dataUrl);
        }
      } else {
        setBackImage(dataUrl);
      }

      setScanResult(null);
      setScanStatus('idle');
      setScanError('');
      setCapturingSide(null);
      scanStartedRef.current = false;
      event.target.value = '';
    };
    reader.onerror = () => {
      setCapturingSide(null);
      setScanError('فشل قراءة الصورة. يرجى المحاولة مرة أخرى.');
      setScanStatus('failed');
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (frontImage && backImage && !scanStartedRef.current) {
      scanStartedRef.current = true;
      setScanStatus('processing');
      fieldScanMutation.mutate({ front: frontImage, back: backImage });
    }
  }, [frontImage, backImage]);

  const clearAll = () => {
    setFrontImage(null);
    setBackImage(null);
    setScanResult(null);
    setScanStatus('idle');
    setScanError('');
    setManualNationalId('');
    setQuickScanStatus('idle');
    setQuickOcrResult(null);
    setQuickScanImage(null);
    scanStartedRef.current = false;
    fieldScanMutation.reset();
    quickScanMutation.reset();
  };

  const person = scanResult?.person;
  const security = scanResult?.security_summary;
  const reportCount = person?.total_reports ?? person?.reports_count ?? security?.reports_count ?? 0;

  const CardSlot = ({
    side,
    image,
    onCapture,
    isCapturing,
    fallbackRef,
  }: {
    side: 'front' | 'back';
    image: string | null;
    onCapture: () => void;
    isCapturing: boolean;
    fallbackRef: React.RefObject<HTMLInputElement>;
  }) => (
    <div className="flex flex-col items-center gap-2">
      <div
        className="w-full aspect-[1.58/1] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden transition-all duration-300 shadow-lg"
        style={{
          backgroundColor: image ? 'transparent' : v('bg-input'),
          borderColor: image ? v('gold') : (isCapturing ? v('gold') : v('border-strong')),
        }}
        onClick={image || isCapturing ? undefined : onCapture}
      >
        {image ? (
          <>
            <img src={image} alt={side === 'front' ? 'الوجه الأمامي' : 'الوجه الخلفي'} className="w-full h-full object-cover absolute inset-0" />
            <div className="absolute inset-0 bg-black/10" />
            <div className="absolute bottom-2 left-2 right-2 text-center">
              <span
                className="px-3 py-1 rounded-full text-[10px] font-black backdrop-blur-md"
                style={{ backgroundColor: v('gold-glow'), color: v('gold'), border: `1px solid ${v('gold-dim')}` }}
              >
                {side === 'front' ? 'الواجهة الأمامية ✓' : 'الواجهة الخلفية ✓'}
              </span>
            </div>
            <button
              onClick={(event) => { event.stopPropagation(); onCapture(); }}
              className="absolute top-2 left-2 p-3 rounded-full backdrop-blur-md hover:bg-brand-gold/20 transition-colors"
              style={{ backgroundColor: v('backdrop'), color: v('gold') }}
              title="إعادة التصوير"
            >
              <CameraIcon className="w-5 h-5" />
            </button>
          </>
        ) : isCapturing ? (
          <div className="flex flex-col items-center text-center p-3 w-full h-full justify-center">
            <div className="w-10 h-10 mb-2 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: v('gold'), borderTopColor: 'transparent' }} />
            <p className="text-xs font-black" style={{ color: v('gold') }}>جاري المعالجة...</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center text-center p-3 cursor-pointer w-full h-full justify-center">
              <CameraIcon className="w-10 h-10 mb-2" style={{ color: v('gold') }} />
              <p className="text-xs font-black" style={{ color: v('text-primary') }}>
                {side === 'front' ? 'تصوير أمامي' : 'تصوير خلفي'}
              </p>
              <p className="text-[9px] mt-1" style={{ color: v('text-muted') }}>
                {side === 'front' ? 'الوجه الأمامي للبطاقة' : 'الوجه الخلفي للبطاقة'}
              </p>
            </div>
            <button
              onClick={(event) => { event.stopPropagation(); fileInputSideRef.current = side; fallbackRef.current?.click(); }}
              className="w-full mt-2 px-3 py-2 rounded-xl text-[10px] font-black border transition-colors"
              style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('text-secondary') }}
            >
              أو اختر من المعرض
            </button>
          </>
        )}
      </div>
      <span className="text-[10px] font-black" style={{ color: image ? v('gold') : (isCapturing ? v('gold') : v('text-muted')) }}>
        {image ? 'تم المسح' : isCapturing ? 'جاري الالتقاط...' : (side === 'front' ? 'الوجه الأمامي' : 'الوجه الخلفي')}
      </span>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6 pb-24 sm:pb-32 px-4 sm:px-0" dir="rtl">
      <header className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center border shadow-xl"
          style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('gold') }}
        >
          <ViewfinderCircleIcon className="w-7 h-7" />
        </div>
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tight" style={{ color: v('text-primary') }}>البحث الميداني بالبطاقة الوطنية</h1>
          <p className="meta-label" style={{ color: v('text-muted') }}>مسح الوجهين، استخراج البيانات، التحقق من البلاغات، والتسجيل التلقائي</p>
        </div>
        {(frontImage || backImage) && (
          <button
            onClick={clearAll}
            className="p-2 rounded-xl hover:bg-[var(--gold-glow)] transition-colors"
            style={{ color: v('text-muted') }}
            title="بدء مسح جديد"
          >
            <ArrowPathIcon className="w-5 h-5" />
          </button>
        )}
      </header>

      <input ref={fileInputFrontRef} type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />
      <input ref={fileInputBackRef} type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />
      <input ref={fileInputFallbackFrontRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
      <input ref={fileInputFallbackBackRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

      <section className="grid grid-cols-2 gap-3 sm:gap-4">
        <CardSlot side="front" image={frontImage} onCapture={() => handleCapture('front')} isCapturing={capturingSide === 'front'} fallbackRef={fileInputFallbackFrontRef} />
        {mode === 'dual' && (
          <CardSlot side="back" image={backImage} onCapture={() => handleCapture('back')} isCapturing={capturingSide === 'back'} fallbackRef={fileInputFallbackBackRef} />
        )}
      </section>

      {!frontImage && !backImage && (
        <div className="flex gap-2">
          <button
            onClick={() => { setMode('quick'); clearAll(); }}
            className={`flex-1 h-11 rounded-xl font-bold text-xs transition-all border ${
              mode === 'quick'
                ? 'border-[var(--gold)] bg-[var(--gold-glow)] text-[var(--gold)]'
                : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            مسح سريع (صورة واحدة)
          </button>
          <button
            onClick={() => { setMode('dual'); clearAll(); }}
            className={`flex-1 h-11 rounded-xl font-bold text-xs transition-all border ${
              mode === 'dual'
                ? 'border-[var(--gold)] bg-[var(--gold-glow)] text-[var(--gold)]'
                : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
            }`}
          >
            مسح كامل (وجهين)
          </button>
        </div>
      )}

      <AnimatePresence>
        {scanStatus === 'processing' && mode === 'dual' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-6 rounded-2xl text-center"
            style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }}
          >
            <DocumentMagnifyingGlassIcon className="w-14 h-14 mx-auto mb-4 animate-pulse" style={{ color: v('gold') }} />
            <p className="font-black text-lg" style={{ color: v('text-primary') }}>جاري استخراج بيانات البطاقة...</p>
            <p className="text-sm mt-2" style={{ color: v('text-muted') }}>يتم تحليل الوجهين، حفظ الصورة الشخصية، ومراجعة السجل الأمني</p>
            <div className="mt-4 max-w-xs mx-auto h-2 rounded-full overflow-hidden" style={{ backgroundColor: v('bg-input') }}>
              <motion.div className="h-full rounded-full" style={{ backgroundColor: v('gold') }} initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 10, ease: 'easeInOut' }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mode === 'quick' && quickScanStatus === 'processing' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-6 rounded-2xl text-center"
            style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }}
          >
            <DocumentMagnifyingGlassIcon className="w-14 h-14 mx-auto mb-4 animate-pulse" style={{ color: v('gold') }} />
            <p className="font-black text-lg" style={{ color: v('text-primary') }}>جاري استخراج البيانات من الصورة...</p>
            <p className="text-sm mt-2" style={{ color: v('text-muted') }}>يتم تحليل الصورة واستخراج بيانات البطاقة تلقائياً</p>
            <div className="mt-4 max-w-xs mx-auto h-2 rounded-full overflow-hidden" style={{ backgroundColor: v('bg-input') }}>
              <motion.div className="h-full rounded-full" style={{ backgroundColor: v('gold') }} initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 8, ease: 'easeInOut' }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mode === 'quick' && quickScanStatus === 'done' && quickOcrResult && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 190, damping: 24 }}
            className="rounded-2xl overflow-hidden border"
            style={{ backgroundColor: v('bg-card'), borderColor: v('gold') }}
          >
            <div className="h-2" style={{ background: `linear-gradient(to left, ${v('gold')}, ${v('emerald')})` }} />

            {quickScanImage && (
              <div className="px-5 pt-5">
                <div className="rounded-xl overflow-hidden border max-h-48" style={{ borderColor: v('border') }}>
                  <img src={quickScanImage} alt="الصورة الممسوكة" className="w-full h-full object-contain" />
                </div>
              </div>
            )}

            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <CheckBadgeIcon className="w-8 h-8 shrink-0" style={{ color: v('emerald') }} />
                <div className="flex-1">
                  <p className="font-black text-lg" style={{ color: v('text-primary') }}>تم استخراج البيانات بنجاح</p>
                  <p className="text-xs mt-1" style={{ color: v('text-muted') }}>دقة القراءة: {quickOcrResult.confidence}%</p>
                </div>
                <span
                  className="px-3 py-1 rounded-full text-[10px] font-black border"
                  style={{
                    backgroundColor: quickOcrResult.needs_review ? v('amber-bg') : v('emerald-bg'),
                    borderColor: quickOcrResult.needs_review ? v('amber-border') : v('emerald'),
                    color: quickOcrResult.needs_review ? v('gold') : v('emerald'),
                  }}
                >
                  {quickOcrResult.needs_review ? 'يحتاج مراجعة' : 'موثوق'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <InfoTile label="الاسم الكامل" value={quickOcrResult.data.full_name} />
                <InfoTile label="اسم الأب" value={quickOcrResult.data.father_name} />
                <InfoTile label="اسم الأم" value={quickOcrResult.data.mother_name} />
                <InfoTile label="الرقم الوطني" value={quickOcrResult.data.national_id} />
                <InfoTile label="تاريخ الميلاد" value={quickOcrResult.data.birth_date} />
                <InfoTile label="محل الولادة" value={quickOcrResult.data.birth_place} />
                <InfoTile label="الأمانة" value={quickOcrResult.data.registry_office} />
                <InfoTile label="القيد" value={quickOcrResult.data.registry_number} />
                <InfoTile label="الجنس" value={quickOcrResult.data.gender} />
                <InfoTile label="لون الوجه" value={quickOcrResult.data.face_color} />
                <InfoTile label="لون العينين" value={quickOcrResult.data.eye_color} />
                <InfoTile label="علامات مميزة" value={quickOcrResult.data.distinctive_marks} />
                <InfoTile label="تاريخ المنح" value={quickOcrResult.data.issue_date} />
                <InfoTile label="العنوان" value={quickOcrResult.data.address} />
              </div>

              {quickOcrResult.data.raw_lines && quickOcrResult.data.raw_lines.length > 0 && (
                <div className="mb-5 p-3 rounded-xl" style={{ backgroundColor: v('bg-input') }}>
                  <p className="text-[10px] font-black mb-2" style={{ color: v('text-muted') }}>النصوص المستخرجة من الصورة:</p>
                  <div className="space-y-1">
                    {quickOcrResult.data.raw_lines.map((line, i) => (
                      <p key={i} className="text-xs font-mono" style={{ color: v('text-secondary') }}>{line}</p>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                {quickOcrResult.data.national_id && (
                  <button
                    onClick={() => {
                      setMode('dual');
                      setManualNationalId(quickOcrResult.data.national_id || '');
                      setQuickScanStatus('idle');
                      setQuickOcrResult(null);
                      setQuickScanImage(null);
                      setFrontImage(null);
                      manualSearch();
                    }}
                    className="flex-1 h-11 rounded-xl font-bold text-xs transition-all active:scale-95"
                    style={{ backgroundColor: v('gold-glow'), color: v('gold'), border: `1px solid ${v('gold-dim')}` }}
                  >
                    البحث في السجل الكامل
                  </button>
                )}
                <button
                  onClick={() => {
                    setMode('dual');
                    setQuickScanStatus('idle');
                    setQuickOcrResult(null);
                    setQuickScanImage(null);
                    setFrontImage(null);
                  }}
                  className="flex-1 h-11 rounded-xl font-bold text-xs transition-all active:scale-95"
                  style={{ backgroundColor: v('bg-input'), color: v('text-secondary'), border: `1px solid ${v('border')}` }}
                >
                  مسح البطاقة (وجهين)
                </button>
                <button
                  onClick={clearAll}
                  className="flex-1 h-11 rounded-xl font-bold text-xs transition-all active:scale-95"
                  style={{ backgroundColor: v('bg-input'), color: v('text-muted'), border: `1px solid ${v('border')}` }}
                >
                  مسح جديد
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mode === 'quick' && quickScanStatus === 'failed' && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl space-y-4"
            style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('red-border')}` }}
          >
            <div className="flex items-center gap-3">
              <ExclamationTriangleIcon className="w-7 h-7 shrink-0" style={{ color: v('red') }} />
              <div className="flex-1">
                <p className="font-black" style={{ color: v('text-primary') }}>تعذر استخراج البيانات</p>
                <p className="text-sm mt-1" style={{ color: v('text-muted') }}>لم يتم التعرف على بيانات البطاقة. تأكد من وضوح الصورة.</p>
              </div>
            </div>
            <button
              onClick={clearAll}
              className="w-full h-12 rounded-xl font-bold text-sm"
              style={{ backgroundColor: v('gold-glow'), color: v('gold'), border: `1px solid ${v('gold-dim')}` }}
            >
              إعادة التصوير
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {scanStatus === 'failed' && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl space-y-4"
            style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('red-border')}` }}
          >
            <div className="flex items-center gap-3">
              <ExclamationTriangleIcon className="w-7 h-7 shrink-0" style={{ color: v('red') }} />
              <div className="flex-1">
                <p className="font-black" style={{ color: v('text-primary') }}>لم تكتمل عملية المسح</p>
                <p className="text-sm mt-1" style={{ color: v('text-muted') }}>{scanError}</p>
              </div>
            </div>

            {/* Manual entry option */}
            <div className="p-4 rounded-xl border" style={{ backgroundColor: v('bg-input'), borderColor: v('border') }}>
              <p className="font-black text-sm mb-3" style={{ color: v('text-primary') }}>إدخال يدوي للرقم الوطني</p>
              <div className="relative">
                <IdentificationIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: v('text-muted') }} />
                <input
                  type="text"
                  id="manual-national-id"
                  dir="ltr"
                  className="w-full pr-14 pl-4 h-12 rounded-xl text-lg font-mono font-black text-center transition-all border"
                  style={{
                    backgroundColor: v('bg-card'),
                    borderColor: v('border-strong'),
                    color: v('text-primary'),
                    outline: 'none',
                    direction: 'ltr',
                    textAlign: 'center',
                  }}
                  placeholder="أدخل الرقم الوطني (10-11 رقم)"
                  maxLength={11}
                  onKeyDown={(e) => e.key === 'Enter' && manualSearch()}
                  onChange={(e) => { setManualNationalId(e.target.value.replace(/\D/g, '')); }}
                />
              </div>
              <button
                onClick={manualSearch}
                disabled={!manualNationalId || manualNationalId.length < 10}
                className="mt-3 w-full h-12 rounded-xl font-bold text-sm transition-all"
                style={{
                  backgroundColor: manualNationalId && manualNationalId.length >= 10 ? v('gold-glow') : v('bg-input'),
                  color: manualNationalId && manualNationalId.length >= 10 ? v('gold') : v('text-muted'),
                  border: `1px solid ${manualNationalId && manualNationalId.length >= 10 ? v('gold-dim') : v('border')}`,
                  opacity: manualNationalId && manualNationalId.length >= 10 ? 1 : 0.6,
                }}
              >
                البحث بالرقم الوطني
              </button>
            </div>

            <button
              onClick={clearAll}
              className="w-full h-12 rounded-xl font-bold text-sm"
              style={{ backgroundColor: v('gold-glow'), color: v('gold'), border: `1px solid ${v('gold-dim')}` }}
            >
              إعادة تصوير البطاقة
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {scanResult && person && security && scanStatus === 'done' && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 190, damping: 24 }}
            className="rounded-3xl overflow-hidden shadow-2xl border relative"
            style={{
              backgroundColor: v('bg-card'),
              borderColor: person.is_blacklisted ? v('red') : (security.has_records ? v('gold') : v('border-strong')),
            }}
          >
            <div
              className="h-2"
              style={{
                background: person.is_blacklisted
                  ? `linear-gradient(to left, ${v('red')}, ${v('gold')})`
                  : security.has_records
                    ? `linear-gradient(to left, ${v('gold')}, #d89b2b)`
                    : `linear-gradient(to left, ${v('emerald')}, ${v('gold')})`,
              }}
            />

            <div className="grid grid-cols-2 gap-3 px-5 sm:px-6 pt-5 sm:pt-6">
              {frontImage && (
                <div className="rounded-xl overflow-hidden border" style={{ borderColor: v('border') }}>
                  <img src={frontImage} alt="الوجه الأمامي للبطاقة" className="w-full h-28 sm:h-36 object-cover" />
                </div>
              )}
              {backImage && (
                <div className="rounded-xl overflow-hidden border" style={{ borderColor: v('border') }}>
                  <img src={backImage} alt="الوجه الخلفي للبطاقة" className="w-full h-28 sm:h-36 object-cover" />
                </div>
              )}
            </div>

            <div className="p-5 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-6">
                <div
                  className="w-24 h-28 rounded-2xl overflow-hidden border-2 shrink-0 flex items-center justify-center"
                  style={{ borderColor: person.is_blacklisted ? v('red') : v('gold'), backgroundColor: v('bg-input') }}
                >
                  {person.person_image_path ? (
                    <img src={person.person_image_path} alt="الصورة الشخصية" className="w-full h-full object-cover" />
                  ) : (
                    <UserCircleIcon className="w-16 h-16" style={{ color: v('gold') }} />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className="px-3 py-1 rounded-full text-[10px] font-black border"
                      style={{
                        backgroundColor: scanResult.status === 'created' ? v('emerald-bg') : v('gold-glow'),
                        borderColor: scanResult.status === 'created' ? v('emerald') : v('gold-dim'),
                        color: scanResult.status === 'created' ? v('emerald') : v('gold'),
                      }}
                    >
                      {scanResult.status === 'created' ? 'تم التسجيل تلقائياً' : 'موجود في السجل'}
                    </span>
                    {scanResult.confidence !== null && scanResult.confidence !== undefined && (
                      <span className="px-3 py-1 rounded-full text-[10px] font-black border" style={{ backgroundColor: v('bg-input'), borderColor: v('border'), color: v('text-muted') }}>
                        دقة القراءة {scanResult.confidence}%
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black" style={{ color: v('text-primary') }}>
                    {person.full_name}
                  </h2>
                  <div className="flex items-center gap-2 mt-2">
                    <IdentificationIcon className="w-4 h-4 shrink-0" style={{ color: v('gold') }} />
                    <span className="font-mono font-bold text-sm tracking-wider" style={{ color: v('text-secondary') }}>
                      {person.national_id || 'لا يوجد رقم مستخرج'}
                    </span>
                  </div>
                  <p className="text-xs mt-2" style={{ color: v('text-muted') }}>{scanResult.message}</p>
                </div>

                <div
                  className="px-4 py-3 rounded-xl text-center min-w-28"
                  style={{
                    backgroundColor: person.is_blacklisted ? v('red-bg') : (security.has_records ? v('amber-bg') : v('emerald-bg')),
                    border: `1px solid ${person.is_blacklisted ? v('red') : (security.has_records ? v('amber-border') : v('emerald'))}`,
                  }}
                >
                  <div className="text-xs font-black" style={{ color: person.is_blacklisted ? v('red') : (security.has_records ? v('gold') : v('emerald')) }}>
                    {person.is_blacklisted ? 'مطلوب' : (security.has_records ? 'له سجل' : 'آمن')}
                  </div>
                  <div className="text-[10px] mt-1" style={{ color: v('text-muted') }}>{security.status_label}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                <InfoTile label="اسم الأب" value={person.father_name || scanResult.extracted_data.father_name} />
                <InfoTile label="اسم الأم" value={person.mother_name || scanResult.extracted_data.mother_name} />
                <InfoTile label="تاريخ الميلاد" value={formatDate(person.birth_date || scanResult.extracted_data.birth_date)} />
                <InfoTile label="محل الولادة" value={person.birth_place || scanResult.extracted_data.birth_place} />
                <InfoTile label="الأمانة" value={person.registry_office || scanResult.extracted_data.registry_office} />
                <InfoTile label="القيد" value={person.registry_number || scanResult.extracted_data.registry_number} />
                <InfoTile label="الجنس" value={person.gender || scanResult.extracted_data.gender} />
                <InfoTile label="لون الوجه" value={person.face_color || scanResult.extracted_data.face_color} />
                <InfoTile label="لون العينين" value={person.eye_color || scanResult.extracted_data.eye_color} />
                <InfoTile label="علامات مميزة" value={person.distinctive_marks || scanResult.extracted_data.distinctive_marks} />
                <InfoTile label="تاريخ المنح" value={formatDate(person.issue_date || scanResult.extracted_data.issue_date)} />
                <InfoTile label="العنوان" value={person.address || scanResult.extracted_data.address} />
                <InfoTile label="مستوى الخطورة" value={person.risk_level || 'low'} />
                <InfoTile label="عدد البلاغات" value={reportCount} />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1" style={{ backgroundColor: v('border') }} />
                  <span className="meta-label" style={{ color: v('gold') }}>السجل الأمني والبلاغات</span>
                  <div className="h-px flex-1" style={{ backgroundColor: v('border') }} />
                </div>

                {person.is_blacklisted && (
                  <div className="p-4 rounded-xl flex items-center gap-4" style={{ backgroundColor: v('red-bg'), border: `1px solid ${v('red-border')}` }}>
                    <ExclamationTriangleIcon className="w-10 h-10 shrink-0 animate-pulse" style={{ color: v('red') }} />
                    <div>
                      <p className="font-black" style={{ color: v('red') }}>هذا الشخص عليه قيود أو بلاغات أمنية</p>
                      <p className="text-xs mt-1" style={{ color: v('text-muted') }}>{security.blacklists_count} قيود فعالة، و{reportCount} بلاغات مسجلة</p>
                    </div>
                  </div>
                )}

                {!person.is_blacklisted && security.has_records && (
                  <div className="p-4 rounded-xl flex items-center gap-4" style={{ backgroundColor: v('amber-bg'), border: `1px solid ${v('amber-border')}` }}>
                    <ScaleIcon className="w-10 h-10 shrink-0" style={{ color: v('gold') }} />
                    <div>
                      <p className="font-black" style={{ color: v('gold') }}>توجد سوابق أو بلاغات مرتبطة بهذا الشخص</p>
                      <p className="text-xs mt-1" style={{ color: v('text-muted') }}>{reportCount} بلاغات، {security.watchlists_count} متابعة، {security.blacklists_count} قيد أمني</p>
                    </div>
                  </div>
                )}

                {!security.has_records && (
                  <div className="p-4 rounded-xl flex items-center gap-4" style={{ backgroundColor: v('emerald-bg'), border: `1px solid ${v('emerald-border')}` }}>
                    <CheckBadgeIcon className="w-10 h-10 shrink-0" style={{ color: v('emerald') }} />
                    <div>
                      <p className="font-black" style={{ color: v('emerald') }}>لا توجد بلاغات أو سوابق مسجلة</p>
                      <p className="text-xs mt-1" style={{ color: v('text-muted') }}>تم حفظ الشخص في السجل للرجوع إليه عند أي زيارة لاحقة</p>
                    </div>
                  </div>
                )}

                {(security.blacklists.length > 0 || security.watchlists.length > 0) && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {security.blacklists.map((item) => (
                      <div key={`blacklist-${item.id}`} className="p-3 rounded-xl" style={{ backgroundColor: v('red-bg'), border: `1px solid ${v('red-border')}` }}>
                        <div className="text-[10px] font-black mb-1" style={{ color: v('red') }}>قيد أمني فعال</div>
                        <p className="text-sm font-bold" style={{ color: v('text-primary') }}>{item.reason}</p>
                        <p className="text-[10px] mt-2" style={{ color: v('text-muted') }}>{formatDate(item.created_at)}</p>
                      </div>
                    ))}
                    {security.watchlists.map((item) => (
                      <div key={`watchlist-${item.id}`} className="p-3 rounded-xl" style={{ backgroundColor: v('amber-bg'), border: `1px solid ${v('amber-border')}` }}>
                        <div className="text-[10px] font-black mb-1" style={{ color: v('gold') }}>قائمة متابعة</div>
                        <p className="text-sm font-bold" style={{ color: v('text-primary') }}>{item.reason}</p>
                        <p className="text-[10px] mt-2" style={{ color: v('text-muted') }}>{formatDate(item.created_at)}</p>
                      </div>
                    ))}
                  </div>
                )}

                {security.latest_reports.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-black px-1" style={{ color: v('text-muted') }}>آخر البلاغات المرتبطة</p>
                    {security.latest_reports.map((report) => (
                      <button
                        key={report.id}
                        onClick={() => navigate(`/reports/${report.id}`)}
                        className="w-full p-4 rounded-xl text-right transition-all hover:scale-[1.01] active:scale-95 flex items-center gap-4"
                        style={{ backgroundColor: v('bg-input'), border: `1px solid ${v('border')}` }}
                      >
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-xs" style={{ backgroundColor: v('gold-glow'), color: v('gold') }}>
                          {report.risk_level}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold" style={{ color: v('text-primary') }}>{report.report_number}</p>
                          <p className="text-xs mt-0.5 truncate" style={{ color: v('text-muted') }}>
                            {report.shop_name || 'جهة غير محددة'} · {report.status} · {formatDate(report.created_at)}
                          </p>
                        </div>
                        <ChevronLeftIcon className="w-5 h-5" style={{ color: v('text-muted') }} />
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={() => navigate(`/persons/${person.id}`)}
                    className="flex-1 h-12 rounded-xl font-bold text-sm transition-all active:scale-95"
                    style={{ backgroundColor: v('gold-glow'), color: v('gold'), border: `1px solid ${v('gold-dim')}` }}
                  >
                    فتح الملف الكامل
                  </button>
                  <button
                    onClick={() => navigate(`/reports/create?person_id=${person.id}`)}
                    className="flex-1 h-12 rounded-xl font-bold text-sm transition-all active:scale-95"
                    style={{ backgroundColor: v('red-bg'), color: v('red'), border: `1px solid ${v('red-border')}` }}
                  >
                    تسجيل بلاغ جديد
                  </button>
                  <button
                    onClick={clearAll}
                    className="flex-1 h-12 rounded-xl font-bold text-sm transition-all active:scale-95"
                    style={{ backgroundColor: v('bg-input'), color: v('text-secondary'), border: `1px solid ${v('border')}` }}
                  >
                    مسح بطاقة أخرى
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!frontImage && !backImage && scanStatus === 'idle' && quickScanStatus === 'idle' && (
        <div className="p-5 rounded-2xl flex items-center gap-4" style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }}>
          <ShieldCheckIcon className="w-10 h-10 shrink-0" style={{ color: v('gold') }} />
          <div>
            <p className="font-black" style={{ color: v('text-primary') }}>
              {mode === 'quick' ? 'ابدأ بتصوير البطاقة' : 'ابدأ بتصوير وجهي البطاقة'}
            </p>
            <p className="text-xs mt-1" style={{ color: v('text-muted') }}>
              {mode === 'quick'
                ? 'ستتم استخراج البيانات تلقائياً فور التقاط الصورة.'
                : 'بعد اكتمال التصوير سيتم استخراج البيانات والتحقق من السجل تلقائياً.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default IDScanner;
