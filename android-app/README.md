# 안드로이드 앱

웹앱(https://chhowm.github.io/workout-app/)을 감싸는 Capacitor 앱이에요.
화면과 기능은 웹앱에서 불러오기 때문에, 웹앱을 고치면 앱을 다시 열 때 자동으로 반영돼요.
이 폴더(아이콘, 앱 이름 등)를 고칠 때만 GitHub Actions가 APK를 새로 빌드해서 Releases의 `android-latest`에 올려요.

서명 키는 저장소 Secrets(`ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`)에 있어요.
키가 바뀌면 이미 설치한 앱 위에 업데이트할 수 없으니 키 파일을 잘 보관하세요.

