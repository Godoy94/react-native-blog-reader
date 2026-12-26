# Leitor de Artigos — React Native (Expo)

Leitor mobile de artigos e feeds feito com **React Native + Expo (SDK 58) + TypeScript**. Explore 30 artigos da [DummyJSON Posts API](https://dummyjson.com/docs/posts) (API pública e sem chave), **filtre por tag**, **busque**, veja **reações e visualizações**, leia com **modo leitura** e tamanho de fonte ajustável e salve artigos na **lista de leitura** no aparelho com AsyncStorage. Funciona em **iOS, Android e Web** (react-native-web), sem backend nem segredos.

<p align="center">
  <img src="docs/screenshot.png" alt="Feed de artigos com busca, filtro por tag, ordenação e reações" width="300" />
</p>

## Funcionalidades

- **Feed**: cards com tags traduzidas, título, resumo, curtidas, não curtidas, visualizações e tempo de leitura.
- **Filtro por tag** (com contagem) e **busca** por título, texto ou tag.
- **Ordenação** pela ordem original, mais vistos ou mais curtidos.
- **Artigo**: texto completo, reações com proporção de positivas, artigos relacionados e marcação de lido.
- **Modo leitura** com fundo claro estilo papel e botões **A− / A+** para o tamanho da fonte (preferências salvas).
- **Lista de leitura** salva no AsyncStorage (Zustand `persist`), com checklist de lidos, progresso, remoção e limpeza com confirmação.
- **Estados de carregamento, erro com "Tentar novamente" e vazio**.

## Stack

- Expo SDK 58, React Native 0.89, React 19, TypeScript (strict)
- Expo Router (navegação baseada em arquivos)
- Zustand + `@react-native-async-storage/async-storage`
- react-native-web (execução no navegador)
- Jest (`jest-expo`) + `@testing-library/react-native`
- ESLint (`eslint-config-expo`)
- GitHub Actions (lint, type check, testes e export web) em Node 22

## Estrutura de pastas

```
src/
├── app/          # Rotas (Expo Router): feed, lista de leitura e artigo
├── components/   # Card de artigo, abas, busca, chips, botões e estados
├── services/     # Cliente HTTP e serviço da DummyJSON Posts API
├── store/        # Lista de leitura, lidos e preferências persistidos no AsyncStorage
├── hooks/        # useAsync, useHydrated
├── utils/        # Tags, busca, filtros, ordenação, tempo de leitura e relacionados
├── theme/        # Paleta escura e paleta do modo leitura
├── types/        # Tipos do domínio
└── __tests__/    # Testes das telas
```

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm install
npx expo start
```

Depois:

- **Expo Go (celular)**: instale o app **Expo Go**, escaneie o QR code exibido no terminal (celular e computador na mesma rede).
- **Emulador**: pressione `a` (Android) ou `i` (iOS, somente macOS).
- **Navegador**: pressione `w` ou rode `npm run web`.

### Scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Jest (jest-expo + Testing Library)
npm run build:web   # expo export --platform web (gera dist/)
```

## API

- `https://dummyjson.com/posts?limit=30` — lista de artigos.
- `https://dummyjson.com/posts/{id}` — detalhe de um artigo.

> Os títulos e textos dos artigos vêm da API em inglês; toda a interface e as tags estão em português.

## Licença

Projeto de portfólio, uso livre para estudo.
