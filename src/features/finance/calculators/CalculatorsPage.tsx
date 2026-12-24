import {
  Calculator,
  Copy,
  CreditCard,
  Plus,
  ShieldCheck,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CurrencyInput } from '@/components/shared/CurrencyInput'
import {
  DEFAULT_LARGE_PRESETS,
  DEFAULT_TX_PRESETS,
} from '@/components/shared/currency-presets'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useMoneyFormat } from '@/hooks/useMoneyFormat'
import { formatIDR } from '@/lib/formatters'
import { actionPopup } from '@/store/action-popup.store'
import { useFinanceStore } from '@/store/finance.store'
import { toast } from '@/store/toast.store'

export function CalculatorsPage() {
  const createGoal = useFinanceStore((s) => s.createGoal)
  const { formatMoney, formatCompactMoney } = useMoneyFormat()

  // 1. Emergency Fund Calculator state (starts empty — zero dummy values)
  const [monthlyExpense, setMonthlyExpense] = useState<number>(Number.NaN)
  const [multiplierMonths, setMultiplierMonths] = useState<number>(6)
  const [currentEmergency, setCurrentEmergency] = useState<number>(Number.NaN)
  const [monthlySaving, setMonthlySaving] = useState<number>(Number.NaN)
  const [isSavingGoal, setIsSavingGoal] = useState(false)

  const emergencyResult = useMemo(() => {
    const exp = Number.isFinite(monthlyExpense) && monthlyExpense > 0 ? monthlyExpense : 0
    const cur = Number.isFinite(currentEmergency) && currentEmergency > 0 ? currentEmergency : 0
    const sav = Number.isFinite(monthlySaving) && monthlySaving > 0 ? monthlySaving : 0
    const target = exp * multiplierMonths
    const shortage = Math.max(0, target - cur)
    const pct = target > 0 ? Math.min(100, Math.round((cur / target) * 100)) : 0
    const monthsNeeded = sav > 0 && shortage > 0 ? Math.ceil(shortage / sav) : 0
    return { target, shortage, pct, monthsNeeded }
  }, [monthlyExpense, multiplierMonths, currentEmergency, monthlySaving])

  const handleSaveEmergencyAsGoal = async () => {
    if (emergencyResult.target <= 0) return
    setIsSavingGoal(true)
    try {
      const deadlineDate = new Date()
      deadlineDate.setMonth(
        deadlineDate.getMonth() + Math.max(6, emergencyResult.monthsNeeded || 12),
      )
      const y = deadlineDate.getFullYear()
      const m = String(deadlineDate.getMonth() + 1).padStart(2, '0')
      const d = String(deadlineDate.getDate()).padStart(2, '0')
      await createGoal({
        title: `Dana Darurat ${multiplierMonths} Bulan`,
        targetAmount: emergencyResult.target,
        currentAmount: Math.max(0, currentEmergency || 0),
        deadline: `${y}-${m}-${d}`,
        status: 'active',
      })
      actionPopup.added(
        'Target Dana Darurat Ditambahkan',
        formatIDR(emergencyResult.target),
      )
    } finally {
      setIsSavingGoal(false)
    }
  }

  // 2. Loan / Installment Calculator state (starts empty)
  const [assetPrice, setAssetPrice] = useState<number>(Number.NaN)
  const [downPayment, setDownPayment] = useState<number>(Number.NaN)
  const [tenorMonths, setTenorMonths] = useState<string>('')
  const [annualRatePct, setAnnualRatePct] = useState<string>('')

  const loanResult = useMemo(() => {
    const price = Number.isFinite(assetPrice) && assetPrice > 0 ? assetPrice : 0
    const dp = Number.isFinite(downPayment) && downPayment > 0 ? Math.min(downPayment, price) : 0
    const principal = Math.max(0, price - dp)
    const parsedTenor = Number(tenorMonths)
    const n = Number.isFinite(parsedTenor) && parsedTenor > 0 ? Math.round(parsedTenor) : 0
    const parsedRate = Number(annualRatePct)
    const r = Number.isFinite(parsedRate) && parsedRate > 0 ? parsedRate / 100 / 12 : 0

    if (principal === 0 || n === 0) {
      return {
        principal,
        monthlyPayment: 0,
        totalPayment: 0,
        totalInterest: 0,
      }
    }

    const monthlyPayment =
      r === 0
        ? principal / n
        : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1)
    const totalPayment = monthlyPayment * n
    const totalInterest = Math.max(0, totalPayment - principal)

    return {
      principal,
      monthlyPayment: Math.round(monthlyPayment),
      totalPayment: Math.round(totalPayment),
      totalInterest: Math.round(totalInterest),
    }
  }, [assetPrice, downPayment, tenorMonths, annualRatePct])

  // 3. Split Bill Calculator state (starts empty)
  const [billSubtotal, setBillSubtotal] = useState<number>(Number.NaN)
  const [peopleCount, setPeopleCount] = useState<string>('')
  const [taxPct, setTaxPct] = useState<string>('')
  const [serviceFee, setServiceFee] = useState<number>(Number.NaN)
  const [discount, setDiscount] = useState<number>(Number.NaN)

  const splitResult = useMemo(() => {
    const sub = Number.isFinite(billSubtotal) && billSubtotal > 0 ? billSubtotal : 0
    const parsedPeople = Number(peopleCount)
    const ppl = Number.isFinite(parsedPeople) && parsedPeople > 0 ? Math.round(parsedPeople) : 0
    const parsedTax = Number(taxPct)
    const safeTax = Number.isFinite(parsedTax) && parsedTax > 0 ? parsedTax : 0
    const taxAmount = Math.round((sub * safeTax) / 100)
    const fee = Number.isFinite(serviceFee) && serviceFee > 0 ? serviceFee : 0
    const disc = Number.isFinite(discount) && discount > 0 ? discount : 0
    const grandTotal = Math.max(0, sub + taxAmount + fee - disc)
    const perPerson = ppl > 0 ? Math.ceil(grandTotal / ppl) : 0
    return { taxAmount, grandTotal, perPerson, ppl, safeTax }
  }, [billSubtotal, peopleCount, taxPct, serviceFee, discount])

  const handleCopySplitSummary = async () => {
    const text = [
      '🧾 Ringkasan Split Bill (Karsa)',
      `Subtotal: ${formatIDR(Number.isFinite(billSubtotal) ? billSubtotal : 0)}`,
      splitResult.safeTax > 0
        ? `Pajak (${splitResult.safeTax}%): ${formatIDR(splitResult.taxAmount)}`
        : null,
      Number.isFinite(serviceFee) && serviceFee > 0
        ? `Biaya Layanan/Ongkir: ${formatIDR(serviceFee)}`
        : null,
      Number.isFinite(discount) && discount > 0
        ? `Diskon: -${formatIDR(discount)}`
        : null,
      `Total Akhir: ${formatIDR(splitResult.grandTotal)}`,
      splitResult.ppl > 0
        ? `Dibagi ${splitResult.ppl} orang → ${formatIDR(splitResult.perPerson)} / orang`
        : null,
    ]
      .filter(Boolean)
      .join('\n')

    try {
      await navigator.clipboard.writeText(text)
      toast.success('Ringkasan Split Bill disalin', {
        description: 'Siap ditempel ke WhatsApp atau grup chat.',
      })
    } catch {
      toast.error('Gagal menyalin ke clipboard')
    }
  }

  // 4. Compound Savings / Investment Simulator state (starts empty)
  const [initialCapital, setInitialCapital] = useState<number>(Number.NaN)
  const [monthlyContribution, setMonthlyContribution] = useState<number>(Number.NaN)
  const [returnRatePct, setReturnRatePct] = useState<string>('')
  const [investYears, setInvestYears] = useState<string>('')

  const compoundResult = useMemo(() => {
    const init = Number.isFinite(initialCapital) && initialCapital > 0 ? initialCapital : 0
    const monthly =
      Number.isFinite(monthlyContribution) && monthlyContribution > 0
        ? monthlyContribution
        : 0
    const parsedYears = Number(investYears)
    const years =
      Number.isFinite(parsedYears) && parsedYears > 0
        ? Math.min(40, Math.round(parsedYears))
        : 0
    const parsedRate = Number(returnRatePct)
    const monthlyRate =
      Number.isFinite(parsedRate) && parsedRate > 0 ? parsedRate / 100 / 12 : 0

    const points: { yearLabel: string; principal: number; total: number }[] = [
      { yearLabel: 'Thn 0', principal: init, total: init },
    ]

    let balance = init
    let totalDeposited = init

    for (let y = 1; y <= years; y += 1) {
      for (let m = 0; m < 12; m += 1) {
        balance = balance * (1 + monthlyRate) + monthly
        totalDeposited += monthly
      }
      points.push({
        yearLabel: `Thn ${y}`,
        principal: Math.round(totalDeposited),
        total: Math.round(balance),
      })
    }

    const finalTotal = Math.round(balance)
    const totalPrincipal = Math.round(totalDeposited)
    const totalGain = Math.max(0, finalTotal - totalPrincipal)

    return { finalTotal, totalPrincipal, totalGain, points, years }
  }, [initialCapital, monthlyContribution, returnRatePct, investYears])

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
          Kalkulator Finansial
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
          Alat hitung cepat untuk dana darurat, simulasi cicilan, split bill patungan, dan pertumbuhan tabungan.
        </p>
      </div>

      <Tabs defaultValue="emergency" className="space-y-4">
        <TabsList className="flex flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="emergency" className="gap-1.5">
            <ShieldCheck className="size-3.5" />
            <span>Dana Darurat</span>
          </TabsTrigger>
          <TabsTrigger value="loan" className="gap-1.5">
            <CreditCard className="size-3.5" />
            <span>Simulasi Cicilan</span>
          </TabsTrigger>
          <TabsTrigger value="split" className="gap-1.5">
            <Users className="size-3.5" />
            <span>Split Bill</span>
          </TabsTrigger>
          <TabsTrigger value="compound" className="gap-1.5">
            <TrendingUp className="size-3.5" />
            <span>Simulasi Tabungan</span>
          </TabsTrigger>
        </TabsList>

        {/* 1. EMERGENCY FUND */}
        <TabsContent value="emergency">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Hitung Kebutuhan Dana Darurat</CardTitle>
                <CardDescription>
                  Ideal: 6× pengeluaran (lajang), 9× (menikah), atau 12× (berkeluarga dengan tanggungan)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Pengeluaran Wajib per Bulan</Label>
                  <CurrencyInput
                    value={monthlyExpense}
                    onChange={setMonthlyExpense}
                    placeholder="Masukkan pengeluaran bulanan"
                    presets={DEFAULT_LARGE_PRESETS}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Status &amp; Pengali Bulan</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { months: 6, label: 'Lajang (6×)' },
                      { months: 9, label: 'Menikah (9×)' },
                      { months: 12, label: 'Keluarga (12×)' },
                    ].map((opt) => (
                      <Button
                        key={opt.months}
                        type="button"
                        size="sm"
                        variant={multiplierMonths === opt.months ? 'default' : 'outline'}
                        onClick={() => setMultiplierMonths(opt.months)}
                        className="text-xs"
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Dana Darurat Saat Ini</Label>
                    <CurrencyInput
                      value={currentEmergency}
                      onChange={setCurrentEmergency}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Kemampuan Menabung / Bulan</Label>
                    <CurrencyInput
                      value={monthlySaving}
                      onChange={setMonthlySaving}
                      placeholder="0"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="flex flex-col justify-between lg:col-span-5">
              <CardHeader>
                <CardTitle>Hasil Perhitungan</CardTitle>
                <CardDescription>Estimasi target aman dana darurat Anda</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/[0.06] p-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    Target Dana Darurat ({multiplierMonths} Bulan)
                  </p>
                  <p className="mt-1 text-2xl font-bold text-foreground num-tabular">
                    {formatMoney(emergencyResult.target)}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Progres Saat Ini</span>
                    <span className="font-semibold text-foreground num-tabular">
                      {emergencyResult.pct}%
                    </span>
                  </div>
                  <Progress value={emergencyResult.pct} indicatorClassName="bg-emerald-500" />
                </div>

                <div className="space-y-2 rounded-xl border border-border bg-muted/25 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Kekurangan Dana</span>
                    <span className="font-semibold text-foreground num-tabular">
                      {formatMoney(emergencyResult.shortage)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Estimasi Tercapai</span>
                    <Badge variant="secondary" className="num-tabular">
                      {emergencyResult.shortage === 0
                        ? 'Sudah Tercapai!'
                        : emergencyResult.monthsNeeded > 0
                          ? `± ${emergencyResult.monthsNeeded} bulan`
                          : 'Isi tabungan/bulan'}
                    </Badge>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  disabled={isSavingGoal || emergencyResult.target <= 0}
                  onClick={() => void handleSaveEmergencyAsGoal()}
                  className="w-full"
                >
                  <Target className="size-3.5" />
                  <span>
                    {isSavingGoal ? 'Menyimpan...' : 'Simpan sebagai Target Keuangan'}
                  </span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 2. LOAN / INSTALLMENT */}
        <TabsContent value="loan">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Simulasi Cicilan / KPR</CardTitle>
                <CardDescription>
                  Hitung estimasi cicilan anuitas bulanan serta total bunga selama tenor
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Harga Barang / Properti</Label>
                  <CurrencyInput
                    value={assetPrice}
                    onChange={setAssetPrice}
                    placeholder="Masukkan harga"
                    presets={DEFAULT_LARGE_PRESETS}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Uang Muka (DP)</Label>
                  <CurrencyInput
                    value={downPayment}
                    onChange={setDownPayment}
                    placeholder="0"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="loan-tenor">Tenor (Bulan)</Label>
                    <Input
                      id="loan-tenor"
                      type="number"
                      min={1}
                      max={360}
                      placeholder="Contoh: 12"
                      value={tenorMonths}
                      onChange={(e) => setTenorMonths(e.target.value)}
                      className="num-tabular"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="loan-rate">Bunga Efektif (% / Tahun)</Label>
                    <Input
                      id="loan-rate"
                      type="number"
                      min={0}
                      max={60}
                      step={0.1}
                      placeholder="Contoh: 8"
                      value={annualRatePct}
                      onChange={(e) => setAnnualRatePct(e.target.value)}
                      className="num-tabular"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Estimasi Angsuran</CardTitle>
                <CardDescription>Rincian cicilan per bulan &amp; total biaya</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.06] p-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    Cicilan per Bulan ({Number(tenorMonths) > 0 ? `${tenorMonths}×` : '—'})
                  </p>
                  <p className="mt-1 text-2xl font-bold text-foreground num-tabular">
                    {formatMoney(loanResult.monthlyPayment)}
                  </p>
                </div>

                <div className="space-y-2.5 rounded-xl border border-border bg-muted/25 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Pokok Pinjaman</span>
                    <span className="font-semibold text-foreground num-tabular">
                      {formatMoney(loanResult.principal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total Bunga</span>
                    <span className="font-semibold text-negative num-tabular">
                      {formatMoney(loanResult.totalInterest)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-2">
                    <span className="font-medium text-foreground">Total Dibayarkan</span>
                    <span className="font-bold text-foreground num-tabular">
                      {formatMoney(loanResult.totalPayment)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 3. SPLIT BILL */}
        <TabsContent value="split">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Split Bill Patungan</CardTitle>
                <CardDescription>
                  Bagi tagihan makan bersama secara adil lengkap dengan pajak, ongkir, dan diskon
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Subtotal Tagihan</Label>
                  <CurrencyInput
                    value={billSubtotal}
                    onChange={setBillSubtotal}
                    placeholder="Masukkan subtotal"
                    presets={DEFAULT_TX_PRESETS}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="split-people">Jumlah Orang</Label>
                    <Input
                      id="split-people"
                      type="number"
                      min={1}
                      max={100}
                      placeholder="Contoh: 2"
                      value={peopleCount}
                      onChange={(e) => setPeopleCount(e.target.value)}
                      className="num-tabular"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="split-tax">Pajak / PB1 (%)</Label>
                    <Input
                      id="split-tax"
                      type="number"
                      min={0}
                      max={50}
                      placeholder="0"
                      value={taxPct}
                      onChange={(e) => setTaxPct(e.target.value)}
                      className="num-tabular"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Biaya Layanan / Ongkir</Label>
                    <CurrencyInput
                      value={serviceFee}
                      onChange={setServiceFee}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Diskon / Voucher</Label>
                    <CurrencyInput
                      value={discount}
                      onChange={setDiscount}
                      placeholder="0"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="flex flex-col justify-between lg:col-span-5">
              <CardHeader>
                <CardTitle>Tagihan per Orang</CardTitle>
                <CardDescription>Siap dibagikan ke teman patungan</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    Masing-masing Bayar ({splitResult.ppl} orang)
                  </p>
                  <p className="mt-1 text-2xl font-bold text-positive num-tabular">
                    {formatMoney(splitResult.perPerson)}
                  </p>
                </div>

                <div className="space-y-2 rounded-xl border border-border bg-muted/25 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      Pajak ({splitResult.safeTax}%)
                    </span>
                    <span className="font-medium num-tabular">
                      {formatMoney(splitResult.taxAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total Akhir</span>
                    <span className="font-bold text-foreground num-tabular">
                      {formatMoney(splitResult.grandTotal)}
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  disabled={splitResult.grandTotal <= 0}
                  onClick={() => void handleCopySplitSummary()}
                  className="w-full"
                >
                  <Copy className="size-3.5" />
                  <span>Salin Ringkasan untuk Chat</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 4. COMPOUND SAVINGS / INVESTMENT */}
        <TabsContent value="compound">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Simulasi Tabungan &amp; Investasi</CardTitle>
                <CardDescription>
                  Lihat efek bunga majemuk (compound interest) dari setoran rutin Anda
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Modal Awal</Label>
                  <CurrencyInput
                    value={initialCapital}
                    onChange={setInitialCapital}
                    placeholder="0"
                    presets={DEFAULT_LARGE_PRESETS}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Setoran Rutin / Bulan</Label>
                  <CurrencyInput
                    value={monthlyContribution}
                    onChange={setMonthlyContribution}
                    placeholder="0"
                    presets={DEFAULT_TX_PRESETS}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="comp-rate">Return (% / Tahun)</Label>
                    <Input
                      id="comp-rate"
                      type="number"
                      min={0}
                      max={40}
                      step={0.5}
                      placeholder="Contoh: 6"
                      value={returnRatePct}
                      onChange={(e) => setReturnRatePct(e.target.value)}
                      className="num-tabular"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="comp-years">Durasi (Tahun)</Label>
                    <Input
                      id="comp-years"
                      type="number"
                      min={1}
                      max={40}
                      placeholder="Contoh: 5"
                      value={investYears}
                      onChange={(e) => setInvestYears(e.target.value)}
                      className="num-tabular"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="size-4 text-primary" />
                  Proyeksi Nilai Akhir ({compoundResult.years > 0 ? `${compoundResult.years} Tahun` : '—'})
                </CardTitle>
                <CardDescription>
                  Perbandingan total modal yang disetor vs nilai aset setelah imbal hasil
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="rounded-xl border border-border bg-muted/25 p-3">
                    <p className="text-[11px] text-muted-foreground">Total Modal</p>
                    <p className="mt-1 text-sm font-bold text-foreground num-tabular">
                      {formatMoney(compoundResult.totalPrincipal)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
                    <p className="text-[11px] text-muted-foreground">Imbal Hasil</p>
                    <p className="mt-1 text-sm font-bold text-positive num-tabular">
                      +{formatMoney(compoundResult.totalGain)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/[0.06] p-3">
                    <p className="text-[11px] text-muted-foreground">Nilai Akhir</p>
                    <p className="mt-1 text-sm font-bold text-primary num-tabular">
                      {formatMoney(compoundResult.finalTotal)}
                    </p>
                  </div>
                </div>

                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={compoundResult.points}
                      margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="compTotalFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity={0.28} />
                          <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="var(--border)"
                      />
                      <XAxis
                        dataKey="yearLabel"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) => formatCompactMoney(v)}
                        tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                        width={66}
                      />
                      <Tooltip
                        formatter={(value) => formatMoney(Number(value ?? 0))}
                      />
                      <Area
                        type="monotone"
                        dataKey="total"
                        name="Nilai Akhir"
                        stroke="#6366f1"
                        strokeWidth={2.2}
                        fill="url(#compTotalFill)"
                      />
                      <Area
                        type="monotone"
                        dataKey="principal"
                        name="Modal Disetor"
                        stroke="#10b981"
                        strokeWidth={1.8}
                        fillOpacity={0}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-end gap-4 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Plus className="size-3 text-indigo-500" />
                    Nilai Akhir
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-emerald-500" />
                    Modal Disetor
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
