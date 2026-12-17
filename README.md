# Shape 15

App de treino (plano de 15 dias, mobilidade, biblioteca de exercícios com vídeos) servido pelo GitHub Pages.

O `index.html` publicado é só uma tela de login: o app inteiro está criptografado (AES-GCM, chave derivada de usuário + senha com PBKDF2). Sem as credenciais, o conteúdo não é legível, nem no repositório.

## Editar o app

```bash
SHAPE_USER=usuario SHAPE_PASS=senha node scripts/decrypt.mjs   # recupera src/index.html
# edite src/index.html (o plano fica no bloco PLAN, no topo do script)
SHAPE_USER=usuario SHAPE_PASS=senha node scripts/encrypt.mjs   # gera index.html criptografado
git add index.html && git commit -m "Atualiza plano" && git push
```

`src/` fica fora do git. Para trocar usuário ou senha, rode `decrypt` com os antigos e `encrypt` com os novos.
