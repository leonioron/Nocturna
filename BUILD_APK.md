# Como Gerar e Baixar o APK Android (`BUILD_APK.md`)

Este projeto possui integração completa com **Capacitor** e um workflow automatizado no **GitHub Actions** (`.github/workflows/build-apk.yml`) que gera o arquivo `app-debug.apk` pronto para instalação em celulares Android.

---

## Opção 1: Gerar e Baixar o APK pelo GitHub Actions (Recomendado)

Você não precisa instalar Java nem Android Studio no seu computador.

### 1. Enviar o código para o GitHub
Certifique-se de que seu repositório no GitHub contenha todos os arquivos do projeto (incluindo a pasta `android/` e `.github/workflows/build-apk.yml`) na branch `main` ou `master`.

### 2. Disparar o Build
O workflow é executado de duas formas:
- **Automática**: sempre que houver um `push` nas branches `main` ou `master`.
- **Manual**:
  1. Abra seu repositório no GitHub e clique na aba **Actions**.
  2. No menu lateral esquerdo, selecione **Build Android APK**.
  3. Clique em **Run workflow** → escolha a branch (`main` ou `master`) → clique no botão verde **Run workflow**.

### 3. Baixar o APK
1. Aguarde o workflow concluir com sucesso (ícone verde — leva cerca de 3 a 6 minutos na primeira execução e fica mais rápido nas próximas graças ao cache do Gradle).
2. Clique na execução concluída.
3. Role até a seção **Artifacts** na parte inferior da página.
4. Clique em **`nocturna-app-debug-apk`** para baixar o `.zip` contendo o arquivo **`app-debug.apk`**.

### 4. Instalar no Celular Android
1. Extraia o arquivo `app-debug.apk` e transfira-o para o seu aparelho Android.
2. Toque no arquivo pelo gerenciador de arquivos do celular.
3. Caso o Android solicite permissão, habilite **Instalar apps desconhecidos** para o navegador/gerenciador de arquivos utilizado e confirme a instalação.

---

## O que o Workflow CI/CD Faz Automaticamente

O arquivo `.github/workflows/build-apk.yml` executa os seguintes passos:
1. Configura **Node.js 22** (`actions/setup-node@v4`).
2. Configura **Java 21 Temurin** (`actions/setup-java@v4`).
3. Aceita automaticamente as licenças do Android SDK pré-instalado no runner (`sdkmanager --licenses`).
4. Configura um script `init.d` do Gradle redirecionando `repo.maven.apache.org` para o espelho do Google Maven Central (`https://maven-central.storage-download.googleapis.com/maven2/`), somado ao espelho já configurado em `android/build.gradle`, evitando erros `HTTP 429`.
5. Ativa o cache de Gradle via `gradle/actions/setup-gradle@v4`.
6. Executa `npm install --legacy-peer-deps`, `npm run build` e `npx cap sync android`.
7. Compila o APK com `./gradlew assembleDebug --no-daemon --max-workers=2`.
8. Publica `android/app/build/outputs/apk/debug/app-debug.apk` como artefato via `actions/upload-artifact@v4`.

---

## Opção 2: Compilar o APK Localmente (Android Studio ou Linha de Comando)

### Pré-requisitos
- **Node.js 22+**
- **JDK 21 (Temurin)**
- **Android Studio** com Android SDK instalado (`ANDROID_HOME` configurado)

### Passo a Passo
1. Instale as dependências e sincronize os assets web com o projeto Android:
   ```bash
   npm install --legacy-peer-deps
   npm run android:sync
   ```
2. **Pela linha de comando** (gera o APK diretamente):
   ```bash
   cd android
   ./gradlew assembleDebug --no-daemon --max-workers=2
   ```
   O APK gerado estará em:
   ```text
   android/app/build/outputs/apk/debug/app-debug.apk
   ```
3. **Ou pelo Android Studio**:
   ```bash
   npm run android:open
   ```
   No Android Studio, aguarde a sincronização do Gradle e acesse **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
