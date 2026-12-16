<p align="center">
  <img src="public/icon.png" alt="Ícone de Nocturna: Sobreviventes da Cripta" width="128" />
</p>

# Nocturna: Sobreviventes da Cripta

Jogo de sobrevivência estilo *Vampire Survivors* em **pixel art gótico** com estética barroca (**Veludo Escuro e Ouro Envelhecido**), tipografia medieval **Cloister Black**, hordas massivas de criaturas simultâneas, armas automáticas evoluíveis, 4 caçadores desbloqueáveis, 50 conquistas com recompensa em ouro, trilha sonora original integrada e empacotamento nativo Android via **Capacitor**.

Desenvolvido com **React 19**, **TypeScript**, **Tailwind CSS**, **Canvas 2D** de alta densidade com grade espacial (*spatial hash grid*) e build automatizado de APK no **GitHub Actions**.

---

## Modos de Jogo

- **Exterminar Demônios (5 minutos)**: enfrente ondas crescentes de mortos-vivos, enxames especiais e elites até o confronto final contra **Lorde Nosferatu** aos 05:00. Ao vencer o chefe, você pode encerrar a caçada com bônus de ouro ou continuar direto para a sobrevivência infinita mantendo sua build.
- **Noite Sem Fim (Modo Infinito)**: sobrevivência sem limite de tempo com escalada contínua de densidade, vida e velocidade dos inimigos, ideal para testar evoluções completas e bater recordes de abates, nível e tempo sobrevivido.

---

## Caçadores Desbloqueáveis

| Caçador | Título | Arma Inicial | Vida / Velocidade | Bônus Exclusivo | Custo |
| --- | --- | --- | --- | --- | --- |
| **Aldric** | O Caçador da Cripta | Chicote Sagrado | 110 HP · 152 vel | +10% Dano base | Inicial (Grátis) |
| **Selene** | A Mística Lunar | Grimório Orbital | 95 HP · 156 vel | +20% Área de ataque | 280 Ouro |
| **Kael** | O Sombrio | Adagas de Prata | 90 HP · 178 vel | +15% Velocidade · -10% Recarga | 420 Ouro |
| **Irmã Verônica** | Clériga do Fogo Azul | Água Benta | 140 HP · 146 vel | +30 Vida Máx. · Regenera 1.2 HP/s | 600 Ouro |

---

## Arsenal: 6 Armas Automáticas e 6 Evoluções

Cada arma pode ser aprimorada até o **nível 6**. Ao combiná-la no nível máximo com o seu **item passivo correspondente** e abrir um **Baú de Chefe**, a arma desperta para sua forma evoluída:

| Arma Base | Passivo Necessário | Evolução | Efeito da Evolução |
| --- | --- | --- | --- |
| **Chicote Sagrado** | Coração de Ferro (+25 HP Máx./nv) | **Lágrima Sangrenta** | Golpes carmesins duplos com crítico garantido que roubam vida. |
| **Adagas de Prata** | Botas das Sombras (+10% Vel./nv) | **Mil Lâminas** | Torrente contínua de lâminas espectrais altamente perfurantes. |
| **Grimório Orbital** | Ampulheta Arcana (-8% Recarga/nv) | **Códice Profano** | Anel permanente de tomos velozes que trituram inimigos ao redor. |
| **Alho Consagrado** | Ímã de Almas (+30% Coleta/nv) | **Devorador de Almas** | Aura sombria vasta que drena essência vital e enfraquece enxames. |
| **Raio Carmesim** | Lente de Cristal (+14% Área/nv) | **Tempestade da Meia-Noite** | Relâmpagos duplos em cadeia explodindo grandes áreas sem pausa. |
| **Água Benta** | Pedra de Amolar (+12% Dano/nv) | **Fogo do Purgatório** | Chamas azuis colossais que se arrastam rumo ao herói incinerando hordas. |

---

## Melhorias Permanentes (Loja)

Use o ouro coletado em moedas, baús, vitórias e conquistas para fortalecer permanentemente todos os caçadores (com botão de **reembolso total** para redistribuir seus pontos quando quiser):

- **Poder** (máx. 5): `+8%` de dano por nível.
- **Vitalidade** (máx. 5): `+20 HP` máximo inicial por nível.
- **Agilidade** (máx. 5): `+6%` de velocidade de deslocamento por nível.
- **Sabedoria** (máx. 5): `+10%` de experiência ganha por nível.
- **Atração** (máx. 5): `+22%` de alcance magnético para gemas e ouro por nível.
- **Cobiça** (máx. 5): `+15%` de ouro extra por nível (somado ao bônus base da arena).
- **Segunda Chance** (máx. 2): `+1` ressurreição por partida com 60% de vida e explosão de repulsão.

---

## Sistema de 50 Conquistas

O jogo conta com **50 conquistas** distribuídas em **5 categorias**, acompanhadas em tempo real durante a partida (com notificação barroca instantânea na tela) e recompensadas automaticamente em ouro:

- **Extermínio** (12 conquistas): metas de monstros derrotados acumulados e recordes em uma única partida.
- **Ouro** (10 conquistas): fortuna acumulada ao longo da carreira e ouro coletado por caçada.
- **Níveis** (10 conquistas): progressão de nível alcançado em campo.
- **Sobrevivência** (8 conquistas): tempo sobrevivido, vitórias contra Lorde Nosferatu e marcos em *Noite Sem Fim*.
- **Maestria** (10 conquistas): evoluções de armas, desbloqueio de caçadores e investimento em melhorias permanentes.

---

## Identidade Visual, Interface e Áudio

- **Estética Barroca Mobile-First**: tema *Veludo Escuro e Ouro Envelhecido* com filigranas douradas, botões ornamentados, fonte gótica **Cloister Black** aplicada em toda a interface e nos números de dano em combate, suporte a áreas seguras (*notch*/gestos) e HUD compacto para celulares.
- **Ícone e Splash Personalizados**: brasão exclusivo de *Nocturna* configurado como favicon/atalho Web e em todas as densidades de ícone nativo Android (legado, redondo, adaptativo com fundo `#0B060E` e telas *splash*), substituindo os ícones padrão do Capacitor.
- **Trilha Sonora Integrada**:
  - **Menu Principal**: `public/assets/aistudio/Gothic_Surge_ddd55aaf.mp3`
  - **Mapa Cemitério**: `public/assets/aistudio/Graveyard_Run_mapa_graveyard_1adaa6e6.mp3`
  - **Efeitos Sonoros**: áudio retrô sintetizado via Web Audio API, com controle de mudo sincronizado, redução de volume em menus (*ducking*) e pausa automática ao minimizar o aplicativo.
- **Progresso Local Automático**: ouro, caçadores desbloqueados, melhorias, recordes e conquistas são salvos automaticamente no dispositivo (`localStorage`).

---

## Controles

- **Celular / Tablet (Android)**: arraste o dedo em qualquer ponto da tela para ativar o joystick virtual. Toque nas cartas ao subir de nível.
- **Desktop**: `WASD` ou `Setas` para mover (também suporta arrastar com o mouse), `1 / 2 / 3` para escolher melhorias rapidamente e `P` ou `Esc` para pausar.

---

## Como Rodar Localmente

### Pré-requisitos
- **Node.js 22+**
- **npm**

### Instalação e Execução Web
```bash
npm install --legacy-peer-deps
npm run dev
```
Acesse no navegador em `http://localhost:3000`.

### Build de Produção Web
```bash
npm run build
npm run preview
```

---

## Comandos Android (Capacitor)

O projeto possui a pasta nativa `android/` configurada em `capacitor.config.ts` (`appId: 'com.nocturna.cripta'`, `webDir: 'dist'`, `androidScheme: 'https'`, `backgroundColor: '#090D14'`).

- **Compilar a web e sincronizar com o projeto Android**:
  ```bash
  npm run android:sync
  ```
- **Abrir o projeto nativo no Android Studio**:
  ```bash
  npm run android:open
  ```

Para gerar e baixar o APK pronto pelo GitHub Actions (sem precisar instalar o Android Studio), consulte o guia completo em **[BUILD_APK.md](./BUILD_APK.md)**.
