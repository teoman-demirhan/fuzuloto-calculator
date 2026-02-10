import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";
import { Card, CardContent } from "./ui/card";

interface PaymentChartProps {
    data: any[]
    threshold: number
}

export function PaymentChart({ data, threshold }: PaymentChartProps) {
    const formatCurrency = (value: number) =>
        new Intl.NumberFormat('tr-TR', {
            style: 'currency',
            currency: 'TRY',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);

    return (
        <Card className="h-full border-0 shadow-none bg-transparent">
            <CardContent className="p-0">
                <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94A3B8', fontSize: 12 }}
                                tickFormatter={(val) => `${val / 1000}k`}
                            />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                formatter={(value: number | undefined) => [formatCurrency(value || 0), "Miktar"]}
                            />
                            <ReferenceLine y={threshold} stroke="#10B981" strokeDasharray="3 3">
                                <text x="10" y={threshold - 10} fill="#10B981" fontSize={12} fontWeight="bold">%40 Eşik</text>
                            </ReferenceLine>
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
    );
}
