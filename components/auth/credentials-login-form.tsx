"use client";

import { useState, useTransition } from "react";
import { KeyRound } from "lucide-react";
import { signIn } from "next-auth/react";

type CredentialsLoginFormProps = {
  callbackUrl?: string;
};

export function CredentialsLoginForm({ callbackUrl = "/admin/orders" }: CredentialsLoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);

        startTransition(async () => {
          const targetCallbackUrl = callbackUrl.startsWith("http")
            ? callbackUrl
            : `${window.location.origin}${callbackUrl.startsWith("/") ? callbackUrl : `/${callbackUrl}`}`;

          const result = await signIn("credentials", {
            username,
            password,
            callbackUrl: targetCallbackUrl,
            redirect: false,
          });

          if (!result?.ok) {
            setError("Ten dang nhap hoac mat khau khong dung.");
            return;
          }

          window.location.assign(result.url ?? targetCallbackUrl);
        });
      }}
    >
      <div>
        <label htmlFor="username" className="text-sm font-medium text-stone-700">
          Tên đăng nhập
        </label>
        <input
          id="username"
          className="input-field mt-2"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="Ví dụ: admin"
          autoComplete="username"
          required
        />
      </div>

      <div>
        <label htmlFor="password" className="text-sm font-medium text-stone-700">
          Mật khẩu
        </label>
        <input
          id="password"
          type="password"
          className="input-field mt-2"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Nhập mật khẩu"
          autoComplete="current-password"
          required
        />
      </div>

      {error ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p> : null}

      <button type="submit" className="button-secondary w-full" disabled={isPending}>
        <KeyRound className="mr-2 h-4 w-4" />
        {isPending ? "Đang đăng nhập..." : "Đăng nhập bằng tài khoản"}
      </button>
    </form>
  );
}
