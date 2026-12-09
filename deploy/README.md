# Deploy no VPS

Todo `git push` na `main` publica sozinho: o GitHub Actions entra no VPS, faz `git pull` e
`docker compose up -d --build`. O mesmo esquema do sn-auth.

```
navegador → https://rendinha.felipeiwamoto.com → caddy (80/443) → fi-rendinha-web (nginx)
                                                    │                 └─ /auth/store, /auth/customer → SN Auth (com a chave)
                                                    └─ /api/* → fi-rendinha-api → fi-rendinha-mysql
```

```
/home/ubuntu/projects/
├── infra/                  Caddy compartilhado (já existe)
├── sn-auth/                já no ar
└── fi-rendinha/
    ├── fi-rendinha-api/    docker-compose.yml do projeto + .env de produção
    └── fi-rendinha-web/
```

**Onde rodar cada comando:** **[VPS]** no terminal do VPS (`ssh -i ~/.ssh/vps ubuntu@217.15.170.213`) ·
**[PC]** no PowerShell do Windows · **[GitHub]** / **[Hostinger]** no navegador.

**Pré-requisito:** a "1. Configuração única" do guia do sn-auth (`sn-auth-api/deploy/README.md`) já feita:
Docker, usuário `ubuntu`, rede `proxy`, Caddy em `~/projects/infra`, chave `github-actions-vps` e pasta
`~/backups`. Ela vale para todos os projetos: aqui é só a parte "Cada projeto".

**Domínio:** `rendinha.felipeiwamoto.com`. Para trocar, mude o DNS (2.1) e o Caddyfile (2.2); nada no
código depende dele.

**Antes de começar**, a `main` dos dois repositórios no GitHub precisa ter os arquivos de deploy:

- fi-rendinha-api: `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `deploy/` e
  `.github/workflows/deploy.yml`;
- fi-rendinha-web: `Dockerfile`, `.dockerignore`, `deploy/` e `.github/workflows/deploy.yml`.

**Porta do MySQL para o HeidiSQL:** `3307` (a `3306` do VPS é do sn-auth). Dentro do Docker a API conecta
em `mysql:3306` como sempre.

| Projeto     | Porta (só `127.0.0.1`) |
| ----------- | ---------------------- |
| sn-auth     | 3306                   |
| fi-rendinha | 3307                   |

---

## 2.1 DNS [Hostinger]

Na zona DNS de `felipeiwamoto.com`, um registro **A** só: o front e a API ficam no mesmo domínio (`/api`),
sem CORS.

| Nome       | Tipo | Valor            |
| ---------- | ---- | ---------------- |
| `rendinha` | A    | `217.15.170.213` |

Confira **[PC]**: `nslookup rendinha.felipeiwamoto.com` responde o IP do VPS.

## 2.2 Domínio no Caddy [VPS]

```bash
cd ~/projects/infra
nano Caddyfile
```

Acrescente o bloco (depois de `reverse_proxy` vai o `container_name` + a porta de **dentro** do container):

```
# fi-rendinha: vitrine, painel e área do cliente. /api vai para a API no mesmo domínio (sem CORS).
# O /auth fica com o nginx do front, que põe a chave da SN Auth.
rendinha.felipeiwamoto.com {
	encode zstd gzip
	handle_path /api/* {
		reverse_proxy fi-rendinha-api:3334
	}
	handle {
		reverse_proxy fi-rendinha-web:80
	}
}
```

`nano`: Ctrl+O, Enter salva; Ctrl+X sai.

```bash
docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
```

## 2.3 Acesso do VPS ao GitHub [VPS]

Uma deploy key **por repositório** (o GitHub não aceita a mesma chave em dois):

```bash
ssh-keygen -t ed25519 -N "" -f ~/.ssh/gh-fi-rendinha-api -C "vps fi-rendinha-api"
ssh-keygen -t ed25519 -N "" -f ~/.ssh/gh-fi-rendinha-web -C "vps fi-rendinha-web"

cat >> ~/.ssh/config <<'EOF'
Host gh-fi-rendinha-api
  HostName github.com
  User git
  IdentityFile ~/.ssh/gh-fi-rendinha-api
Host gh-fi-rendinha-web
  HostName github.com
  User git
  IdentityFile ~/.ssh/gh-fi-rendinha-web
EOF

cat ~/.ssh/gh-fi-rendinha-api.pub
cat ~/.ssh/gh-fi-rendinha-web.pub
```

**[GitHub]** Cada chave pública no repositório dela: **Settings → Deploy keys → Add deploy key** (sem
marcar "Allow write access").

## 2.4 Clonar [VPS]

```bash
mkdir -p ~/projects/fi-rendinha && cd ~/projects/fi-rendinha
git clone gh-fi-rendinha-api:felipetiwamoto/fi-rendinha-api.git
git clone gh-fi-rendinha-web:felipetiwamoto/fi-rendinha-web.git
```

## 2.5 `.env` de produção [VPS]

```bash
cd ~/projects/fi-rendinha/fi-rendinha-api
cp deploy/.env.production.example .env
for i in 1 2; do openssl rand -hex 32; done   # 2 valores: DB_PASSWORD, DB_ROOT_PASSWORD
nano .env                                     # cole as senhas e as chaves da SN Auth
```

- `DB_NAME` e `DB_USER`: já vêm como `fi_rendinha`. `DB_USER` **não** pode ser `root`.
- Senhas: só letras e números, sem aspas. O `openssl rand -hex 32` já gera assim.
- Chaves da SN Auth: as mesmas do `.env` de desenvolvimento (`SN_AUTH_API_KEY`, ou as duas separadas). A
  API e o nginx do front leem daqui.
- `SN_AUTH_URL`: o endereço público (`https://sn-auth-api.systemnear.com`) funciona sempre. Como a SN Auth
  roda no mesmo VPS e na mesma rede `proxy`, `http://sn-auth-api:3333` também serve e não sai do servidor.
- **Preencha tudo antes do primeiro `up`**: o MySQL só lê `DB_*` na primeira vez que cria o banco.

## 2.6 Subir [VPS]

```bash
cd ~/projects/fi-rendinha/fi-rendinha-api
docker compose up -d --build        # a primeira vez demora alguns minutos
docker compose ps                   # mysql e api "healthy", web "running"
docker compose logs -f api          # espere "Server listening"; Ctrl+C sai
```

Teste no navegador:

- `https://rendinha.felipeiwamoto.com/api/health` → `{"status":"ok"}`
- `https://rendinha.felipeiwamoto.com` → landing
- `https://rendinha.felipeiwamoto.com/painel/entrar` → entrar com uma conta de loja (testa o `/auth`)

## 2.7 Secrets do GitHub Actions [PC + GitHub]

Copie a chave privada do passo 1.6 do sn-auth **[PC]**:

```powershell
Get-Content "$HOME\.ssh\github-actions-vps" -Raw | Set-Clipboard
```

**[GitHub]** Em **cada** repositório (fi-rendinha-api e fi-rendinha-web): **Settings → Secrets and
variables → Actions → New repository secret**. Três secrets **separados**, nomes exatos, valores puros:

| Name          | Secret                                                                    |
| ------------- | ------------------------------------------------------------------------- |
| `VPS_HOST`    | `217.15.170.213`                                                          |
| `VPS_USER`    | `ubuntu`                                                                  |
| `VPS_SSH_KEY` | Ctrl+V da chave copiada (começa em `-----BEGIN OPENSSH PRIVATE KEY-----`) |

Teste: **Actions → Deploy → Run workflow** → termina com ✅. Daqui em diante, todo push na `main` publica
sozinho: na API sobe tudo de novo (com as migrations); no front, só o container `web`.

## 2.8 Backup e HeidiSQL [VPS + PC]

```bash
crontab -e
```

Acrescente a linha do projeto (às 3h15, guardando 14 dias):

```
15 3 * * * cd /home/ubuntu/projects/fi-rendinha/fi-rendinha-api && docker compose exec -T mysql sh -c 'mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" --single-transaction "$MYSQL_DATABASE"' | gzip > /home/ubuntu/backups/fi-rendinha-$(date +\%F).sql.gz && find /home/ubuntu/backups -name 'fi-rendinha-*.sql.gz' -mtime +14 -delete
```

Sessão do HeidiSQL: igual à do sn-auth, trocando a senha pela `DB_ROOT_PASSWORD` deste `.env` e a
**Porta** da aba Configurações por `3307`.

✅ **Projeto no ar.**

---

# Dia a dia [VPS]

```bash
cd ~/projects/fi-rendinha/fi-rendinha-api
docker compose ps                 # estado do projeto
docker compose logs -f api        # logs da API
docker compose logs -f web        # logs do nginx (inclui o /auth)
docker compose restart api        # reiniciar
docker compose up -d              # depois de mudar o .env
```

# Problemas comuns

Os do guia do sn-auth valem aqui também. Os próprios deste projeto:

**Login falha com 401/403 e a API está de pé**
O nginx do front não está mandando a chave certa: confira `SN_AUTH_*` no `.env` e rode
`docker compose up -d web` para o container ler de novo.

**Login falha com 502**
O nginx não alcançou a SN Auth: confira `SN_AUTH_URL` e `docker compose logs web`. Com
`http://sn-auth-api:3333`, o sn-auth precisa estar de pé (`docker ps`).

**`/api/...` devolve a página do front**
Falta o `handle_path /api/*` no Caddyfile, ou o Caddy não foi recarregado (2.2).

**Fonte, CEP ou mapa sem carregar em produção**
A CSP do front (`fi-rendinha-web/deploy/security-headers.conf`) só libera o Google Fonts, o ViaCEP e o
OpenStreetMap. Um serviço externo novo no front precisa entrar lá.
