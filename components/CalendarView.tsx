"use client"
import { useState, useMemo } from "react"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import type { LogEntry } from "../services/localStorageService"
import { isSameDay } from "../utils/dateUtils"

interface CalendarViewProps {
  selectedDate: Date
  onDateChange: (date: Date) => void
  loggedFoods: LogEntry[]
}

interface DailyStats {
  date: string
  day: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export function CalendarView({ selectedDate, onDateChange, loggedFoods }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const daysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const firstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const getDaysArray = () => {
    const days = []
    const totalDays = daysInMonth(currentMonth)
    const firstDay = firstDayOfMonth(currentMonth)

    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }

    for (let i = 1; i <= totalDays; i++) {
      days.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i))
    }

    return days
  }

  const hasLogs = (date: Date | null) => {
    if (!date) return false
    return loggedFoods.some((log) => isSameDay(new Date(log.timestamp), date))
  }

  const isToday = (date: Date | null) => {
    if (!date) return false
    return isSameDay(date, new Date())
  }

  const isSelected = (date: Date | null) => {
    if (!date) return false
    return isSameDay(date, selectedDate)
  }

  const days = getDaysArray()
  const monthName = currentMonth.toLocaleString("default", {
    month: "long",
    year: "numeric",
  })

  const weeklyData = useMemo(() => {
    const data: DailyStats[] = []
    const startOfWeek = new Date(selectedDate)
    startOfWeek.setDate(selectedDate.getDate() - selectedDate.getDay())

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek)
      date.setDate(startOfWeek.getDate() + i)

      const dayLogs = loggedFoods.filter((log) => isSameDay(new Date(log.timestamp), date))

      const stats = dayLogs.reduce(
        (acc, log) => ({
          calories: acc.calories + log.calories,
          protein: acc.protein + log.protein,
          carbs: acc.carbs + log.carbs,
          fat: acc.fat + log.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      )

      data.push({
        date: date.toLocaleDateString("default", { month: "short", day: "numeric" }),
        day: date.toLocaleDateString("default", { weekday: "short" }),
        ...stats,
      })
    }

    return data
  }, [selectedDate, loggedFoods])

  const weeklyStats = useMemo(() => {
    return {
      totalCalories: weeklyData.reduce((sum, day) => sum + day.calories, 0),
      avgCalories: Math.round(weeklyData.reduce((sum, day) => sum + day.calories, 0) / 7),
      daysLogged: weeklyData.filter((day) => day.calories > 0).length,
    }
  }, [weeklyData])

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
  }

  const goToToday = () => {
    setCurrentMonth(new Date())
    onDateChange(new Date())
  }

  return (
    <div className="w-full space-y-6">
      {/* Calendar Section */}
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">{monthName}</h2>
          <div className="flex gap-2">
            <button onClick={previousMonth} className="rounded-md p-2 hover:bg-accent" aria-label="Previous month">
              <span className="text-lg">←</span>
            </button>
            <button onClick={goToToday} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent">
              Today
            </button>
            <button onClick={nextMonth} className="rounded-md p-2 hover:bg-accent" aria-label="Next month">
              <span className="text-lg">→</span>
            </button>
          </div>
        </div>

        {/* Day headers */}
        <div className="mb-2 grid grid-cols-7 gap-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="text-center text-sm font-semibold text-muted-foreground">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-2">
          {days.map((date, index) => (
            <button
              key={index}
              onClick={() => date && onDateChange(date)}
              disabled={!date}
              className={`relative aspect-square rounded-md text-sm font-medium transition-colors ${
                !date
                  ? "cursor-default"
                  : isSelected(date)
                    ? "bg-primary text-primary-foreground"
                    : isToday(date)
                      ? "border-2 border-primary bg-accent"
                      : "hover:bg-accent"
              }`}
            >
              {date && date.getDate()}
              {hasLogs(date) && (
                <div className="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-green-500" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Overview */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Calories</p>
          <p className="text-2xl font-bold text-foreground">{weeklyStats.totalCalories}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Daily Average</p>
          <p className="text-2xl font-bold text-foreground">{weeklyStats.avgCalories}</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Days Logged</p>
          <p className="text-2xl font-bold text-foreground">{weeklyStats.daysLogged}/7</p>
        </div>
      </div>

      {/* Weekly Charts */}
      <div className="space-y-6">
        {/* Daily Calorie Chart */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h3 className="mb-4 text-lg font-semibold text-foreground">Daily Calorie Intake</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="day" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                }}
              />
              <Bar dataKey="calories" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Macro Distribution Chart */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h3 className="mb-4 text-lg font-semibold text-foreground">Macro Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="day" stroke="var(--color-muted-foreground)" />
              <YAxis stroke="var(--color-muted-foreground)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="protein" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="carbs" stroke="#10b981" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="fat" stroke="#f59e0b" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly Details Table */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h3 className="mb-4 text-lg font-semibold text-foreground">Weekly Details</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-2 text-left font-semibold text-foreground">Day</th>
                  <th className="px-4 py-2 text-right font-semibold text-foreground">Calories</th>
                  <th className="px-4 py-2 text-right font-semibold text-foreground">Protein</th>
                  <th className="px-4 py-2 text-right font-semibold text-foreground">Carbs</th>
                  <th className="px-4 py-2 text-right font-semibold text-foreground">Fat</th>
                </tr>
              </thead>
              <tbody>
                {weeklyData.map((day, index) => (
                  <tr key={index} className="border-b border-border hover:bg-accent">
                    <td className="px-4 py-2 text-foreground">
                      {day.day} {day.date}
                    </td>
                    <td className="px-4 py-2 text-right text-foreground">{day.calories}</td>
                    <td className="px-4 py-2 text-right text-blue-500">{day.protein}g</td>
                    <td className="px-4 py-2 text-right text-green-500">{day.carbs}g</td>
                    <td className="px-4 py-2 text-right text-amber-500">{day.fat}g</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
export default CalendarView