import { motion } from "framer-motion"
import { CheckCircle, Circle, ArrowRight } from "lucide-react"

interface TimelineProps {
    data: any[]
    reachedMonth: number | null
}

export function Timeline({ data, reachedMonth }: TimelineProps) {
    // Only show significant milestones
    const milestones = [1, 5, reachedMonth, 12, 24, 36]
        .filter((m): m is number => m !== null)
        .sort((a, b) => a - b)
        .filter((item, pos, ary) => !pos || item !== ary[pos - 1]) // unique

    return (
        <div className="relative py-4">
            {/* Horizontal Line */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2 rounded-full" />

            {/* Progress Line */}
            <motion.div
                className="absolute top-1/2 left-0 h-1 bg-blue-500 -translate-y-1/2 rounded-full origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: reachedMonth ? Math.min(reachedMonth / 36, 1) : 0 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
            />

            <div className="relative flex justify-between">
                {milestones.map((month) => {
                    const isReached = reachedMonth && month <= reachedMonth
                    const isTarget = month === reachedMonth

                    return (
                        <div key={month} className="flex flex-col items-center gap-2">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: month * 0.05 }}
                                className={`w-8 h-8 rounded-full border-4 flex items-center justify-center bg-white z-10 transition-colors duration-500
                  ${isTarget ? 'border-emerald-500 text-emerald-600 scale-125' :
                                        isReached ? 'border-blue-500 text-blue-600' : 'border-slate-200 text-slate-300'}
                `}
                            >
                                {isTarget ? <CheckCircle size={16} fill="currentColor" className="text-white" /> : <span className="text-xs font-bold">{month}</span>}
                            </motion.div>
                            <span className={`text-xs font-bold ${isTarget ? 'text-emerald-600' : 'text-slate-400'}`}>
                                {month}.Ay
                            </span>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
