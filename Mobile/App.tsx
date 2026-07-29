import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  I18nManager,
  Modal,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import axios, { AxiosInstance } from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Bell,
  Briefcase,
  Building2,
  Camera,
  ChevronLeft,
  ClipboardList,
  Eye,
  Home,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  UserRound,
  Users,
  X,
} from 'lucide-react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

I18nManager.allowRTL(true);
I18nManager.forceRTL(false);

const API_URL = 'https://souq-aldhab-api.onrender.com';

const palette = {
  page: '#0a0906',
  panel: '#15120d',
  panelSoft: '#1f1a12',
  line: '#3b3020',
  gold: '#c28a32',
  goldBright: '#ead07c',
  goldSoft: '#f2d48a',
  text: '#fffaf0',
  muted: '#a39580',
  dim: '#756954',
  green: '#39b879',
  red: '#d95b50',
  amberBg: 'rgba(194, 138, 50, 0.16)',
};

type User = {
  id: number;
  name: string;
  email: string;
  roles?: string[];
  permissions?: string[];
};

type RouteKey =
  | 'dashboard'
  | 'reports'
  | 'scanner'
  | 'notifications'
  | 'alerts'
  | 'persons'
  | 'shops'
  | 'stolen'
  | 'ocr'
  | 'investigations'
  | 'blacklist'
  | 'settings';

type IconComponent = React.ComponentType<any>;

type DashboardStats = {
  total_reports?: number;
  active_alerts?: number;
  open_investigations?: number;
  high_risk_persons?: number;
  stolen_items?: number;
  shops_count?: number;
};

type ApiList<T> = {
  data?: T[];
  total?: number;
};

type Report = {
  id: number;
  report_number?: string;
  status?: string;
  risk_level?: string;
  person?: { full_name?: string };
  shop?: { name?: string };
  created_at?: string;
};

type Person = {
  id: number;
  full_name?: string;
  national_id?: string;
  father_name?: string;
  mother_name?: string;
};

type Shop = {
  id: number;
  name?: string;
  owner_name?: string;
  license_number?: string;
  trust_score?: number;
};

type NotificationItem = {
  id: number;
  title?: string;
  message?: string;
  created_at?: string;
  is_read?: boolean;
};

const routes: Array<{
  key: RouteKey;
  label: string;
  subtitle: string;
  icon: IconComponent;
}> = [
  { key: 'dashboard', label: 'نظرة استراتيجية', subtitle: 'مركز التحكم والسيطرة', icon: Home },
  { key: 'scanner', label: 'البحث الميداني', subtitle: 'مسح الهوية والبحث السريع', icon: Search },
  { key: 'reports', label: 'إدارة البلاغات', subtitle: 'البلاغات الجنائية', icon: ClipboardList },
  { key: 'notifications', label: 'الإشعارات', subtitle: 'تنبيهات النظام', icon: Bell },
  { key: 'alerts', label: 'رصد التنبيهات', subtitle: 'الحالات الحساسة', icon: ShieldAlert },
  { key: 'persons', label: 'قاعدة المشتبهين', subtitle: 'الأشخاص والهويات', icon: Users },
  { key: 'shops', label: 'منظومة المحلات', subtitle: 'محلات الذهب', icon: Building2 },
  { key: 'stolen', label: 'البلاغات المسروقة', subtitle: 'المصاغ والقطع', icon: Shield },
  { key: 'ocr', label: 'سجل OCR', subtitle: 'عمليات المسح', icon: Eye },
  { key: 'investigations', label: 'مركز التحقيقات', subtitle: 'القضايا المفتوحة', icon: Briefcase },
  { key: 'blacklist', label: 'القائمة السيادية', subtitle: 'القوائم السوداء', icon: X },
  { key: 'settings', label: 'الإعدادات', subtitle: 'تفضيلات التطبيق', icon: Shield },
];

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [route, setRoute] = useState<RouteKey>('dashboard');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const api = useMemo(() => {
    const client = axios.create({
      baseURL: API_URL,
      timeout: 45000,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });
    client.interceptors.request.use(config => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
    return client;
  }, [token]);

  const logout = () => {
    setToken(null);
    setUser(null);
    setRoute('dashboard');
  };

  if (!token || !user) {
    return <LoginScreen onLogin={(nextUser, nextToken) => { setUser(nextUser); setToken(nextToken); }} />;
  }

  return (
    <AppShell
      user={user}
      route={route}
      api={api}
      drawerOpen={drawerOpen}
      setDrawerOpen={setDrawerOpen}
      setRoute={setRoute}
      logout={logout}
    />
  );
}

function LoginScreen({ onLogin }: { onLogin: (user: User, token: string) => void }) {
  const [email, setEmail] = useState('admin@souq-aldhab.sy');
  const [password, setPassword] = useState('Admin@2026!');
  const [loading, setLoading] = useState(false);

  const client = useMemo(() => axios.create({
    baseURL: API_URL,
    timeout: 45000,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  }), []);

  const submit = async () => {
    if (!email || !password) {
      Alert.alert('تنبيه', 'أدخل البريد وكلمة المرور.');
      return;
    }
    setLoading(true);
    try {
      const response = await client.post('/api/auth/login', {
        email,
        password,
        device_name: 'Souq Aldhab Native Android',
      });
      onLogin(response.data.user, response.data.token);
    } catch (error: any) {
      const message = error?.response?.data?.message || 'تعذر تسجيل الدخول. تحقق من البيانات أو اتصال السيرفر.';
      Alert.alert('فشل تسجيل الدخول', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenFrame>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={palette.page} />
        <ExpoStatusBar style="light" />
        <View style={styles.loginWrap}>
          <View style={styles.loginLogo}>
            <Shield color={palette.goldBright} size={42} strokeWidth={1.8} />
          </View>
          <Text style={styles.brandTitle}>سوق الذهب</Text>
          <Text style={styles.brandSub}>Security Intelligence</Text>

          <View style={styles.loginCard}>
            <Text style={styles.loginTitle}>تسجيل الدخول السيادي</Text>
            <Text style={styles.loginHint}>تطبيق React Native حقيقي متصل مباشرة بقاعدة Render</Text>

            <Text style={styles.inputLabel}>البريد الإلكتروني</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="admin@souq-aldhab.sy"
              placeholderTextColor={palette.dim}
              style={styles.input}
              textAlign="right"
            />

            <Text style={styles.inputLabel}>كلمة المرور</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••••"
              placeholderTextColor={palette.dim}
              style={styles.input}
              textAlign="right"
            />

            <TouchableOpacity style={styles.primaryButton} onPress={submit} disabled={loading}>
              {loading ? <ActivityIndicator color="#241806" /> : <Text style={styles.primaryButtonText}>دخول المنظومة</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </ScreenFrame>
  );
}

function AppShell({
  user,
  route,
  api,
  drawerOpen,
  setDrawerOpen,
  setRoute,
  logout,
}: {
  user: User;
  route: RouteKey;
  api: AxiosInstance;
  drawerOpen: boolean;
  setDrawerOpen: (value: boolean) => void;
  setRoute: (value: RouteKey) => void;
  logout: () => void;
}) {
  const current = routes.find(item => item.key === route) || routes[0];

  return (
    <ScreenFrame>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="light-content" backgroundColor={palette.page} />
        <ExpoStatusBar style="light" />

        <View style={styles.topBar}>
          <TouchableOpacity style={styles.iconButton} onPress={() => setDrawerOpen(true)}>
            <Menu color={palette.goldBright} size={24} />
          </TouchableOpacity>
          <View style={styles.topSearch}>
            <Search color={palette.muted} size={17} />
            <Text style={styles.topSearchText}>بحث شامل...</Text>
          </View>
          <View style={styles.agentBadge}>
            <Text style={styles.agentLetter}>{user.name?.[0] || 'أ'}</Text>
          </View>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentInner}
          showsVerticalScrollIndicator={false}
        >
          <Header title={current.label} subtitle={current.subtitle} icon={current.icon} />
          {route === 'dashboard' && <DashboardScreen api={api} />}
          {route === 'reports' && <ReportsScreen api={api} />}
          {route === 'persons' && <PersonsScreen api={api} />}
          {route === 'shops' && <ShopsScreen api={api} />}
          {route === 'notifications' && <NotificationsScreen api={api} />}
          {route === 'scanner' && <ScannerScreen />}
          {route === 'alerts' && <SimpleEndpointScreen api={api} endpoint="/api/alerts" emptyText="لا توجد تنبيهات حالياً" />}
          {route === 'stolen' && <SimpleEndpointScreen api={api} endpoint="/api/stolen-items" emptyText="لا توجد بلاغات مسروقة" />}
          {route === 'ocr' && <SimpleEndpointScreen api={api} endpoint="/api/ocr-scans" emptyText="لا توجد عمليات OCR" />}
          {route === 'investigations' && <SimpleEndpointScreen api={api} endpoint="/api/investigations" emptyText="لا توجد تحقيقات" />}
          {route === 'blacklist' && <SimpleEndpointScreen api={api} endpoint="/api/blacklists" emptyText="القائمة فارغة" />}
          {route === 'settings' && <SettingsScreen user={user} apiUrl={API_URL} />}
        </ScrollView>

        <Drawer
          visible={drawerOpen}
          activeRoute={route}
          user={user}
          onClose={() => setDrawerOpen(false)}
          onNavigate={next => {
            setRoute(next);
            setDrawerOpen(false);
          }}
          logout={logout}
        />
      </SafeAreaView>
    </ScreenFrame>
  );
}

function ScreenFrame({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient colors={['#060504', '#0f0c08', '#171006']} style={styles.root}>
      <View style={styles.glowOne} />
      <View style={styles.glowTwo} />
      {children}
    </LinearGradient>
  );
}

function Header({
  title,
  subtitle,
  icon: Icon,
}: {
  title: string;
  subtitle: string;
  icon: IconComponent;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerIcon}>
        <Icon color={palette.goldBright} size={30} strokeWidth={1.8} />
      </View>
      <View style={styles.headerText}>
        <View style={styles.statusLine}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>نظام نشط</Text>
        </View>
        <Text style={styles.headerTitle}>{title}</Text>
        <Text style={styles.headerSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

function DashboardScreen({ api }: { api: AxiosInstance }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/dashboard/stats');
      setStats(response.data || {});
    } catch {
      Alert.alert('خطأ', 'تعذر تحميل إحصائيات اللوحة.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => { load(); }, []);

  const cards = [
    { label: 'إجمالي البلاغات', value: stats?.total_reports ?? 0, icon: ClipboardList },
    { label: 'تنبيهات أمنية', value: stats?.active_alerts ?? 0, icon: ShieldAlert },
    { label: 'تحقيقات مفتوحة', value: stats?.open_investigations ?? 0, icon: Briefcase },
    { label: 'محلات مسجلة', value: stats?.shops_count ?? 0, icon: Building2 },
    { label: 'أشخاص عالي الخطورة', value: stats?.high_risk_persons ?? 0, icon: Users },
    { label: 'قطع مسروقة', value: stats?.stolen_items ?? 0, icon: Shield },
  ];

  return (
    <View>
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.primarySmall}>
          <Text style={styles.primarySmallText}>إصدار بلاغ فوري</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.ghostSmall} onPress={load}>
          <RefreshCw color={palette.goldBright} size={17} />
          <Text style={styles.ghostSmallText}>مزامنة</Text>
        </TouchableOpacity>
      </View>
      {loading && !stats ? <ActivityIndicator color={palette.goldBright} style={{ marginTop: 32 }} /> : (
        <View style={styles.cardGrid}>
          {cards.map(item => <MetricCard key={item.label} {...item} />)}
        </View>
      )}
    </View>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: IconComponent;
}) {
  return (
    <View style={styles.metricCard}>
      <View style={styles.metricIcon}>
        <Icon color={palette.goldBright} size={23} strokeWidth={1.8} />
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricSub}>بيانات مباشرة من القاعدة</Text>
    </View>
  );
}

function ReportsScreen({ api }: { api: AxiosInstance }) {
  return <ListScreen<Report>
    api={api}
    endpoint="/api/reports"
    emptyText="لا توجد بلاغات"
    renderItem={item => (
      <NativeCard
        title={item.report_number || `بلاغ رقم ${item.id}`}
        subtitle={item.person?.full_name || item.shop?.name || 'بلاغ أمني'}
        badge={item.risk_level || item.status || 'قيد المتابعة'}
      />
    )}
  />;
}

function PersonsScreen({ api }: { api: AxiosInstance }) {
  return <ListScreen<Person>
    api={api}
    endpoint="/api/persons"
    emptyText="لا يوجد أشخاص"
    renderItem={item => (
      <NativeCard
        title={item.full_name || `شخص رقم ${item.id}`}
        subtitle={`الرقم الوطني: ${item.national_id || 'غير متوفر'}`}
        badge={item.father_name || item.mother_name || 'هوية'}
      />
    )}
  />;
}

function ShopsScreen({ api }: { api: AxiosInstance }) {
  return <ListScreen<Shop>
    api={api}
    endpoint="/api/shops"
    emptyText="لا توجد محلات"
    renderItem={item => (
      <NativeCard
        title={item.name || `محل رقم ${item.id}`}
        subtitle={item.owner_name || item.license_number || 'منشأة ذهب'}
        badge={`${item.trust_score ?? 0} ثقة`}
      />
    )}
  />;
}

function NotificationsScreen({ api }: { api: AxiosInstance }) {
  return <ListScreen<NotificationItem>
    api={api}
    endpoint="/api/notifications"
    emptyText="لا توجد إشعارات جديدة"
    renderItem={item => (
      <NativeCard
        title={item.title || `إشعار رقم ${item.id}`}
        subtitle={item.message || 'رسالة من النظام المركزي'}
        badge={item.is_read ? 'مقروء' : 'جديد'}
      />
    )}
  />;
}

function SimpleEndpointScreen({ api, endpoint, emptyText }: { api: AxiosInstance; endpoint: string; emptyText: string }) {
  return <ListScreen<any>
    api={api}
    endpoint={endpoint}
    emptyText={emptyText}
    renderItem={item => (
      <NativeCard
        title={item.title || item.name || item.report_number || item.case_number || `سجل رقم ${item.id}`}
        subtitle={item.description || item.message || item.status || 'سجل أمني'}
        badge={item.risk_level || item.type || item.status || 'نشط'}
      />
    )}
  />;
}

function ListScreen<T extends { id: number }>({
  api,
  endpoint,
  emptyText,
  renderItem,
}: {
  api: AxiosInstance;
  endpoint: string;
  emptyText: string;
  renderItem: (item: T) => React.ReactElement;
}) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const response = await api.get<ApiList<T> | T[]>(endpoint);
      const payload = response.data;
      setItems(Array.isArray(payload) ? payload : payload.data || []);
    } catch {
      Alert.alert('خطأ', 'تعذر تحميل البيانات من السيرفر.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => { load(); }, [endpoint]);

  return (
    <View style={styles.listBox}>
      <View style={styles.listToolbar}>
        <Text style={styles.listTitle}>البيانات الحقيقية فقط</Text>
        <TouchableOpacity style={styles.roundRefresh} onPress={load}>
          <RefreshCw color={palette.goldBright} size={18} />
        </TouchableOpacity>
      </View>
      <FlatList
        data={items}
        keyExtractor={item => String(item.id)}
        scrollEnabled={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={palette.goldBright} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            {loading ? <ActivityIndicator color={palette.goldBright} /> : (
              <>
                <Shield color={palette.dim} size={38} />
                <Text style={styles.emptyTitle}>{emptyText}</Text>
              </>
            )}
          </View>
        }
        renderItem={({ item }) => renderItem(item)}
      />
    </View>
  );
}

function NativeCard({ title, subtitle, badge }: { title: string; subtitle: string; badge: string }) {
  return (
    <TouchableOpacity style={styles.nativeCard}>
      <View style={styles.nativeIcon}>
        <Shield color={palette.goldBright} size={20} />
      </View>
      <View style={styles.nativeCardText}>
        <Text style={styles.nativeTitle}>{title}</Text>
        <Text style={styles.nativeSubtitle} numberOfLines={2}>{subtitle}</Text>
      </View>
      <Text style={styles.nativeBadge}>{badge}</Text>
    </TouchableOpacity>
  );
}

function ScannerScreen() {
  return (
    <View style={styles.scanCard}>
      <View style={styles.scanIcon}>
        <Camera color={palette.goldBright} size={38} strokeWidth={1.6} />
      </View>
      <Text style={styles.scanTitle}>مسح الهوية الوطنية</Text>
      <Text style={styles.scanText}>هذه شاشة Native جاهزة لربط الكاميرا ورفع الصور مباشرة إلى خدمة OCR بدون WebView.</Text>
      <TouchableOpacity style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>تصوير بالكاميرا</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>رفع من الملفات</Text>
      </TouchableOpacity>
    </View>
  );
}

function SettingsScreen({ user, apiUrl }: { user: User; apiUrl: string }) {
  return (
    <View style={styles.settingsCard}>
      <Text style={styles.settingsTitle}>بيانات الجلسة</Text>
      <InfoRow label="المستخدم" value={user.name} />
      <InfoRow label="البريد" value={user.email} />
      <InfoRow label="الأدوار" value={user.roles?.join('، ') || 'غير محدد'} />
      <InfoRow label="API" value={apiUrl} />
      <Text style={styles.settingsNote}>هذه نسخة React Native فعلية، وليست WebView.</Text>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function Drawer({
  visible,
  activeRoute,
  user,
  onClose,
  onNavigate,
  logout,
}: {
  visible: boolean;
  activeRoute: RouteKey;
  user: User;
  onClose: () => void;
  onNavigate: (route: RouteKey) => void;
  logout: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.drawerBackdrop} onPress={onClose}>
        <Pressable style={styles.drawer}>
          <View style={styles.drawerHeader}>
            <View style={styles.drawerLogo}>
              <Shield color={palette.goldBright} size={28} />
            </View>
            <View>
              <Text style={styles.drawerBrand}>سوق الذهب</Text>
              <Text style={styles.drawerSub}>Security Intelligence</Text>
            </View>
            <TouchableOpacity style={styles.drawerClose} onPress={onClose}>
              <ChevronLeft color={palette.goldBright} size={22} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {routes.map(item => {
              const Icon = item.icon;
              const active = item.key === activeRoute;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.drawerItem, active && styles.drawerItemActive]}
                  onPress={() => onNavigate(item.key)}
                >
                  <Icon color={active ? '#1c1306' : palette.goldBright} size={21} />
                  <View style={styles.drawerItemText}>
                    <Text style={[styles.drawerItemLabel, active && styles.drawerItemLabelActive]}>{item.label}</Text>
                    <Text style={[styles.drawerItemSub, active && styles.drawerItemSubActive]}>{item.subtitle}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={styles.drawerUser}>
            <View style={styles.agentBadge}>
              <Text style={styles.agentLetter}>{user.name?.[0] || 'أ'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.drawerUserName}>{user.name}</Text>
              <Text style={styles.drawerUserRole}>Sovereign Agent</Text>
            </View>
            <TouchableOpacity onPress={logout}>
              <LogOut color={palette.red} size={22} />
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.page },
  safe: { flex: 1 },
  glowOne: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(194,138,50,0.14)',
    top: -70,
    right: -80,
  },
  glowTwo: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(234,208,124,0.08)',
    bottom: -90,
    left: -80,
  },
  loginWrap: { flex: 1, justifyContent: 'center', padding: 24 },
  loginLogo: {
    alignSelf: 'center',
    width: 86,
    height: 86,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.amberBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  brandTitle: { color: palette.text, fontSize: 34, fontWeight: '900', textAlign: 'center' },
  brandSub: { color: palette.muted, fontSize: 13, fontWeight: '800', textAlign: 'center', marginBottom: 28 },
  loginCard: {
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: 'rgba(21,18,13,0.92)',
    borderRadius: 32,
    padding: 22,
  },
  loginTitle: { color: palette.text, fontSize: 23, fontWeight: '900', textAlign: 'right' },
  loginHint: { color: palette.muted, fontSize: 12, lineHeight: 21, marginTop: 6, marginBottom: 20, textAlign: 'right' },
  inputLabel: { color: palette.muted, fontSize: 13, fontWeight: '800', textAlign: 'right', marginBottom: 8 },
  input: {
    backgroundColor: '#0d0b08',
    color: palette.text,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginBottom: 16,
    fontSize: 15,
  },
  primaryButton: {
    backgroundColor: palette.goldSoft,
    borderRadius: 20,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryButtonText: { color: '#201405', fontSize: 16, fontWeight: '900' },
  ghostButton: {
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  ghostButtonText: { color: palette.goldBright, fontSize: 15, fontWeight: '900' },
  topBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topSearch: {
    flex: 1,
    height: 46,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: 'rgba(21,18,13,0.86)',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  topSearchText: { color: palette.muted, fontWeight: '800' },
  agentBadge: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: palette.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  agentLetter: { color: '#1f1405', fontSize: 18, fontWeight: '900' },
  content: { flex: 1 },
  contentInner: { padding: 16, paddingBottom: 36 },
  header: {
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 30,
    backgroundColor: 'rgba(21,18,13,0.62)',
    padding: 20,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 16,
    marginBottom: 18,
  },
  headerIcon: {
    width: 66,
    height: 66,
    borderRadius: 22,
    backgroundColor: palette.amberBg,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1, alignItems: 'flex-end' },
  statusLine: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7, marginBottom: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: palette.green },
  statusText: { color: palette.goldBright, fontSize: 12, fontWeight: '900' },
  headerTitle: { color: palette.text, fontSize: 28, fontWeight: '900', textAlign: 'right' },
  headerSubtitle: { color: palette.muted, fontSize: 12, fontWeight: '800', textAlign: 'right', marginTop: 4 },
  actionsRow: { flexDirection: 'row-reverse', gap: 10, marginBottom: 14 },
  primarySmall: {
    flex: 1,
    backgroundColor: palette.goldSoft,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primarySmallText: { color: '#211505', fontWeight: '900' },
  ghostSmall: {
    minWidth: 110,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.panel,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row-reverse',
    gap: 7,
  },
  ghostSmallText: { color: palette.goldBright, fontWeight: '900' },
  cardGrid: { gap: 14 },
  metricCard: {
    minHeight: 150,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: 'rgba(21,18,13,0.88)',
    padding: 18,
    alignItems: 'flex-end',
  },
  metricIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: palette.amberBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  metricValue: { color: palette.text, fontSize: 42, fontWeight: '900' },
  metricLabel: { color: palette.goldBright, fontSize: 16, fontWeight: '900', marginTop: 2 },
  metricSub: { color: palette.muted, fontSize: 12, fontWeight: '800', marginTop: 4 },
  listBox: {
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 30,
    backgroundColor: 'rgba(21,18,13,0.52)',
    padding: 14,
  },
  listToolbar: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  listTitle: { color: palette.goldBright, fontSize: 14, fontWeight: '900' },
  roundRefresh: {
    width: 42,
    height: 42,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: { minHeight: 220, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyTitle: { color: palette.muted, fontSize: 16, fontWeight: '900' },
  nativeCard: {
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 22,
    backgroundColor: '#0e0c09',
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  nativeIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: palette.amberBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nativeCardText: { flex: 1, alignItems: 'flex-end' },
  nativeTitle: { color: palette.text, fontSize: 15, fontWeight: '900', textAlign: 'right' },
  nativeSubtitle: { color: palette.muted, fontSize: 12, fontWeight: '700', textAlign: 'right', marginTop: 4 },
  nativeBadge: {
    color: '#221607',
    backgroundColor: palette.goldSoft,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    fontSize: 11,
    fontWeight: '900',
  },
  scanCard: {
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 32,
    backgroundColor: 'rgba(21,18,13,0.72)',
    padding: 22,
    alignItems: 'center',
  },
  scanIcon: {
    width: 104,
    height: 104,
    borderRadius: 34,
    backgroundColor: palette.amberBg,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  scanTitle: { color: palette.text, fontSize: 23, fontWeight: '900', textAlign: 'center' },
  scanText: { color: palette.muted, fontSize: 13, lineHeight: 22, textAlign: 'center', marginVertical: 12 },
  settingsCard: {
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 28,
    backgroundColor: palette.panel,
    padding: 18,
  },
  settingsTitle: { color: palette.text, fontSize: 20, fontWeight: '900', textAlign: 'right', marginBottom: 12 },
  infoRow: { borderTopWidth: 1, borderTopColor: palette.line, paddingVertical: 13, alignItems: 'flex-end' },
  infoLabel: { color: palette.muted, fontSize: 12, fontWeight: '900' },
  infoValue: { color: palette.text, fontSize: 14, fontWeight: '800', textAlign: 'right', marginTop: 4 },
  settingsNote: { color: palette.green, fontWeight: '900', textAlign: 'right', marginTop: 18 },
  drawerBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.64)', alignItems: 'flex-end' },
  drawer: {
    width: '82%',
    maxWidth: 340,
    height: '100%',
    backgroundColor: '#100d09',
    borderLeftWidth: 1,
    borderLeftColor: palette.line,
    padding: 16,
  },
  drawerHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12, marginBottom: 18 },
  drawerLogo: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: palette.amberBg,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerBrand: { color: palette.text, fontSize: 22, fontWeight: '900', textAlign: 'right' },
  drawerSub: { color: palette.muted, fontSize: 11, fontWeight: '900' },
  drawerClose: { marginRight: 'auto', width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  drawerItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 18,
    marginBottom: 6,
  },
  drawerItemActive: { backgroundColor: palette.goldSoft },
  drawerItemText: { flex: 1, alignItems: 'flex-end' },
  drawerItemLabel: { color: palette.text, fontSize: 15, fontWeight: '900', textAlign: 'right' },
  drawerItemLabelActive: { color: '#1d1305' },
  drawerItemSub: { color: palette.muted, fontSize: 10, fontWeight: '800', marginTop: 2 },
  drawerItemSubActive: { color: '#5d4215' },
  drawerUser: {
    borderTopWidth: 1,
    borderTopColor: palette.line,
    paddingTop: 14,
    marginTop: 12,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  drawerUserName: { color: palette.text, fontSize: 14, fontWeight: '900', textAlign: 'right' },
  drawerUserRole: { color: palette.muted, fontSize: 11, fontWeight: '800', textAlign: 'right' },
});
