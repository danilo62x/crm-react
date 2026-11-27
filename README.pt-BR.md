# CRM / React

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

CRM completo em React 19 + Tailwind: dashboard com KPIs e gráficos, pipeline Kanban de negócios (drag-and-drop), contatos, empresas, atividades/tarefas, relatórios e configurações. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Dashboard com KPIs e gráficos (funil, receita, atividades)
- Pipeline Kanban de negócios com drag-and-drop
- Contatos e empresas (tabela, filtros, detalhe com timeline)
- Atividades/tarefas + relatórios
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Dashboard: KPIs, funil, receita, atividades
- Pipeline: Kanban de negócios (drag-and-drop)
- Contatos: Tabela, filtros, detalhe
- Relatórios: Conversão e desempenho

## Stack

- React 19
- TypeScript
- Vite 6
- Tailwind CSS v4
- Zustand
- React Router 7
- ApexCharts
- Formik

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `admin@crm.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, crm, layout, ui
├── data/
├── hooks/
├── i18n/  locales
├── lib/
├── pages/  app, public
├── stores/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- Vue 3: https://github.com/danilo62x/crm-vue3
- Angular 19: https://github.com/danilo62x/crm-angular
- Laravel 11: https://github.com/danilo62x/crm-laravel
- HTML estático: https://github.com/danilo62x/crm-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
