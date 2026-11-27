import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft, ShieldCheck, ShieldOff, Users } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type User = {
  id: number
  name: string
  role_id: number
}

// Идентификаторы ролей совпадают с порядком их создания в back/database/models.py
const ROLES = [
  { id: 1, name: "Пользователь" },
  { id: 2, name: "Менеджер" },
  { id: 3, name: "Администратор" },
]

const USER_ROLE_ID = 1
const ADMIN_ROLE_ID = 3

const ALL = "all"

const getRoleName = (roleId: number) =>
  ROLES.find((role) => role.id === roleId)?.name ?? "Неизвестная роль"

export default function UsersPage() {
  const [users, setUsers] = useState<User[] | null>(null)
  const [currentUserId, setCurrentUserId] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [selectedRole, setRole] = useState<string>(ALL)
  const [pendingId, setPendingId] = useState<number | null>(null)

  const getErrorText = async (response: Response) => {
    const data = await response.json().catch(() => null)
    return typeof data?.detail === "string"
      ? data.detail
      : "Ошибка сервера: " + response.status
  }

  const loadUsers = async () => {
    try {
      const response = await fetch("http://localhost:8000/users", { credentials: "include" })
      if (!response.ok) {
        setError(await getErrorText(response))
        return null
      }
      const data: User[] = await response.json()
      setUsers(data)
      return data
    }
    catch {
      setError("Не удалось загрузить список пользователей")
      return null
    }
  }

  const loadCurrentUser = async () => {
    try {
      const response = await fetch("http://localhost:8000/users/me", { credentials: "include" })
      if (response.ok) {
        const data: User = await response.json()
        setCurrentUserId(data.id)
      }
    }
    catch {
      setCurrentUserId(null)
    }
  }

  useEffect(() => {
    loadUsers()
    loadCurrentUser()
  }, [])

  const changeRole = async (user: User, roleId: number) => {
    setPendingId(user.id)
    setError("")

    try {
      // Бэкенд ищет пользователя и роль по id, поэтому передаём их id строками
      const response = await fetch(`http://localhost:8000/users/${user.id}`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: String(user.id),
          role_name: String(roleId),
        }),
      })

      // Итог берём из списка на сервере, а не из ответа на запрос
      const freshUsers = await loadUsers()
      const updated = freshUsers?.find((item) => item.id === user.id)
      if (updated && updated.role_id !== roleId) {
        setError(await getErrorText(response))
      }
    }
    catch {
      setError("Не удалось изменить роль пользователя")
    }

    setPendingId(null)
  }

  if (!users && !error) return null

  const filtered =
    selectedRole === ALL
      ? (users ?? [])
      : (users ?? []).filter((user) => String(user.role_id) === selectedRole)

  const visibleUsers = [...filtered].sort((a, b) =>
    a.name.localeCompare(b.name, "ru")
  )

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Button variant="ghost" size="sm" className="mb-6 gap-2" asChild>
          <Link to="/home">
            <ArrowLeft className="size-4" />
            На главную
          </Link>
        </Button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Управление пользователями
            </h1>
            <p className="mt-2 text-muted-foreground">
              Найдено пользователей: {visibleUsers.length}
            </p>
          </div>

          <div className="space-y-2 sm:w-56">
            <Label htmlFor="role-filter">Роль</Label>
            <Select value={selectedRole} onValueChange={setRole}>
              <SelectTrigger id="role-filter" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Все роли</SelectItem>
                {ROLES.map((role) => (
                  <SelectItem key={role.id} value={String(role.id)}>
                    {role.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {error && <p className="mt-8 text-center text-destructive">{error}</p>}
        {users && visibleUsers.length === 0 ? (
          <div className="mt-12 flex flex-col items-center gap-3 text-center text-muted-foreground">
            <Users className="size-10" />
            <p>Пользователей с такой ролью пока нет.</p>
          </div>
        ) : (
          <ul className="mt-8 space-y-4">
            {visibleUsers.map((user) => {
              const isAdmin = user.role_id === ADMIN_ROLE_ID
              const isSelf = user.id === currentUserId

              return (
                <li key={user.id}>
                  <Card>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <CardTitle className="text-lg">{user.name}</CardTitle>
                        <Badge variant={isAdmin ? "default" : "secondary"}>
                          {getRoleName(user.role_id)}
                        </Badge>
                      </div>
                      <CardDescription>ID пользователя: {user.id}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        {isAdmin ? (
                          <ShieldCheck className="size-4" />
                        ) : (
                          <ShieldOff className="size-4" />
                        )}
                        {isAdmin ? "Есть права администратора" : "Нет прав администратора"}
                      </span>
                      {isSelf ? (
                        <span>Это ваш аккаунт</span>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={pendingId !== null || currentUserId === null}
                          onClick={() =>
                            changeRole(user, isAdmin ? USER_ROLE_ID : ADMIN_ROLE_ID)
                          }
                        >
                          {pendingId === user.id
                            ? "Подождите…"
                            : isAdmin
                              ? "Снять права администратора"
                              : "Назначить администратором"}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </li>
              )
            })}
          </ul>
        )}
      </main>
    </div>
  )
}
