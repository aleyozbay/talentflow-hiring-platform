# Smart HR Backend — Kullanıcı Dostu Kurulum ve Kullanım Kılavuzu

Bu belge, **hiç README okumamış birinin bile** projeyi sorunsuzca ayağa kaldırabilmesi için adım adım rehberdir.  
Aşağıdaki yönergeler **Windows**, **macOS** ve **Linux** için uygundur.

---

## 1) Proje Nedir?

Bu repo, **İK Yönetim Sistemi (HR)** için geliştirilmiş **çok modüllü** bir **Spring Boot** (Java) arka uç (backend) uygulamasıdır.

- Modüller: `app` (ana uygulama), `security`, `common`, `base`, `content`, `uploadfile`
- Veritabanı: **PostgreSQL**
- Kimlik Doğrulama: **JWT (Access + Refresh token)**
- Şema Yönetimi: **Liquibase** (otomatik migration)
- API Dokümantasyonu: **Swagger/OpenAPI**

> Ana uygulama sınıfı: `com.smartict.hr.app.SmartHrApplication` (modül: **app**).

---

## 2) Gerekli Yazılımlar

- **Java 21**
- **Gradle** (wrapper ile geliyor)
- **Docker + Docker Compose** (Opsiyonel ama tavsiye edilir; PostgreSQL için)
- **PostgreSQL 15+**

---

## 3) Hızlı Başlangıç

### Docker ile PostgreSQL

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    container_name: postgres_container
    restart: always
    environment:
      POSTGRES_DB: {database_name}
      POSTGRES_USER: {database_username}
      POSTGRES_PASSWORD: {database_password}
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:
```

Çalıştırma:
```bash
docker compose up -d
```



## 4) Uygulama Yapılandırması

### Yerel PostgreSQL


Dosya: `app/src/main/resources/application.yaml`

```yaml
spring:
  datasource:
    url: jdbc:{database_url}
    username: {database_username}
    password: {database_password}
  jpa:
    hibernate:
      ddl-auto: none
    show-sql: true
  liquibase:
    enabled: true
```

---

## 5) JWT Ayarları

`JwtService` içinde secret her çalıştırmada değişiyor. **Prod ortamı için sabitleyin**:
```java
private final String secret = System.getenv().getOrDefault("JWT_SECRET", "dev-secret");
```

Token ömürleri:
- Access Token: ~12 saat
- Refresh Token: ~7 gün

---

## 6) Çalıştırma ve Derleme

```bash
./gradlew :app:bootRun
./gradlew :app:build
./gradlew test
```

Windows:
```powershell
gradlew.bat :app:bootRun
```

---

## 7) İlk Kullanıcıyı (Admin) Oluşturma

### Admin Kaydı
`POST /api/auth/register`
```json
{
  "username": "admin1",
  "password": "Sifre123!",
  "role": "ROLE_ADMIN"
}
```

### Giriş
`POST /api/auth/login`
```json
{
  "username": "admin1",
  "password": "Sifre123!"
}
```

Yanıt:
```json
{
  "authStatus": "OK",
  "token": "<ACCESS_TOKEN>",
  "refreshToken": "<REFRESH_TOKEN>"
}
```

Kullanım:
```
Authorization: Bearer <ACCESS_TOKEN>
```

---

## 8) Swagger

`http://localhost:8080/swagger-ui/index.html`

---

## 9) Liquibase

- Dosya: `app/src/main/resources/db.changelog-master.xml`

---

## 10) Sık Karşılaşılan Hatalar

- Authorization header → boşluk olmalı: `Bearer <token>`  
- DB bağlantı hatası → Compose ayarlarını kontrol edin  
- Token geçersiz → `JWT_SECRET` sabitleyin  
- 403 Forbidden → Rol veya Authorization eksik  
- CORS → `WebConfig` içinde origin ekleyin

---

## 11) Proje Yapısı

```
backend/
 ├─ app/
 ├─ security/
 ├─ common/
 ├─ base/
 ├─ content/, uploadfile/
 ├─ docker-compose.yml
 ├─ gradlew, gradlew.bat
 └─ settings.gradle
```

---


## 12) Faydalı Komutlar

```bash
docker compose up -d
docker compose logs -f
docker compose down

./gradlew :app:bootRun
./gradlew :app:build
./gradlew test
```
