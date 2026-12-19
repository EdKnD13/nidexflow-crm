# NidexFlow CRM

Site estático (HTML, CSS e JavaScript), sem build nem dependências.

## Publicar na Vercel
**Opção A – GitHub (recomendada)**
1. Crie um repositório no GitHub e envie o conteúdo desta pasta.
2. Na Vercel: Add New → Project → importe o repositório.
3. Framework Preset: **Other**. Build Command e Output Directory: deixe vazio. Clique em Deploy.

**Opção B – Vercel CLI**
```
npm i -g vercel
cd nidexflow-crm
vercel --prod
```

## Onde ficam os dados
Nesta versão os dados ficam guardados **no navegador de cada pessoa** (localStorage):
- Não são partilhados entre utilizadores nem entre dispositivos.
- Perdem-se se o histórico/dados do site forem apagados.
- Use Definições → Cópia de segurança para descarregar e restaurar os dados (.json).

Para uma equipa partilhar os mesmos dados, com login e perfis reais, é preciso ligar o CRM a uma base de dados (ex.: Supabase).
