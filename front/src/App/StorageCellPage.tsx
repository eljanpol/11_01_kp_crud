import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function StorageCellPage() {
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSuccess("")

    const cellName = name.trim()
    if (!cellName) {
      setError("Введите номер ячейки")
      return
    }

    setError("")
    setLoading(true)

    try {
      const response = await fetch("http://localhost:8000/storageCell/", {
        credentials: "include",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: cellName }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(
          typeof data?.detail === "string"
            ? data.detail
            : "Ошибка сервера: " + response.status
        )
      }

      setSuccess(`Ячейка ${cellName} добавлена`)
      setName("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось добавить ячейку")
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto max-w-2xl px-4 py-8">
        <Button variant="ghost" size="sm" className="mb-6 gap-2" asChild>
          <Link to="/home">
            <ArrowLeft className="size-4" />
            На главную
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Добавить ячейку</CardTitle>
            <CardDescription>
              Введите номер новой ячейки, после этого в ней можно хранить товары.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="cell">Номер ячейки</Label>
                <Input
                  id="cell"
                  placeholder="Например, A-12"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setError("")
                    setSuccess("")
                  }}
                  aria-invalid={!!error}
                />
                {error && <p className="text-sm text-destructive">{error}</p>}
                {success && (
                  <p className="text-sm text-muted-foreground">{success}</p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Подождите…" : "Добавить ячейку"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}