# Signing Bhulku — steps for the owner

The signing key proves that an update comes from you. **You create it and only you keep it.** Never put the key file or its password in this repository, an issue, a chat or an email.

If you lose the key, people who installed the app from a file cannot update it; they must delete it and install again.

## 1. Create the key (once)

You need a computer with Java 17 or Android Studio. Open a terminal in a private folder outside this project and run:

```bash
keytool -genkeypair -keystore bhulku-release.jks -alias bhulku -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=Bhulku"
```

Choose a strong password when asked. Save it in a password manager.

If the computer says `keytool` is not found, use the copy inside Android Studio, in its `jbr/bin` folder.

## 2. Back it up

Keep two copies of `bhulku-release.jks` in different safe places, such as an encrypted USB drive and a private cloud folder. Keep the password separately.

## 3. Add it to GitHub (once)

Turn the file into text. On Windows, in PowerShell, this copies the text to the clipboard:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD\bhulku-release.jks")) | Set-Clipboard
```

On a Mac:

```bash
base64 -i bhulku-release.jks | pbcopy
```

In the repository on GitHub open **Settings → Secrets and variables → Actions → New repository secret** and add:

| Name | Value |
|---|---|
| `BHULKU_KEYSTORE_BASE64` | The copied text |
| `BHULKU_STORE_PASSWORD` | The key password |

GitHub hides secrets after saving, but anyone who can change workflows on `main` could use them. Give write access only to people you trust.

## 4. Build the signed app

Open **Actions → Signed release APK → Run workflow** on `main`. When it finishes, download **Bhulku-signed**. The page also shows the certificate's SHA-256 fingerprint; write it down after the first build. Every later version must show the same one.

This does not publish the app. Test the file on a phone before giving it to anyone. The file can be downloaded by people signed in to GitHub, because this repository is public.

## Building on your own computer

Set `BHULKU_KEYSTORE` to the key's full path and `BHULKU_STORE_PASSWORD` to its password, then run `./gradlew :app:assembleRelease` in `android/`. Without them the build still works, but the APK is unsigned and phones refuse it. `bash android/tools/validate_apk.sh release <folder>` checks the result.
