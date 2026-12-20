# Site COAP Infotech – como colocar no ar

Este pacote é o site novo completo (visual, catálogo, detalhes, painel administrativo, links dos marketplaces e avaliações do Google). Funciona em duas partes:

- **Site** (esta pasta): hospedado de graça no GitHub Pages, no endereço www.coapinfotech.com.br.
- **Banco de dados, fotos e login do painel**: Supabase (plano gratuito).

Sem configurar o Supabase, o site já abre e mostra os 3 notebooks de exemplo, mas o painel não funciona.

---

## Parte 1 – Supabase (banco de dados e login)

1. Entre em **supabase.com**, crie uma conta e clique em **New project**. Dê o nome `coap`, crie uma senha do banco (guarde-a) e escolha a região **South America (São Paulo)**.
2. Quando o projeto terminar de criar, abra **SQL Editor > New query**.
3. Abra o arquivo `supabase/schema.sql` desta pasta, troque `coapinfotech@gmail.com` pelo e-mail que você vai usar no painel (se for o mesmo, não precisa mudar), copie **tudo**, cole no editor e clique em **Run**. Deve aparecer "Success".
4. Vá em **Authentication > Users > Add user > Create new user**. Digite o seu e-mail (o mesmo do passo 3) e uma senha, e marque **Auto Confirm User**. Essa é a senha do painel.
5. (Recomendado) Em **Authentication > Sign In / Providers**, desligue **Allow new users to sign up**. Assim ninguém mais cria conta.
6. Vá em **Project Settings > API** e copie:
   - **Project URL** (algo como `https://abcdxyz.supabase.co`)
   - **anon public key** (um texto longo). Esta chave é pública e pode ficar no site.
   - **Nunca use a chave `service_role`** e não a envie a ninguém.
7. Abra o arquivo `js/config.js` e cole os dois valores entre as aspas em `SUPABASE_URL` e `SUPABASE_ANON_KEY`. Salve.

## Parte 2 – GitHub Pages (colocar no seu domínio)

O domínio hoje está ligado ao repositório antigo `COAP`. Um domínio só pode apontar para um repositório por vez, por isso vamos criar um novo e manter o antigo como backup.

1. No GitHub, clique em **New repository**, nome `site-coap`, **Public**, e crie.
2. Clique em **uploading an existing file** e arraste **o conteúdo** desta pasta (index.html, admin.html, as pastas css, js, img e supabase, e os arquivos CNAME e .nojekyll). Clique em **Commit changes**.
3. No repositório **antigo** (`COAP`): **Settings > Pages > Custom domain**, apague o domínio e salve.
4. No repositório **novo** (`site-coap`): **Settings > Pages**. Em *Source* escolha **Deploy from a branch**, branch **main**, pasta **/ (root)** e salve. Em *Custom domain* digite `www.coapinfotech.com.br`, salve e, quando aparecer, marque **Enforce HTTPS**.
5. Aguarde de 2 a 15 minutos e abra www.coapinfotech.com.br. Não precisa mexer no DNS (o Registro.br ou onde o domínio está registrado), pois ele já aponta para o GitHub.

### Importar os 27 notebooks do site antigo

O `schema.sql` já cria os 27 notebooks (com fotos e descrições). Se você **já rodou** uma versão anterior do `schema.sql` (com só 3 notebooks), rode agora o arquivo `supabase/importar-notebooks.sql` no **SQL Editor**: ele troca os 3 de exemplo pelos 27 e não apaga os que você cadastrar pelo painel. As fotos ficam na pasta `img/` do site.

## Parte 3 – Usar o painel

- Acesse **www.coapinfotech.com.br/admin.html** (há também o link "Área administrativa" no rodapé do site).
- Entre com o e-mail e a senha do passo 4.
- Cadastre notebooks (com até 6 fotos), edite, marque como vendido, exclua e cole os links da Shopee, KaBuM!, Facebook Marketplace, etc. Tudo aparece no site na hora.
- Descrição: escreva **uma característica por linha**. Cada linha aparece com ✓ na janela de detalhes.

## Mudanças simples sem o painel

- **WhatsApp, links padrão:** `js/config.js`.
- **Avaliações do Google mostradas no site:** lista `REVS` em `js/app.js`.
- **Textos, cores e layout:** `index.html` e `css/style.css`.

Depois de alterar um arquivo no GitHub (ícone do lápis), clique em Commit e aguarde 1 a 2 minutos.

## Segurança

- Só os e-mails da tabela `admins` conseguem cadastrar, alterar ou apagar. Qualquer visitante só consegue ler o catálogo.
- Não compartilhe a senha do painel. Para dar acesso a outra pessoa: crie o usuário em Authentication e adicione o e-mail em `admins` (SQL Editor: `insert into public.admins (email) values ('email@exemplo.com');`).

## Próxima etapa (opcional): avaliações do Google em tempo real

Hoje o site mostra 10 avaliações fixas. Para trazer as novas automaticamente é preciso uma chave da Google Places API, guardada no servidor (Supabase Edge Function). Isso pode ser feito depois, sem mudar o resto.
