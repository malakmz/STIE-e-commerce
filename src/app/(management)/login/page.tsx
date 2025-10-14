"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Eye, EyeOff, LockKeyhole, ShieldCheck, User2 } from "lucide-react";

export default function LoginPage() {
  // Brand (adjust if you want)
  const COMPANY_NAME = "Société Tunisienne d'Impression & d'Emballage";
  const LOGO_SRC = "/logo.svg"; // put your logo in /public/logo.svg (or change this path)

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    try {
      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Échec de la connexion", {
          description: "Nom d’utilisateur ou mot de passe invalide.",
        });
      } else {
        toast.success("Connexion réussie", {
          description: "Bienvenue sur le tableau de bord administrateur.",
        });
        router.push("/admin");
      }
    } catch {
      toast.error("Erreur", { description: "Une erreur inattendue s’est produite." });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-visible bg-gradient-to-br from-background via-background to-muted/40">
      {/* soft background accents */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute right-[-15%] top-[-10%] h-96 w-96 rounded-full bg-emerald-300/20 blur-3xl" />
        <div className="absolute left-[-15%] bottom-[-10%] h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      {/* centered panel */}
      <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md border-emerald-200/50 shadow-sm">
          {/* brand header */}
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white">
            <div className="flex items-center gap-3 px-6 py-4">
              {/* logo */}
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
                {/* use <img> to avoid Next/Image setup requirements */}
                <img
                  src={LOGO_SRC}
                  alt={COMPANY_NAME}
                  className="h-6 w-6"
                  onError={(e) => {
                    // fallback to shield icon if no logo yet
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
                {/* fallback icon (only visible if img hidden) */}
                <ShieldCheck className="h-5 w-5 hidden" aria-hidden />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm/5 opacity-90">{COMPANY_NAME}</p>
                <h1 className="text-base font-semibold">Espace Administrateur</h1>
              </div>
            </div>
          </div>

          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Connexion</CardTitle>
            <CardDescription>Identifiez-vous pour accéder au tableau de bord.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Username */}
              <div className="space-y-2">
                <Label htmlFor="username">Nom d’utilisateur</Label>
                <div className="relative">
                  <User2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700/70" />
                  <Input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-9 focus-visible:ring-emerald-600"
                    placeholder="admin"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700/70" />
                  <Input
                    id="password"
                    type={showPw ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 pr-10 focus-visible:ring-emerald-600"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPw ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    onClick={() => setShowPw((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-emerald-800/70 hover:bg-emerald-50"
                    tabIndex={-1}
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700"
                disabled={isLoading}
              >
                {isLoading ? "Connexion..." : "Se connecter"}
              </Button>

              {/* small footnote */}
              <p className="text-center text-xs text-muted-foreground">
                Accès réservé au personnel autorisé.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
