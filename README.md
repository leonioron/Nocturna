# Nocturna: Sobreviventes da Cripta

Jogo de sobrevivência estilo *Vampire Survivors* em pixel art gótico com hordas massivas de monstros simultâneos, armas automáticas evoluíveis, progressão permanente com ouro, 4 personagens desbloqueáveis, batalha contra o chefe **Lorde Nosferatu** (5 minutos) e **Modo Infinito**.

Desenvolvido com **React 19**, **TypeScript**, **Tailwind CSS**, **Canvas 2D** de alta densidade com grade espacial e empacotamento nativo Android via **Capacitor**.

---

## Recursos Principais

- **Hordas Massivas em Pixel Art**: até centenas de morcegos, esqueletos, zumbis, fantasmas, vampiros e chefes simultâneos a 60 FPS.
- **6 Armas Automáticas + 6 Evoluções**: Chicote Carmesim, Adaga Sombria, Alho Consagrado, Grimório Orbital, Raio Vampírico e Água Benta, combináveis com 6 passivos.
- **Progressão Permanente**: colete ouro nas partidas para desbloquear novos caçadores (Aldric, Selene, Kael e Verônica) e melhorar atributos permanentes com opção de reembolso total.
- **Interface Responsiva e Mobile-First**: HUD compacto para celulares, suporte a áreas seguras (*notch*/gestos), escala adaptativa de câmera e joystick virtual por toque em qualquer ponto da tela.
- **Trilha Sonora Integrada**:
  - **Menu**: `public/assets/aistudio/Gothic_Surge_ddd55aaf.mp3`
  - **Mapa Cemitério**: `public/assets/aistudio/Graveyard_Run_mapa_graveyard_1adaa6e6.mp3`
  - Efeitos sonoros retrô sintetizados via Web Audio API, com controle de mudo sincronizado e pausa automática ao minimizar o app.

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

O projeto já possui a pasta nativa `android/` configurada em `capacitor.config.ts` (`webDir: 'dist'`, `androidScheme: 'https'`, `backgroundColor: '#090D14'`).

- **Compilar a web e sincronizar com o projeto Android**:
  ```bash
  npm run android:sync
  ```
- **Abrir o projeto nativo no Android Studio**:
  ```bash
  npm run android:open
  ```

Para gerar e baixar o APK pronto pelo GitHub Actions (sem precisar instalar o Android Studio), consulte o guia completo em **[BUILD_APK.md](./BUILD_APK.md)**.
