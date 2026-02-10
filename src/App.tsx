import { useState, useMemo } from 'react';
import { BadgeDollarSign, CalendarDays, ChevronRight, TrendingUp, AlertTriangle, CheckCircle2, Clock, Wallet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Slider } from './components/ui/slider';
import { PaymentChart } from './components/payment-chart';
import { cn } from './lib/utils';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";

function App() {
  const [loanAmount, setLoanAmount] = useState(500000);
  const [customAmount, setCustomAmount] = useState('');
  const [upfrontPayment, setUpfrontPayment] = useState(0);
  const [monthlyPayment, setMonthlyPayment] = useState(20000);

  const calculations = useMemo(() => {
    const serviceFee = loanAmount * 0.07;
    const serviceFeeInstallment = serviceFee / 6;
    const totalToPay = loanAmount + serviceFee;

    // 40% threshold is based on LOAN AMOUNT only
    const threshold = loanAmount * 0.40;

    let cumulativeLoanPayment = upfrontPayment;
    let cumulativeServiceFeePayment = 0;
    let cumulativeTotalPayment = upfrontPayment;
    let reachedMonth = null;

    const schedule = [];
    for (let month = 1; month <= 36; month++) {
      const serviceFeeThisMonth = month <= 6 ? serviceFeeInstallment : 0;
      const totalThisMonth = monthlyPayment + serviceFeeThisMonth;

      cumulativeLoanPayment += monthlyPayment;
      cumulativeServiceFeePayment += serviceFeeThisMonth;
      cumulativeTotalPayment += totalThisMonth;

      const percentageOfLoan = (cumulativeLoanPayment / loanAmount) * 100;

      schedule.push({
        month,
        payment: totalThisMonth,
        cumulativeLoanPayment,
        cumulativeServiceFeePayment,
        cumulativeTotalPayment,
        percentageOfLoan: Math.min(percentageOfLoan, 100),
        threshold: threshold,
        serviceFee: serviceFeeThisMonth,
        monthlyPayment: monthlyPayment
      });

      if (reachedMonth === null && cumulativeLoanPayment >= threshold) {
        reachedMonth = month;
      }

      if (cumulativeTotalPayment >= totalToPay) break;
    }

    const month36Data = schedule[schedule.length - 1];
    const month36TotalPayment = month36Data?.cumulativeTotalPayment || 0;
    const willPayoffIn36 = month36TotalPayment >= totalToPay;

    const remainingLoan = loanAmount - upfrontPayment;
    const minMonthlyPayment = Math.ceil(remainingLoan / 36);

    // Calculate optimal monthly payment for month 5 target
    const amountNeededForMonth5 = threshold - upfrontPayment;
    const optimalMonthly = Math.max(0, Math.ceil(amountNeededForMonth5 / 5));

    return {
      serviceFee,
      totalToPay,
      threshold,
      reachedMonth,
      schedule,
      willPayoffIn36,
      minMonthlyPayment,
      optimalMonthly,
      canGetAtMonth5: reachedMonth !== null && reachedMonth <= 5
    };
  }, [loanAmount, upfrontPayment, monthlyPayment]);

  const handleLoanPreset = (amount: number) => {
    setLoanAmount(amount);
    setCustomAmount('');
    if (upfrontPayment > amount) setUpfrontPayment(amount);
  };

  const handleCustomAmount = (value: string) => {
    setCustomAmount(value);
    const num = parseInt(value.replace(/\D/g, ''));
    if (!isNaN(num) && num > 0) {
      setLoanAmount(num);
      if (upfrontPayment > num) setUpfrontPayment(num);
    }
  };

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
  };

  const formatMillions = (amount: number) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toLocaleString('tr-TR')}M`;
    }
    return `${(amount / 1000).toLocaleString('tr-TR')} Bin ₺`;
  };

  return (
    <div className="min-h-screen bg-slate-50 font-outfit text-slate-900 pb-20">
      {/* Abstract Background */}
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-indigo-900 via-indigo-800 to-slate-50 -z-10" />
      <div className="absolute top-0 inset-x-0 h-[500px] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 -z-10 mix-blend-overlay" />

      <main className="container max-w-7xl mx-auto px-4 pt-12">
        {/* Header */}
        <header className="text-center mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-100 text-sm font-medium backdrop-blur-md"
          >
            <TrendingUp size={16} />
            <span>Finansal Özgürlük Planlayıcısı</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold text-white tracking-tight"
          >
            Fuzuloto Hesaplayıcı
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-indigo-100/80 text-lg max-w-2xl mx-auto"
          >
            Hayalinizdeki araca ulaşmanın en akıllı yolu. Ödeme planınızı oluşturun, teslimat tarihinizi görün.
          </motion.p>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left Column: Inputs */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-4 space-y-6"
          >
            {/* Input Card */}
            <Card className="border-0 shadow-2xl shadow-indigo-900/10 overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Wallet className="text-indigo-600" />
                  Kredi Planı
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8 pt-8">
                {/* Loan Amount */}
                <div className="space-y-4">
                  <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                    Hedeflenen Tutar
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[500000, 1000000, 1500000, 2000000].map((amount) => (
                      <button
                        key={amount}
                        onClick={() => handleLoanPreset(amount)}
                        className={cn(
                          "px-4 py-3 rounded-xl text-sm font-bold transition-all border",
                          loanAmount === amount && !customAmount
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200"
                            : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-slate-50"
                        )}
                      >
                        {formatMillions(amount)}
                      </button>
                    ))}
                  </div>
                  <div className="relative group">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₺</span>
                    <input
                      type="text"
                      value={customAmount}
                      onChange={(e) => handleCustomAmount(e.target.value)}
                      placeholder="Özel Tutar Girin"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>

                {/* Upfront Payment Slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Peşinat</label>
                    <span className="text-lg font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
                      {formatCurrency(upfrontPayment)}
                    </span>
                  </div>
                  <Slider
                    value={[upfrontPayment]}
                    min={0}
                    max={loanAmount}
                    step={5000}
                    onValueChange={(vals) => setUpfrontPayment(vals[0])}
                    className="py-4"
                  />
                  <div className="flex justify-between text-xs font-semibold text-slate-400">
                    <span>%0</span>
                    <span>%{Math.round((upfrontPayment / loanAmount) * 100)}</span>
                  </div>
                </div>

                {/* Monthly Payment Slider */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Aylık Ödeme</label>
                    <span className="text-lg font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
                      {formatCurrency(monthlyPayment)}
                    </span>
                  </div>
                  <Slider
                    value={[monthlyPayment]}
                    min={5000}
                    max={100000}
                    step={1000}
                    onValueChange={(vals) => setMonthlyPayment(vals[0])}
                    className="py-4"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Smart Suggestion Card */}
            {!calculations.canGetAtMonth5 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-amber-50 rounded-2xl p-6 border border-amber-100"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg text-amber-600">
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-amber-900">5. Ayda Teslimat İçin</h4>
                    <p className="text-sm text-amber-800/80 mt-1 leading-relaxed">
                      Mevcut peşinatla, aylık ödemenizi <strong>{formatCurrency(calculations.optimalMonthly)}</strong> seviyesine çıkarırsanız paranızı 5. ayda alabilirsiniz.
                    </p>
                    <button
                      onClick={() => setMonthlyPayment(Math.min(100000, calculations.optimalMonthly))}
                      className="mt-3 text-xs font-bold text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Ödemeyi Güncelle →
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Right Column: Results & Visualization */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-8 space-y-6"
          >
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Kredi Tutarı', value: formatCurrency(loanAmount), icon: Wallet, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                { label: 'Hizmet Bedeli', value: formatCurrency(calculations.serviceFee), icon: BadgeDollarSign, color: 'text-purple-600', bg: 'bg-purple-50' },
                { label: '%40 Eşik', value: formatCurrency(calculations.threshold), icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: 'Toplam Maliyet', value: formatCurrency(calculations.totalToPay), icon: CalendarDays, color: 'text-slate-600', bg: 'bg-slate-100' },
              ].map((kpi, idx) => (
                <Card key={idx} className="border-0 shadow-lg shadow-slate-200/40">
                  <CardContent className="p-5">
                    <div className={cn("inline-flex p-2 rounded-lg mb-3", kpi.bg, kpi.color)}>
                      <kpi.icon size={18} />
                    </div>
                    <div className="text-sm font-semibold text-slate-400">{kpi.label}</div>
                    <div className="text-lg font-bold text-slate-800 mt-1">{kpi.value}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Main Chart + Status */}
            <Card className="border-0 shadow-xl shadow-indigo-900/5 h-[400px] flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Birikim İlerlemesi</CardTitle>
                {calculations.reachedMonth && (
                  <div className={cn(
                    "px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2",
                    calculations.canGetAtMonth5
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  )}>
                    {calculations.canGetAtMonth5 ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                    {calculations.canGetAtMonth5
                      ? "5. Ayda Teslimat!"
                      : `${calculations.reachedMonth}. Ayda Teslimat`}
                  </div>
                )}
              </CardHeader>
              <CardContent className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={calculations.schedule} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorLoan" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 12 }}
                      tickFormatter={(val) => `${val}.Ay`}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 12 }}
                      tickFormatter={(val) => `${val / 1000}k`}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      formatter={(val: number) => formatCurrency(val)}
                    />
                    <ReferenceLine y={calculations.threshold} stroke="#10B981" strokeDasharray="3 3">
                      <text x="10" y={calculations.threshold - 10} fill="#10B981" fontSize={12} fontWeight="bold">%40 Eşik</text>
                    </ReferenceLine>
                    <Area
                      type="monotone"
                      dataKey="cumulativeLoanPayment"
                      name="Ödenen Miktar"
                      stroke="#4F46E5"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorLoan)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Warning Message */}
            <AnimatePresence>
              {!calculations.willPayoffIn36 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl flex items-start gap-4">
                    <AlertTriangle className="text-red-500 shrink-0" />
                    <div>
                      <h4 className="font-bold text-red-900">Ödeme Planı Uyarısı</h4>
                      <p className="text-sm text-red-800 mt-1">
                        Bu planla 36 ayda borç bitmiyor. Minimum aylık ödeme <strong>{formatCurrency(calculations.minMonthlyPayment)}</strong> olmalı.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Detailed Payment Plan Table */}
            <Card className="border-0 shadow-lg shadow-slate-200/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Clock className="text-indigo-600" />
                  Ödeme Planı Detayları
                </CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg">Ay</th>
                      <th className="px-4 py-3">Aylık Ödeme</th>
                      <th className="px-4 py-3">Toplam Ödenen</th>
                      <th className="px-4 py-3">Kalan</th>
                      <th className="px-4 py-3 text-center">İlerleme</th>
                      <th className="px-4 py-3 rounded-r-lg text-right">Durum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {/* Upfront Payment Row */}
                    <tr className="bg-indigo-50/30">
                      <td className="px-4 py-3 font-bold text-indigo-900">Başlangıç</td>
                      <td className="px-4 py-3 font-medium text-indigo-700">{formatCurrency(upfrontPayment)} <span className="text-xs text-indigo-400 font-normal ml-1">(Peşinat)</span></td>
                      <td className="px-4 py-3 text-indigo-900 font-semibold">{formatCurrency(upfrontPayment)}</td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatCurrency(loanAmount - upfrontPayment)} <span className="text-xs text-slate-400">(Anapara)</span><br />
                        {formatCurrency(calculations.serviceFee)} <span className="text-xs text-slate-400">(Hizmet)</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-full bg-slate-100 rounded-full h-2.5">
                          <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${Math.min((upfrontPayment / loanAmount) * 100, 100)}%` }}></div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                          Başlangıç
                        </span>
                      </td>
                    </tr>

                    {calculations.schedule.map((row) => (
                      <tr key={row.month} className={cn("hover:bg-slate-50/80 transition-colors", row.month === 5 && "bg-amber-50/30 hover:bg-amber-50/50")}>
                        <td className="px-4 py-3 font-semibold text-slate-700">
                          {row.month}. Ay
                          {row.month === 5 && <span className="ml-2 text-amber-500">⭐</span>}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-900">{formatCurrency(row.payment)}</div>
                          {row.serviceFee > 0 && (
                            <div className="text-xs text-slate-400">
                              {formatCurrency(row.monthlyPayment)} (A) + {formatCurrency(row.serviceFee)} (H)
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-800">{formatCurrency(row.cumulativeTotalPayment)}</div>
                          <div className="text-xs text-slate-400">
                            {formatCurrency(row.cumulativeLoanPayment)} (A) + {formatCurrency(row.cumulativeServiceFeePayment)} (H)
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-slate-600">
                            {formatCurrency(Math.max(0, loanAmount - row.cumulativeLoanPayment))} <span className="text-xs text-slate-400">(A)</span>
                          </div>
                          <div className="text-slate-600">
                            {formatCurrency(Math.max(0, calculations.serviceFee - row.cumulativeServiceFeePayment))} <span className="text-xs text-slate-400">(H)</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 bg-slate-100 rounded-full h-2.5 w-24">
                              <div
                                className={cn("h-2.5 rounded-full transition-all duration-500",
                                  row.percentageOfLoan >= 40 ? "bg-emerald-500" : "bg-indigo-500"
                                )}
                                style={{ width: `${Math.min(row.percentageOfLoan, 100)}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold w-8 text-right text-slate-500">{row.percentageOfLoan.toFixed(0)}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {row.percentageOfLoan >= 40 && row.month >= 5 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 gap-1">
                              <CheckCircle2 size={12} />
                              Teslim
                            </span>
                          ) : row.percentageOfLoan >= 40 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                              Beklemede
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">Birikiyor</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>

          </motion.div>
        </div>
      </main>
    </div>
  );
}

export default App;
