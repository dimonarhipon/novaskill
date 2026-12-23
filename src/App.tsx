import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import {
  TrendingUp,
  Users,
  Clock,
  Phone,
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  X,
  Zap,
  BarChart3,
  Calculator,
  Target,
} from "lucide-react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const periodData = {
  june: {
    label: "Июнь",
    warmContacts: 92,
    hotLeads: 9,
    ratio: 10.2,
  },
  july: {
    label: "Июль",
    warmContacts: 127,
    hotLeads: 14,
    ratio: 9.1,
  },
  august: {
    label: "Август",
    warmContacts: 176,
    hotLeads: 18,
    ratio: 9.8,
  },
};

const flowChartData = [
  { month: "Июнь", warm: 92, hot: 9 },
  { month: "Июль", warm: 127, hot: 14 },
  { month: "Август", warm: 176, hot: 18 },
];

const funnelWarm = [
  { name: "Начали диалог", value: 64, fill: "#6366f1" },
  { name: "Оформили заказ", value: 18, fill: "#8b5cf6" },
  { name: "Полностью оплатили", value: 7, fill: "#a78bfa" },
];

const funnelHot = [
  { name: "Начали диалог", value: 82, fill: "#f59e0b" },
  { name: "Оформили заказ", value: 61, fill: "#d97706" },
  { name: "Полностью оплатили", value: 43, fill: "#b45309" },
];

const trafficDistribution = [
  { hour: "09:00", value: 3 },
  { hour: "10:00", value: 4 },
  { hour: "11:00", value: 5 },
  { hour: "12:00", value: 5 },
  { hour: "13:00", value: 4 },
  { hour: "14:00", value: 5 },
  { hour: "15:00", value: 5 },
  { hour: "16:00", value: 4 },
  { hour: "17:00", value: 5 },
  { hour: "18:30", value: 14 },
  { hour: "19:30", value: 18 },
  { hour: "20:30", value: 17 },
  { hour: "21:30", value: 15 },
  { hour: "22:30", value: 10 },
];

// ─── CALCULATIONS ────────────────────────────────────────────────────────────

const DAILY_WORK_HOURS = 48;
const USEFUL_HOURS_PER_MANAGER = 7;
const BASE_MANAGERS_PER_DAY = Math.ceil(DAILY_WORK_HOURS / USEFUL_HOURS_PER_MANAGER);

function calcBaseStaff() {
  // 5/2 schedule: each person works 5 out of 7 days
  return Math.ceil((BASE_MANAGERS_PER_DAY * 7) / 5);
}

function calcStaffWithReserve() {
  // Add 30% for vacations, sick leave, peaks
  return Math.ceil(calcBaseStaff() * 1.3);
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function KPICard({
  icon: Icon,
  label,
  value,
  sublabel,
  color = "indigo",
}: {
  icon: any;
  label: string;
  value: string | number;
  sublabel?: string;
  color?: string;
}) {
  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {sublabel && (
            <p className="text-xs text-gray-400 mt-1">{sublabel}</p>
          )}
        </div>
        <div className={`p-2.5 rounded-xl ${colorMap[color]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: any;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-50 rounded-lg">
          <Icon size={20} className="text-indigo-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      </div>
      {subtitle && (
        <p className="text-sm text-gray-500 mt-2 ml-11">{subtitle}</p>
      )}
    </div>
  );
}

function Modal({
  isOpen,
  onClose,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          <X size={20} className="text-gray-500" />
        </button>
        {children}
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────

export default function App() {
  const [activePeriod, setActivePeriod] = useState<
    "june" | "july" | "august"
  >("august");
  const [funnelType, setFunnelType] = useState<"warm" | "hot">("hot");
  const [managersPerShift, setManagersPerShift] = useState(7);
  const [showRecommendation, setShowRecommendation] = useState(false);

  const currentData = periodData[activePeriod];

  const loadPerManager = useMemo(() => {
    return +(DAILY_WORK_HOURS / managersPerShift).toFixed(1);
  }, [managersPerShift]);

  const loadStatus = useMemo(() => {
    if (loadPerManager > 7.5) return { label: "Дефицит", color: "rose", desc: "Нагрузка превышает возможности менеджеров" };
    if (loadPerManager > 6.5) return { label: "Баланс", color: "emerald", desc: "Оптимальная загрузка команды" };
    return { label: "Резерв", color: "sky", desc: "Есть запас на обработку пиков" };
  }, [loadPerManager]);

  const baseStaff = calcBaseStaff();
  const staffWithReserve = calcStaffWithReserve();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      {/* ─── HEADER ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">NovaSkill</h1>
              <p className="text-xs text-gray-400 hidden sm:block">
                Аналитика отдела продаж
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowRecommendation(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all active:scale-95"
          >
            <span className="hidden sm:inline">Показать рекомендацию</span>
            <span className="sm:hidden">Решение</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-10">
        {/* ─── HERO ───────────────────────────────────────────── */}
        <section className="text-center py-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium mb-4">
            <Target size={14} />
            Отчёт для коммерческого директора
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight">
            Собственный отдел продаж:
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
              переходить или нет?
            </span>
          </h2>
          <p className="text-gray-500 mt-4 max-w-xl mx-auto text-sm sm:text-base">
            Анализ потока обращений, загрузки команды и расчёт необходимого штата
            для NovaSkill
          </p>
        </section>

        {/* ─── PERIOD SWITCHER + KPI ──────────────────────────── */}
        <section>
          <SectionTitle
            icon={TrendingUp}
            title="Поток обращений"
            subtitle="Динамика тёплых контактов и горячих заявок по месяцам"
          />

          {/* Period Switcher */}
          <div className="flex gap-2 mb-6">
            {(Object.keys(periodData) as Array<"june" | "july" | "august">).map(
              (key) => (
                <button
                  key={key}
                  onClick={() => setActivePeriod(key)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    activePeriod === key
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                      : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300"
                  }`}
                >
                  {periodData[key].label}
                </button>
              )
            )}
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
            <KPICard
              icon={Users}
              label="Тёплые контакты/день"
              value={currentData.warmContacts}
              sublabel={`Рост ${activePeriod === "june" ? "—" : activePeriod === "july" ? "+38%" : "+39%"}`}
              color="indigo"
            />
            <KPICard
              icon={Zap}
              label="Горячие заявки/день"
              value={currentData.hotLeads}
              sublabel={`Рост ${activePeriod === "june" ? "—" : activePeriod === "july" ? "+56%" : "+29%"}`}
              color="amber"
            />
            <KPICard
              icon={BarChart3}
              label="Конверсия в горячую"
              value={`${currentData.ratio}%`}
              sublabel="1 заявка на N контактов"
              color="emerald"
            />
            <KPICard
              icon={AlertTriangle}
              label="Пик в запуск"
              value="690"
              sublabel="контактов / 86 заявок"
              color="rose"
            />
          </div>

          {/* Flow Chart */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-4">
              Динамика потока, контактов в день
            </p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={flowChartData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                />
                <Bar
                  dataKey="warm"
                  name="Тёплые контакты"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="hot"
                  name="Горячие заявки"
                  fill="#f59e0b"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* ─── TRAFFIC TIMING ─────────────────────────────────── */}
        <section>
          <SectionTitle
            icon={Clock}
            title="Когда приходит поток"
            subtitle="Распределение обращений по времени суток"
          />

          <div className="grid sm:grid-cols-3 gap-3 mb-6">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 text-white">
              <p className="text-3xl font-bold">64%</p>
              <p className="text-sm text-indigo-100 mt-1">
                контактов с 18:30 до 22:30
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <p className="text-3xl font-bold text-gray-900">7 дней</p>
              <p className="text-sm text-gray-500 mt-1">
                отдел работает без выходных
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <p className="text-3xl font-bold text-gray-900">2 дня</p>
              <p className="text-sm text-gray-500 mt-1">
                длится пиковая нагрузка запуска
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-4">
              Распределение по часам (% от дневного потока)
            </p>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trafficDistribution}>
                <defs>
                  <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="hour"
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  interval={1}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                  formatter={(value: number) => [`${value}%`, "Доля потока"]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#colorTraffic)"
                />
              </AreaChart>
            </ResponsiveContainer>
            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
              <div className="w-3 h-3 bg-indigo-500 rounded-full" />
              Вечерний пик: 64% всех обращений приходят после 18:30
            </div>
          </div>
        </section>

        {/* ─── CURRENT TEAM ───────────────────────────────────── */}
        <section>
          <SectionTitle
            icon={Users}
            title="Текущая аутсорсинговая команда"
            subtitle="Подрядчик: 12 менеджеров, 9,2 в смене"
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <Phone size={18} className="text-indigo-500 mb-2" />
              <p className="text-xl font-bold text-gray-900">96</p>
              <p className="text-xs text-gray-500">попыток звонка / менеджер</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <MessageSquare size={18} className="text-purple-500 mb-2" />
              <p className="text-xl font-bold text-gray-900">118</p>
              <p className="text-xs text-gray-500">сообщений / менеджер</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <Clock size={18} className="text-amber-500 mb-2" />
              <p className="text-xl font-bold text-gray-900">128 мин</p>
              <p className="text-xs text-gray-500">телефон / менеджер</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <BarChart3 size={18} className="text-emerald-500 mb-2" />
              <p className="text-xl font-bold text-gray-900">6,2 ч</p>
              <p className="text-xs text-gray-500">активность / менеджер</p>
            </div>
          </div>
        </section>

        {/* ─── SPEED ──────────────────────────────────────────── */}
        <section>
          <SectionTitle
            icon={Zap}
            title="Скорость обработки"
            subtitle="Проблемы текущей аутсорсинговой модели"
          />

          <div className="grid sm:grid-cols-3 gap-3 mb-4">
            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5">
              <p className="text-2xl font-bold text-rose-700">8ч 40мин</p>
              <p className="text-sm text-rose-600 mt-1">
                медиана первого касания
              </p>
            </div>
            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5">
              <p className="text-2xl font-bold text-amber-700">6%</p>
              <p className="text-sm text-amber-600 mt-1">
                получают ответ за 15 минут
              </p>
            </div>
            <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5">
              <p className="text-2xl font-bold text-orange-700">34%</p>
              <p className="text-sm text-orange-600 mt-1">
                отвечают за 3 рабочих часа
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-rose-50 rounded-lg flex-shrink-0">
                <AlertTriangle size={18} className="text-rose-500" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  65% сообщений — только автоответ
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  На большинство входящих сообщений сначала отвечает автоматика.
                  Человек подключается позже или не подключается вовсе. Это
                  критично при вечернем пике, когда приходит 64% трафика.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── FUNNEL ─────────────────────────────────────────── */}
        <section>
          <SectionTitle
            icon={Target}
            title="Воронка конверсии"
            subtitle="Из 100 контактов на каждом этапе"
          />

          {/* Funnel Switcher */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setFunnelType("warm")}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                funnelType === "warm"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-300"
              }`}
            >
              Тёплые контакты
            </button>
            <button
              onClick={() => setFunnelType("hot")}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                funnelType === "hot"
                  ? "bg-amber-500 text-white shadow-md shadow-amber-200"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-amber-300"
              }`}
            >
              Горячие заявки
            </button>
          </div>

          {/* Funnel Visualization */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="space-y-4">
              {(funnelType === "warm" ? funnelWarm : funnelHot).map(
                (step, i) => {
                  const prev = i === 0 ? 100 : (funnelType === "warm" ? funnelWarm : funnelHot)[i - 1].value;
                  const conversionFromPrev = Math.round((step.value / prev) * 100);
                  return (
                    <div key={step.name}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-gray-700">
                          {step.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-gray-900">
                            {step.value}
                          </span>
                          <span className="text-xs text-gray-400">из 100</span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-8 relative overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700 ease-out flex items-center justify-end pr-3"
                          style={{
                            width: `${step.value}%`,
                            backgroundColor: step.fill,
                          }}
                        >
                          {step.value > 15 && (
                            <span className="text-xs font-medium text-white">
                              {conversionFromPrev}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {funnelType === "warm" ? "7%" : "43%"}
                </p>
                <p className="text-xs text-gray-500">
                  итоговая конверсия в оплату
                </p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {funnelType === "warm"
                    ? `~${Math.round(currentData.warmContacts * 0.07)}`
                    : `~${Math.round(currentData.hotLeads * 0.43)}`}
                </p>
                <p className="text-xs text-gray-500">
                  оплат в день ({activePeriod === "june" ? "июнь" : activePeriod === "july" ? "июль" : "август"})
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── STAFF CALCULATOR ───────────────────────────────── */}
        <section>
          <SectionTitle
            icon={Calculator}
            title="Расчёт штата"
            subtitle="Интерактивный калькулятор нагрузки и необходимого количества менеджеров"
          />

          {/* Staff Summary Cards */}
          <div className="grid sm:grid-cols-3 gap-3 mb-6">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                Потребность в часах
              </p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {DAILY_WORK_HOURS} ч/день
              </p>
              <p className="text-xs text-gray-400 mt-1">полезной работы</p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                Базовый штат (5/2)
              </p>
              <p className="text-2xl font-bold text-indigo-600 mt-1">
                {baseStaff} менеджеров
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {BASE_MANAGERS_PER_DAY} в смене × 7 / 5
              </p>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                С резервом (отпуска, пики)
              </p>
              <p className="text-2xl font-bold text-purple-600 mt-1">
                {staffWithReserve} менеджеров
              </p>
              <p className="text-xs text-gray-400 mt-1">+30% на замещение</p>
            </div>
          </div>

          {/* Interactive Slider */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-gray-700">
                Менеджеров в смене
              </p>
              <span className="text-2xl font-bold text-indigo-600">
                {managersPerShift}
              </span>
            </div>

            <input
              type="range"
              min={4}
              max={12}
              value={managersPerShift}
              onChange={(e) => setManagersPerShift(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-indigo-600"
            />

            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>4</span>
              <span>8</span>
              <span>12</span>
            </div>

            {/* Status */}
            <div className="mt-6 grid sm:grid-cols-3 gap-3">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-500">Нагрузка на менеджера</p>
                <p className="text-xl font-bold text-gray-900 mt-1">
                  {loadPerManager} ч
                </p>
                <p className="text-xs text-gray-400">
                  из {USEFUL_HOURS_PER_MANAGER} возможных
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-500">Утилизация</p>
                <p className="text-xl font-bold text-gray-900 mt-1">
                  {Math.min(100, Math.round((loadPerManager / USEFUL_HOURS_PER_MANAGER) * 100))}%
                </p>
                <p className="text-xs text-gray-400">рабочего времени</p>
              </div>
              <div
                className={`rounded-xl p-4 ${
                  loadStatus.color === "rose"
                    ? "bg-rose-50"
                    : loadStatus.color === "emerald"
                    ? "bg-emerald-50"
                    : "bg-sky-50"
                }`}
              >
                <p
                  className={`text-xs font-medium ${
                    loadStatus.color === "rose"
                      ? "text-rose-600"
                      : loadStatus.color === "emerald"
                      ? "text-emerald-600"
                      : "text-sky-600"
                  }`}
                >
                  Статус
                </p>
                <p
                  className={`text-xl font-bold mt-1 ${
                    loadStatus.color === "rose"
                      ? "text-rose-700"
                      : loadStatus.color === "emerald"
                      ? "text-emerald-700"
                      : "text-sky-700"
                  }`}
                >
                  {loadStatus.label}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {loadStatus.desc}
                </p>
              </div>
            </div>

            {/* Visual Load Bar */}
            <div className="mt-5">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>0 ч</span>
                <span className="text-emerald-500">Оптимум: 6.5–7 ч</span>
                <span>{USEFUL_HOURS_PER_MANAGER} ч</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4 relative overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    loadStatus.color === "rose"
                      ? "bg-rose-500"
                      : loadStatus.color === "emerald"
                      ? "bg-emerald-500"
                      : "bg-sky-500"
                  }`}
                  style={{
                    width: `${Math.min(100, (loadPerManager / USEFUL_HOURS_PER_MANAGER) * 100)}%`,
                  }}
                />
                {/* Optimal zone marker */}
                <div
                  className="absolute top-0 bottom-0 border-l-2 border-r-2 border-emerald-300 opacity-50"
                  style={{
                    left: `${(6.5 / USEFUL_HOURS_PER_MANAGER) * 100}%`,
                    width: `${(0.5 / USEFUL_HOURS_PER_MANAGER) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ─── RECOMMENDATION CTA ─────────────────────────────── */}
        <section className="py-6">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-center text-white">
            <h3 className="text-2xl font-bold mb-2">Готовы к решению?</h3>
            <p className="text-indigo-100 mb-6 max-w-md mx-auto text-sm">
              На основе анализа данных мы сформировали рекомендацию по переходу
              на собственный отдел продаж
            </p>
            <button
              onClick={() => setShowRecommendation(true)}
              className="px-8 py-3.5 bg-white text-indigo-700 font-semibold rounded-xl hover:shadow-xl transition-all active:scale-95 inline-flex items-center gap-2"
            >
              Показать рекомендацию
              <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </main>

      {/* ─── FOOTER ───────────────────────────────────────────── */}
      <footer className="border-t border-gray-100 py-6 text-center">
        <p className="text-xs text-gray-400">
          NovaSkill · Аналитический отчёт · Все данные вымышлены для демонстрации
        </p>
      </footer>

      {/* ─── RECOMMENDATION MODAL ─────────────────────────────── */}
      <Modal isOpen={showRecommendation} onClose={() => setShowRecommendation(false)}>
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-100 rounded-xl">
              <CheckCircle size={28} className="text-emerald-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Рекомендация: переходить
              </h3>
              <p className="text-sm text-gray-500">
                Создание собственного отдела продаж
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl p-5 space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Почему переходить:</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span>Поток растёт на 38–39% ежемесячно — аутсорс не справляется со скоростью</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span>64% трафика приходит вечером (18:30–22:30), а медиана ответа — 8ч 40мин</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span>Только 6% лидов получают ответ за 15 минут — теряем горячих клиентов</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                  <span>65% сообщений обрабатывает только автоматика без человеческого участия</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Рекомендуемый штат:</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-xl p-3 border border-gray-200">
                  <p className="text-xs text-gray-500">Базовый (5/2)</p>
                  <p className="text-xl font-bold text-indigo-600">{baseStaff} чел.</p>
                </div>
                <div className="bg-white rounded-xl p-3 border border-gray-200">
                  <p className="text-xs text-gray-500">С резервом</p>
                  <p className="text-xl font-bold text-purple-600">{staffWithReserve} чел.</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Способ перехода:</h4>
              <p className="text-sm text-gray-600">
                <strong>Поэтапный запуск.</strong> Начать с ядра из {baseStaff} менеджеров
                (график 5/2, покрытие 7 дней), обеспечить вечернюю смену с 17:00 до 23:00.
                Через 2 месяца добавить ещё 3 человека для резерва на отпуска и пики запусков.
                Целевой SLA — первое касание за 15 минут для горячих заявок.
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
              <p className="text-sm text-amber-800">
                <strong>Риск:</strong> при текущем росте потока через 3–4 месяца потребуется
                расширение до 15+ менеджеров. Рекомендую заложить бюджет на второй этап найма
                сразу при запуске.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowRecommendation(false)}
            className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Понятно, закрыть
          </button>
        </div>
      </Modal>
    </div>
  );
}
