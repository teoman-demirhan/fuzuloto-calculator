import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { BadgeDollarSign } from "lucide-react"

interface PaymentChartProps {
    data: any[]
    threshold: number
    totalToPay: number
}

export function PaymentChart({ data, threshold, totalToPay }: PaymentChartProps) {
    const formatCurrency = (value: number) =>
        new Intl.NumberFormat('tr-TR', {
            style: 'currency',
            currency: 'TRY',
            maximumFractionDigits: 0,
            notation: "compact"
        }).format(value)

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <BadgeDollarSign className="text-blue-600" />
                    Birikim Grafiği
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorLoan" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#94a3b8" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                            <XAxis
                                dataKey="month"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 12, fill: '#64748b' }}
                                tickFormatter={(value) => `${value}.Ay`}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 12, fill: '#64748b' }}
                                tickFormatter={formatCurrency}
                            />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                formatter={(value: number) => formatCurrency(value)}
                            />
                            <ReferenceLine y={threshold} stroke="#10B981" strokeDasharray="3 3">
                                <text x="10" y={threshold - 10} fill="#10B981" fontSize={12} fontWeight="bold">%40 Eşik</text>
                            </ReferenceLine>
                            <Area
                                type="monotone"
                                dataKey="cumulativeTotalPayment"
                                stroke="#94a3b8"
                                fillOpacity={1}
                                fill="url(#colorTotal)"
                                name="Toplam Ödenen"
                            />
                            <Area
                                type="monotone"
                                dataKey="cumulativeLoanPayment"
                                stroke="#4F46E5"
                                fillOpacity={1}
                                fill="url(#colorLoan)"
                                name="Kredi Birikimi"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}
