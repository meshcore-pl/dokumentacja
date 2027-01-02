---
title: Polecenia CLI
description: Polecenia CLI MeshCore dla repeaterów, room serwerów i czujników. Poznaj składnię komend, konfigurację radia, zarządzanie urządzeniem i diagnostykę sieci.
sourceUrl: https://docs.meshcore.io/cli_commands
createdAt: 22.08.2026
updatedAt: 2.01.2027
---

# Polecenia CLI

Ten dokument zawiera listę poleceń CLI dostępnych dla repeaterów, room serwerów i czujników MeshCore.

Polecenia dla companiona opisuje strona [CLI companiona](./companion_cli.md).

Dostępność poleceń i wartości domyślne zależą od roli urządzenia oraz opcji kompilacji. Zakres przyjmowany przez CLI nie oznacza, że każdy układ radiowy obsłuży wszystkie te wartości.

Plakietka przy poleceniu podaje pierwsze wydanie firmware repeatera lub room serwera, w którym się pojawiło. „Od v1.0.0” oznacza, że polecenie działa w całej serii 1.x. Firmware czujnika jest dostępny od v1.7.3, więc starsze polecenia ma od tej wersji.

## Nawigacja

- [Operacyjne](#operacyjne)
- [Sąsiedzi](#sasiedzi-tylko-repeater)
- [Wiadomości](#wiadomosci-tylko-room-serwer)
- [Statystyki](#statystyki)
- [Logowanie](#logowanie)
- [Informacje](#informacje)
- [Konfiguracja](#konfiguracja)
  - [Radio](#radio)
  - [System](#system)
  - [Routing](#routing)
  - [ACL](#acl)
  - [Zarządzanie regionami](#zarzadzanie-regionami-v110)
    - [Przykłady regionów](#przyklady-regionow)
  - [GPS](#gps-gdy-obsluga-gps-jest-wkompilowana)
  - [Czujniki](#czujniki-gdy-obsluga-czujnikow-jest-wkompilowana)
  - [Bridge](#bridge-gdy-obsluga-bridge-jest-wkompilowana)

---

## Operacyjne

### Restart węzła

{badges: v1.0.0}

```mccli
reboot
```

Węzeł nie wysyła odpowiedzi.

---

### Wyłączenie węzła

{badges: v1.14.1}

```mccli
poweroff
shutdown
```

Oba polecenia działają tak samo. Węzeł nie wysyła odpowiedzi.

---

### Reset zegara i restart

{badges: v1.12.0}

```mccli
clkreboot
```

Węzeł nie wysyła odpowiedzi.

---

### Synchronizacja zegara ze zdalnym urządzeniem

{badges: v1.0.0}

```mccli
clock sync
```

Zegar jest aktualizowany tylko wtedy, gdy odebrany czas jest późniejszy od bieżącego.

---

### Wyświetlenie aktualnego czasu w UTC

{badges: v1.0.0}

```mccli
clock
```

---

### Ustawienie czasu na konkretny znacznik czasu

{badges: v1.0.0}

```mccli
time <epoch_seconds>
```

| Parametr | Opis |
|----------|------|
| `epoch_seconds` | Czas w formacie epoch Unix |

Polecenie przesuwa zegar tylko do przodu.

---

### Wysłanie advertu do wszystkich

{badges: v1.0.0}

```mccli
advert
```

---

### Wysłanie advertu 0-hop

{badges: v1.14.0}

```mccli
advert.zerohop
```

---

### Rozpoczęcie aktualizacji firmware przez OTA (Over-The-Air)

{badges: v1.0.0}

```mccli
start ota
```

---

### Wymazanie/przywrócenie ustawień fabrycznych

{badges: v1.0.0, serial}

```mccli
erase
```

> **Ostrzeżenie:** to działanie jest nieodwracalne!

---

## Sąsiedzi (tylko Repeater)

### Lista pobliskich sąsiadów

{badges: v1.6.0}

```mccli
neighbors
```

**Format odpowiedzi:** `{pubkey-prefix}:{seconds-ago}:{snr*4}`. Prefiks ma 4 bajty zapisane jako 8 znaków hex. Drugie pole oznacza liczbę sekund od ostatniego odbioru, a nie znacznik czasu Unix.

Sąsiedzi są sortowani od ostatnio słyszanych. Odpowiedź ma ograniczoną długość, więc liczba wpisów zależy od długości ich danych.

---

### Usunięcie sąsiada

{badges: v1.8.0}

Usuwa z listy wszystkich sąsiadów, których klucz publiczny pasuje do podanego prefiksu.

```mccli
neighbor.remove <pubkey_prefix>
```

| Parametr | Opis |
|----------|------|
| `pubkey_prefix` | Początek klucza publicznego w hex lub cały klucz |

Aby wyczyścić całą listę, wyślij spację jako prefiks. Oznacza ona pusty prefiks, który pasuje do każdego sąsiada.

---

### Odkrywanie sąsiadów 0-hop

{badges: v1.14.0}

```mccli
discover.neighbors
```

---

## Wiadomości (tylko room serwer)

### Opublikowanie wiadomości jako room serwer

{badges: v1.17.0}

```mccli
room.post <message>
```

| Parametr | Opis |
|----------|------|
| `message` | Treść wiadomości |

Room serwer zapisuje wiadomość i wysyła ją zalogowanym klientom tak samo jak wiadomość od klienta. Jako autor widnieje room serwer.

---

## Statystyki

### Wyczyszczenie statystyk

{badges: v1.6.1}

```mccli
clear stats
```

---

### Statystyki systemowe - bateria, czas działania, długość kolejki i flagi debugowania

{badges: v1.10.0, serial}

```mccli
stats-core
```

**Format odpowiedzi:** `{"battery_mv":<mV>,"uptime_secs":<secs>,"errors":<flags>,"queue_len":<count>}`

Pole `errors` jest maską bitową wyświetlaną w aplikacji w statusie repeatera jako flagi debugowania.

| Wartość | Flaga | Znaczenie |
|---------|-------|-----------|
| 1 | `ERR_EVENT_FULL` | Nie udało się wysłać pakietu, ponieważ pula pamięci była pełna. |
| 2 | `ERR_EVENT_CAD_TIMEOUT` | Po 4 sekundach oczekiwania na wolny kanał pakiet wysłano mimo zajętości kanału. |
| 4 | `ERR_EVENT_STARTRX_TIMEOUT` | Radio pozostawało poza trybem odbioru przez ponad 8 sekund. |

Flagi pozostają ustawione do restartu węzła lub wykonania `clear stats`.

---

### Statystyki radia - poziom szumu, ostatnie RSSI/SNR, czas nadawania, błędy odbioru

{badges: v1.10.0, serial}

```mccli
stats-radio
```

---

### Statystyki pakietów - liczniki pakietów: odebrane, wysłane

{badges: v1.10.0, serial}

```mccli
stats-packets
```

---

## Logowanie

### Rozpoczęcie zapisu logu rx do pamięci węzła

{badges: v1.0.0}

```mccli
log start
```

---

### Zakończenie zapisu logu rx do pamięci węzła

{badges: v1.0.0}

```mccli
log stop
```

---

### Wymazanie zapisanego logu

{badges: v1.0.0}

```mccli
log erase
```

---

### Wypisanie zapisanego logu w terminalu szeregowym

{badges: v1.0.0, serial}

```mccli
log
```

---

## Informacje

### Pobranie wersji

{badges: v1.0.0}

```mccli
ver
```

---

### Pokazanie nazwy sprzętu

{badges: v1.9.1}

```mccli
board
```

---

### Stan zasilania

{badges: v1.18.0}

```mccli
power
```

**Format odpowiedzi:** `batt:<mV> mV usb:<stan> solar_chg:<stan> ext:<stan> charger:<stan>`

| Pole | Znaczenie |
|------|-----------|
| `batt` | Napięcie baterii w mV |
| `usb` | Zasilanie z USB (`yes`, `no` lub `n/a`, gdy płytka go nie wykrywa) |
| `solar_chg` | Ładowanie z panelu słonecznego (`yes`, `no` lub `n/a`, gdy płytka go nie wykrywa) |
| `ext` | Zasilanie zewnętrzne (`yes` lub `no`) |
| `charger` | Aktywne ładowanie (`yes` lub `no`) |

Oryginalna dokumentacja nie opisuje tego polecenia.

---

## Konfiguracja

### Radio

#### Podgląd lub zmiana parametrów radiowych tego węzła

{badges: v1.0.0}

```mccli
get radio
set radio <freq>,<bw>,<sf>,<cr>
```

| Parametr | Opis |
|----------|------|
| `freq` | Częstotliwość w MHz |
| `bw` | Szerokość pasma w kHz |
| `sf` | Współczynnik rozpraszania (5-12) |
| `cr` | Współczynnik kodowania (5-8) |

**Domyślnie:** `869.618,62.5,8,5`

**Ustawiane flagą kompilacji:** `LORA_FREQ`, `LORA_BW`, `LORA_SF`, `LORA_CR`

Zmiana zaczyna obowiązywać po restarcie.

> Dobierz parametry zgodnie z instrukcją urządzenia. **Zbyt wysokie lub zbyt niskie wartości mogą naruszać lokalne przepisy.**

---

#### Podgląd lub zmiana mocy nadawania tego węzła

{badges: v1.0.0}

```mccli
get tx
set tx <dbm>
```

| Parametr | Opis |
|----------|------|
| `dbm` | Ustawienie mocy w dBm. Dozwolony zakres i rzeczywista moc wyjściowa zależą od układu radiowego, płytki i ewentualnego wzmacniacza. CLI nie narzuca wspólnego limitu 1-22 dBm. |

**Domyślnie:** zależy od płytki

**Ustawiane flagą kompilacji:** `LORA_TX_POWER`

To ustawienie określa wyłącznie moc układu LoRa. Niektóre urządzenia mają dodatkowy wzmacniacz zwiększający moc wyjściową. Właściwą wartość sprawdź w instrukcji urządzenia.

> **Ustawienie zbyt wysokiej wartości może naruszać przepisy prawa w Twoim kraju.**

---

#### Zmiana parametrów radiowych na określony czas

{badges: v1.7.4}

```mccli
tempradio <freq>,<bw>,<sf>,<cr>,<timeout_mins>
```

| Parametr | Opis |
|----------|------|
| `freq` | Częstotliwość w MHz (walidacja CLI: 150-2500; sprzęt musi obsługiwać wybrane pasmo) |
| `bw` | Szerokość pasma w kHz (walidacja CLI: 7-500; wybierz wartość obsługiwaną przez radio) |
| `sf` | Współczynnik rozpraszania (5-12) |
| `cr` | Współczynnik kodowania (5-8) |
| `timeout_mins` | Czas trwania w minutach (musi być > 0) |

To ustawienie jest tymczasowe i zostanie usunięte po restarcie.

> Dobierz parametry zgodnie z instrukcją urządzenia. **Zbyt wysokie lub zbyt niskie wartości mogą naruszać lokalne przepisy.**

---

#### Podgląd lub zmiana częstotliwości tego węzła

{badges: v1.0.0}

```mccli
get freq
set freq <frequency>
```

| Parametr | Opis |
|----------|------|
| `frequency` | Częstotliwość w MHz |

**Domyślnie:** `869.618`

`set freq` działa tylko przez port szeregowy, a zmiana zaczyna obowiązywać po restarcie. Zdalnie częstotliwość zmienisz poleceniem [`set radio <freq>,<bw>,<sf>,<cr>`](#podglad-lub-zmiana-parametrow-radiowych-tego-wezla).

---

#### Podgląd lub zmiana trybu podbitego wzmocnienia odbioru (rx boosted gain) tego węzła (SX12xx i LR1110, v1.14.1+) <span id="podglad-lub-zmiana-trybu-wzmocnionego-wzmocnienia-odbioru-rx-boosted-gain-tego-wezla-sx12xx-i-lr1110-v1141"></span>

{badges: v1.14.1}

```mccli
get radio.rxgain
set radio.rxgain <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

**Domyślnie:** `on`

Jeśli zaktualizowałeś ze starszej wersji do 1.14.1 bez wymazywania pamięci flash, to ustawienie będzie miało wartość `off` z powodu [#2118](https://github.com/meshcore-dev/MeshCore/issues/2118).

---

#### Podgląd lub zmiana stanu wzmocnienia toru odbiorczego LoRa FEM na obsługiwanych płytkach

{badges: v1.17.0}

```mccli
get radio.fem.rxgain
set radio.fem.rxgain <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

- Steruje zewnętrznym wzmacniaczem LNA toru odbiorczego LoRa FEM na płytkach, które go obsługują.
- To ustawienie jest niezależne od `radio.rxgain`, które steruje trybem wzmocnienia odbioru samego układu radiowego.

---

#### Podgląd lub zmiana stanu wzmocnienia toru nadawczego LoRa FEM na obsługiwanych płytkach

{badges: v1.17.1}

```mccli
get radio.fem.txgain
set radio.fem.txgain <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

- Steruje sterowanym programowo zewnętrznym wzmocnieniem nadawczym LoRa FEM na płytkach, które je obsługują.
- Na Station G3 usuń zworkę PA PL1, aby umożliwić sterowanie programowe. `on` wybiera PA PL1 wysoko/krótko, a `off` wybiera PA PL1 nisko/otwarcie. Sprzętowa zworka PA PL2 określa, czy przełącza się między poziomami mocy 1/3 czy 2/4.
- Wybierz poziom pracy oraz moc nadawania SX1262 zgodne z lokalnymi limitami RF i wymaganiami zasilania Station G3.
- Ustawienie jest zapisywane natychmiast, ale na Station G3 poziom jest stosowany do sprzętu dopiero na początku kolejnej transmisji, dzięki czemu szyna zasilania PA nigdy nie jest przełączana w trakcie sterowania PA. `get` zwraca skonfigurowany stan, który może wyprzedzać sprzęt do czasu następnej transmisji węzła.

---

#### Podgląd lub zmiana dodatkowych współczynników rozpraszania (tylko repeater z układem LR2021)

{badges: v1.17.0}

```mccli
get extra.sf
set extra.sf <sf1>[,<sf2>,<sf3>]
```

| Parametr | Opis |
|----------|------|
| `sf1`, `sf2`, `sf3` | Do 3 dodatkowych współczynników rozpraszania, oddzielonych przecinkami bez spacji. Każdy musi być wyższy od głównego SF o najwyżej 4 i nie większy niż 12. |

- Gdy główny SF wynosi 10 lub więcej, można ustawić tylko jeden dodatkowy.
- `get extra.sf` zwraca listę oddzieloną przecinkami albo `No extra SF configured`, jeśli niczego nie ustawiono.
- Dokumentacja źródłowa wersji 1.19 nie opisuje tego polecenia.

---

### System

#### Podgląd lub zmiana nazwy tego węzła

{badges: v1.0.0}

```mccli
get name
set name <name>
```

| Parametr | Opis |
|----------|------|
| `name` | Nazwa węzła |

**Domyślnie:** zależy od płytki

**Ustawiane flagą kompilacji:** `ADVERT_NAME`

Nazwa może mieć do 23 bajtów, jeśli ustawiono lokalizację, lub do 31 bajtów bez lokalizacji. Dłuższa zostanie ucięta. Polskie litery i emoji mogą zajmować więcej niż jeden bajt w UTF-8.

---

#### Podgląd lub zmiana szerokości geograficznej tego węzła

{badges: v1.0.0}

```mccli
get lat
set lat <degrees>
```

| Parametr | Opis |
|----------|------|
| `degrees` | Szerokość geograficzna w stopniach |

**Domyślnie:** `0`

**Ustawiane flagą kompilacji:** `ADVERT_LAT`

---

#### Podgląd lub zmiana długości geograficznej tego węzła

{badges: v1.0.0}

```mccli
get lon
set lon <degrees>
```

| Parametr | Opis |
|----------|------|
| `degrees` | Długość geograficzna w stopniach |

**Domyślnie:** `0`

**Ustawiane flagą kompilacji:** `ADVERT_LON`

---

#### Podgląd lub zmiana tożsamości (klucza prywatnego) tego węzła

{badges: v1.8.0}

```mccli
get prv.key
set prv.key <private_key>
```

| Parametr | Opis |
|----------|------|
| `private_key` | Klucz prywatny w formacie hex (128 znaków hex, czyli 64 bajty) |

`get prv.key` działa tylko przez port szeregowy, a `set prv.key` także zdalnie. Zmiana zaczyna obowiązywać po restarcie.

---

#### Zmiana hasła administratora tego węzła

{badges: v1.0.0}

```mccli
password <new_password>
```

| Parametr | Opis |
|----------|------|
| `new_password` | Nowe hasło administratora |

**Domyślnie:** `password`

**Ustawiane flagą kompilacji:** `ADMIN_PASSWORD`

Odpowiedź na polecenie zawiera zaktualizowane hasło jako potwierdzenie. Każdy węzeł używający tego hasła zostanie dodany do listy ACL administratorów.

---

#### Podgląd lub zmiana hasła gościa tego węzła

{badges: v1.0.0}

```mccli
get guest.password
set guest.password <password>
```

| Parametr | Opis |
|----------|------|
| `password` | Hasło gościa |

**Domyślnie:** zależy od wariantu firmware. Standardowe warianty room serwera używają `hello`. W repeaterze pole jest domyślnie puste.

**Ustawiane flagą kompilacji:** `ROOM_PASSWORD` (tylko room serwer)

---

#### Podgląd lub zmiana hasła dostępu tylko do odczytu

{badges: v1.19.0}

```mccli
get ro.password
set ro.password <password>
set ro.password
```

| Parametr | Opis |
|----------|------|
| `password` | Hasło dostępu tylko do odczytu, różne od haseł administratora i gościa. Polecenie bez tego parametru usuwa hasło. |

**Domyślnie:** puste (logowanie tym hasłem jest wyłączone)

Dotyczy repeaterów i czujników. Logowanie tym hasłem daje dostęp tylko do odczytu, w tym do pełnej telemetrii i subskrypcji. Firmware przechowuje wpisy tych klientów w pamięci RAM bez trwałego zapisu ACL, więc zmiana hasła odbiera dotychczasowy dostęp po następnym restarcie. Czujnik nie udostępnia tym klientom lokalizacji. Puste hasło gościa w ustawieniach czujnika wyłącza logowanie gości.

---

#### Podgląd lub zmiana informacji o właścicielu tego węzła

{badges: v1.12.0}

```mccli
get owner.info
set owner.info <text>
```

| Parametr | Opis |
|----------|------|
| `text` | Tekst informacji o właścicielu |

**Domyślnie:** puste

Znaki `|` są zamieniane na znaki nowej linii.

---

#### Precyzyjne dostrojenie odczytu baterii

{badges: v1.11.0}

```mccli
get adc.multiplier
set adc.multiplier <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Mnożnik ADC (0.0-10.0) |

**Domyślnie:** `0.0` (wartość zdefiniowana przez płytkę)

Jeśli sprzęt tego nie obsługuje, polecenie zwraca `Error: unsupported`.

---

#### Podgląd klucza publicznego tego węzła

{badges: v1.4.2}

```mccli
get public.key
```

---

#### Podgląd wersji firmware tego węzła

{badges: v1.0.0}

```mccli
ver
```

---

#### Podgląd skonfigurowanej roli tego węzła

{badges: v1.4.2}

```mccli
get role
```

---

#### Podgląd lub zmiana flagi oszczędzania energii tego węzła (tylko Repeater)

{badges: v1.12.0}

```mccli
powersaving
powersaving on
powersaving off
```

Samo `powersaving` pokazuje bieżące ustawienie, a `on` i `off` włączają lub wyłączają oszczędzanie energii.

**Domyślnie:** `off`

Po włączeniu tej opcji urządzenie usypia między transmisjami radiowymi.

---

### Routing

#### Podgląd lub zmiana flagi przekazywania (repeat) tego węzła

{badges: v1.0.0}

```mccli
get repeat
set repeat <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

**Domyślnie:** `on` (repeater), `off` (room serwer)

Od firmware 1.18 na room serwerze nie można włączyć przekazywania. Polecenie `set repeat on` zwraca wtedy `ERR - repeat now deprecated`.

---

#### Podgląd lub zmiana rozmiaru hasha ścieżki advertu tego węzła

{badges: v1.14.0}

```mccli
get path.hash.mode
set path.hash.mode <value>
```

| Wartość `value` | Rozmiar hasha | Unikalne ID | Maks. hopów flood |
|-----------------|---------------|-------------|-------------------|
| `0` | 1 bajt | 256 | 64 |
| `1` | 2 bajty | 65 536 | 32 |
| `2` | 3 bajty | 16 777 216 | 21 |

Wartość `3` jest zarezerwowana. Nie używaj jej.

**Domyślnie:** `0`

`path.hash.mode` określa rozmiar identyfikatora (hasha) ścieżki we własnych advertach repeatera. Nie zmienia rozmiarów hashy obsługiwanych przy przekazywaniu cudzych pakietów. Firmware >= 1.14 powinien przekazywać pakiety ze wszystkimi obsługiwanymi rozmiarami hashy.

**Zgodność ze starszym firmware:** wersje 1.13.0 i starsze obsługują wyłącznie 1-bajtowe hashe ścieżki i odrzucają pakiety z dłuższymi hashami. Adverty z hashami 2- lub 3-bajtowymi mogą więc mieć ograniczony zasięg. Przed ich włączeniem upewnij się, że wystarczająca liczba repeaterów w sieci korzysta z firmware >= 1.14.

---

#### Podgląd lub zmiana wykrywania pętli tego węzła

{badges: v1.14.0}

```mccli
get loop.detect
set loop.detect <state>
```

Repeater liczy wystąpienia własnego identyfikatora (ID/hasha) w ścieżce pakietu flood. Odrzuca pakiet, gdy jest ich co najmniej tyle, ile podano w tabeli:

| Wartość `state` | Hash 1-bajtowy | Hash 2-bajtowy | Hash 3-bajtowy |
|-----------------|----------------|----------------|----------------|
| `off` | bez limitu | bez limitu | bez limitu |
| `minimal` | 4 | 2 | 1 |
| `moderate` | 2 | 1 | 1 |
| `strict` | 1 | 1 | 1 |

**Domyślnie:** `minimal` na nowych repeaterach od firmware 1.18, wcześniej `off`. Aktualizacja nie zmienia zapisanego ustawienia.

Pakiety krążące w pętli obserwowano w sieciach z repeaterami używającymi zmodyfikowanego firmware. Zmiana payloadu przed przekazaniem może uniemożliwić rozpoznanie duplikatu i wywołać burzę pakietów trwającą do wyczerpania limitu hopów.

---

#### Podgląd lub zmiana współczynnika opóźnienia retransmisji dla ruchu flood

{badges: v1.0.0}

```mccli
get txdelay
set txdelay <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Współczynnik opóźnienia transmisji (0-2) |

**Domyślnie:** `0.5`

Gdy wiele pobliskich repeaterów słyszy ten sam pakiet flood, każdy z nich czeka losowy czas przed retransmisją, aby uniknąć jednoczesnych kolizji. Ten współczynnik skaluje rozmiar tego losowego okna. Wyższe wartości zmniejszają ryzyko kolizji kosztem dodatkowego opóźnienia. `0` całkowicie wyłącza to okno.

---

#### Podgląd lub zmiana współczynnika opóźnienia retransmisji dla ruchu bezpośredniego

{badges: v1.0.0}

```mccli
get direct.txdelay
set direct.txdelay <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Współczynnik opóźnienia transmisji bezpośredniej (0-2) |

**Domyślnie:** `0.3` (repeater), `0.2` (room serwer i czujnik)

To samo losowe okno unikania kolizji co `txdelay`, ale zastosowane do ruchu bezpośredniego (nie-flood, trasowanego). Wartość domyślna jest niższa, ponieważ pakiety bezpośrednie są adresowane do konkretnego następnego hopa, więc dużo mniej węzłów konkuruje o ich retransmisję.

---

#### [Eksperymentalne] Podgląd lub zmiana opóźnienia przetwarzania odebranego ruchu

{badges: v1.0.0}

```mccli
get rxdelay
set rxdelay <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Bazowe opóźnienie odbioru (0-20) |

**Domyślnie:** `0.0`

Funkcja opóźnia przetwarzanie pakietów flood odebranych ze słabym sygnałem. Pakiety z silnym sygnałem są przetwarzane od razu, więc trasy o lepszym sygnale mają pierwszeństwo. Zanim upłynie opóźnienie, węzeł może odebrać kolejną kopię pakietu i odrzucić oczekującą kopię jako duplikat. Ogranicza to zbędne retransmisje.

---

#### Podgląd lub zmiana limitu cyklu pracy (duty cycle)

{badges: v1.15.0}

```mccli
get dutycycle
set dutycycle <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Duty cycle w procentach (1-100). Wartość `100` oznacza brak limitu. |

**Domyślnie:** `50%` (odpowiednik współczynnika czasu nadawania 1.0)

**Przykład** - ograniczenie nadawania do 10% czasu:

```mccli
set dutycycle 10
```

> Dobierz limit zgodnie z instrukcją urządzenia. **Zbyt wysoka wartość może naruszać lokalne przepisy.**

---

#### Podgląd lub zmiana współczynnika czasu nadawania (limit duty cycle)

{badges: v1.0.0, deprecated}

Od firmware v1.15.0 zamiast tego polecenia używaj [`get/set dutycycle`](#podglad-lub-zmiana-limitu-cyklu-pracy-duty-cycle).

```mccli
get af
set af <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Współczynnik czasu nadawania (0-9) |

**Domyślnie:** `1.0`

Po każdej transmisji repeater wymusza okres ciszy w przybliżeniu równy czasowi nadawania na antenie pomnożonemu przez tę wartość. Daje to długoterminowy duty cycle w przybliżeniu równy 1 podzielonemu przez (1 plus ta wartość):

| Wartość `af` | Przybliżony duty cycle |
|--------------|------------------------|
| `1` | 50% |
| `2` | 33% |
| `3` | 25% |
| `9` | 10% |

> Dobierz limit do konkretnego pasma i lokalnych przepisów.

---

#### Podgląd lub zmiana lokalnego progu zakłóceń

{badges: v1.7.0}

```mccli
get int.thresh
set int.thresh <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Wartość progu zakłóceń |

**Domyślnie:** `0.0`

---

#### Włączenie lub wyłączenie sprzętowego wykrywania aktywności kanału (CAD)

{badges: v1.17.0}

```mccli
get cad
set cad <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

**Domyślnie:** `off`

Przed nadawaniem radio sprawdza, czy kanał jest zajęty. Jeśli wykryje aktywność, odkłada transmisję. CAD działa niezależnie od `int.thresh`: można włączyć jedną z tych funkcji, obie albo żadną.

---

#### Podgląd lub zmiana interwału resetu AGC

{badges: v1.7.1}

```mccli
get agc.reset.interval
set agc.reset.interval <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Interwał w sekundach, od 0 do 1020. Wartość jest zaokrąglana w dół do wielokrotności 4, np. 17 do 16. Wartość `0` wyłącza resetowanie AGC. |

**Domyślnie:** `0.0`

---

#### Włączenie lub wyłączenie obsługi Multi-Acks

{badges: v1.7.4}

```mccli
get multi.acks
set multi.acks <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `0` (wyłącz) lub `1` (włącz) |

**Domyślnie:** `0`

---

#### Podgląd lub zmiana interwału advertu do wszystkich

{badges: v1.4.1}

```mccli
get flood.advert.interval
set flood.advert.interval <hours>
```

| Parametr | Opis |
|----------|------|
| `hours` | Interwał od 3 do 168 godzin; `0` wyłącza automatyczne adverty do wszystkich |

**Domyślnie:** `47` godzin (repeater i room serwer), `0`, czyli wyłączone (czujnik)

---

#### Podgląd lub zmiana interwału advertu 0-hop

{badges: v1.0.0}

```mccli
get advert.interval
set advert.interval <minutes>
```

| Parametr | Opis |
|----------|------|
| `minutes` | Interwał od 60 do 240 minut, zaokrąglany w dół do wielokrotności 2, np. 61 do 60; `0` wyłącza automatyczne adverty 0-hop |

**Domyślnie:** `2` minuty na urządzeniu z ustawieniami fabrycznymi, a po zapisaniu konfiguracji `0` (wyłączone).

Zapis dowolnego ustawienia zeruje interwał krótszy niż wymagane minimum 60 minut. Aby zachować automatyczne adverty 0-hop, ustaw wartość od 60 do 240.

---

#### Ograniczenie liczby hopów dla wiadomości flood

{badges: v1.3.0}

```mccli
get flood.max
set flood.max <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Maksymalna liczba hopów flood (0-64) |

**Domyślnie:** `64`

---

#### Ograniczenie liczby hopów dla wiadomości flood bez przypisanego regionu (unscoped)

{badges: v1.16.0}

```mccli
get flood.max.unscoped
set flood.max.unscoped <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Maksymalna liczba hopów flood (0-64) dla pakietu bez przypisanego regionu |

**Domyślnie:** `64` - wartość `0xFF` oznacza brak osobnego ustawienia; używana jest wtedy wartość `flood.max`.

Zamiast `region denyf *` można ustawić niski limit `flood.max.unscoped`, np. `3`. Pozwala to przekazywać lokalne wiadomości bez przypisanego regionu, a jednocześnie ogranicza napływ takiego ruchu z odległych węzłów.

---

#### Ograniczenie liczby hopów dla advertów do wszystkich

{badges: v1.16.0}

```mccli
get flood.max.advert
set flood.max.advert <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Maksymalna liczba hopów flood (0-64) dla pakietu advertu |

**Domyślnie:** `8`

---

### ACL

#### Dodanie, aktualizacja lub usunięcie uprawnień dla companiona

{badges: v1.9.0}

```mccli
setperm <pubkey> <permissions>
```

| Parametr | Opis |
|----------|------|
| `pubkey` | Klucz publiczny companiona |
| `permissions` | `0` - gość, `1` - tylko do odczytu, `2` - odczyt i zapis, `3` - administrator |

Aby usunąć zapisane uprawnienia, podaj `0`. Samo pominięcie argumentu nie jest poprawną składnią polecenia.

Czujnik obsługuje to polecenie od v1.7.3.

---

#### Podgląd aktualnej listy ACL

{badges: v1.9.0, serial}

```mccli
get acl
```

Czujnik obsługuje to polecenie od v1.7.3.

---

#### Podgląd lub zmiana flagi „tylko do odczytu” tego room serwera

{badges: v1.4.1}

```mccli
get allow.read.only
set allow.read.only <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` (włącz) lub `off` (wyłącz) |

**Domyślnie:** `off`

---

### Zarządzanie regionami (v1.10.+)

Plakietki w tym dziale dotyczą repeatera. Room serwer i czujnik obsługują polecenia `region` od v1.15.0.

#### Zbiorcze wczytywanie list regionów

{badges: v1.10.0}

```mccli
region load
```

Po uruchomieniu polecenia wpisuj regiony w kolejnych liniach. Pierwszy poziom wymaga jednej spacji na początku linii, kolejne poziomy odpowiednio dwóch, trzech itd., do siedmiu spacji. Dodaj `F` po nazwie, aby zezwolić nowemu regionowi na flood. Pusta linia kończy import.

Import zastępuje listę regionów. Dla regionów o istniejących nazwach zachowywane są wcześniejsze identyfikatory i flagi. Pracuj przez konsolę lokalną; do zmian zdalnych używaj `region put`, `region def`, `region allowf` i `region denyf`.

---

#### Zapisanie wszelkich zmian w regionach dokonanych od restartu

{badges: v1.10.0}

```mccli
region save
```

---

#### Zezwolenie na region

{badges: v1.10.0}

```mccli
region allowf <name>
```

| Parametr | Opis |
|----------|------|
| `name` | Nazwa regionu (lub `*` dla wildcard) |

Ustawienie na wildcard `*` zezwala na pakiety bez kodów transportu regionu.

---

#### Zablokowanie regionu

{badges: v1.10.0}

```mccli
region denyf <name>
```

| Parametr | Opis |
|----------|------|
| `name` | Nazwa regionu (lub `*` dla wildcard) |

Ustawienie na wildcard `*` odrzuca pakiety bez kodów transportu regionu.

---

#### Pokazanie informacji o regionie

{badges: v1.10.0}

```mccli
region get <name>
```

| Parametr | Opis |
|----------|------|
| `name` | Nazwa regionu (lub `*` dla wildcard) |

---

#### Podgląd lub zmiana regionu macierzystego (home) tego węzła

{badges: v1.10.0}

```mccli
region home
region home <name>
```

| Parametr | Opis |
|----------|------|
| `name` | Nazwa regionu |

---

#### Podgląd lub zmiana domyślnego regionu zasięgu (scope) tego węzła

{badges: v1.15.0}

```mccli
region default
region default <name>
region default <null>
```

| Parametr | Opis |
|----------|------|
| `name` | Nazwa regionu |
| `<null>` | Wpisane dosłownie czyści ustawienie |

---

#### Utworzenie nowego regionu

{badges: v1.10.0}

```mccli
region put <name> [parent_name]
```

| Parametr | Opis |
|----------|------|
| `name` | Nazwa regionu |
| `parent_name` | Nazwa regionu nadrzędnego (opcjonalna, domyślnie wildcard) |

---

#### Zdefiniowanie hierarchii regionów (jedna linia)

{badges: v1.16.0}

```mccli
region def <token> [<token> ...]
```

Tokeny oddzielaj spacjami. **Kursor** wskazuje region, do którego dodawane są kolejne regiony podrzędne. Początkowo wskazuje korzeń `*`.

- **`name`** - tworzy `name` jako dziecko bieżącego kursora (odpowiednik `region put name` z kursorem jako rodzicem), a kursor przenosi się na `name`.
- **`name|jump`** *(lub `name,jump`)* - tworzy `name` jako dziecko bieżącego kursora, a następnie przenosi kursor na `jump` (musi on już istnieć na węźle albo zostać utworzony wcześniej w tym samym poleceniu). `jump` **nie** jest rodzicem `name` - użyj tej formy, aby cofnąć kursor wyżej i rozpocząć inną gałąź.

**Zachowanie:** nowe regiony domyślnie zezwalają na flood, tak jak przy `region put`. Polecenie zwraca drzewo regionów w formacie używanym przez `region`. Sprawdź wynik, a następnie zapisz zmiany poleceniem `region save`. W razie błędu otrzymasz `Err - ...`. Zmiany wykonane przed błędem pozostają na urządzeniu.

**Istniejące regiony:** `region def` zachowuje obecne drzewo. Jeśli region o danej nazwie już istnieje, przenosi go pod region wskazywany przez kursor. W przeciwnym razie tworzy nowy region. Niepotrzebne wpisy usuń poleceniem `region remove`.

**Limity:** repeater przez port szeregowy akceptuje jedną linię do **160 znaków**. Dla większych drzew podziel na wiele poleceń `region def`; kursor resetuje się do `*` między poleceniami, więc rozpocznij kolejne polecenie od `child|ancestor`, aby ustawić go ponownie. Każdy token dzieli się co najwyżej raz na znaku `|` - `region def a|b|c|d` nie jest skrótem płaskiej listy; patrz przykład płaskiej listy poniżej.

**Przykład - łańcuch liniowy** (każdy token staje się dzieckiem poprzedniego):
```mccli
region def a b c d e
region save
```

**Przykład - rozgałęzione drzewo** (odpowiednik `region put a`, `region put b a`, `region put c b`, `region put d c`, `region put e b`, `region put f e`):
```mccli
region def a b c d|b e f
region save
```

**Przykład - błąd i stan częściowy:**
```mccli
region def a b c|nope d
```
Odpowiedź to `Err - unknown jump: nope`. `a`, `b` i `c` zostały umieszczone przed błędem; `d` nie. Uruchom `region`, aby sprawdzić stan, a następnie uruchom ponownie z poprawionym `jump` lub napraw za pomocą `region remove` / `region put`.

**Przykład - płaska lista** (każdy region jako dziecko `*`). Użyj `|*` po każdym tokenie, aby cofnąć kursor do korzenia przed kolejnym tokenem:
```mccli
region def a|* b|* c|* d|* e|* f
region save
```

---

#### Usunięcie regionu

{badges: v1.10.0}

```mccli
region remove <name>
```

| Parametr | Opis |
|----------|------|
| `name` | Nazwa regionu |

Przed usunięciem regionu należy usunąć wszystkie jego regiony podrzędne.

---

#### Podgląd wszystkich regionów

{badges: v1.12.0}

```mccli
region list <filter>
```

| Parametr | Opis |
|----------|------|
| `filter` | `allowed` lub `denied` |

---

#### Zrzut wszystkich zdefiniowanych regionów i uprawnień flood

{badges: v1.10.0}

```mccli
region
```

W firmware starszym niż 1.12.0 działa tylko przez port szeregowy.

---

### Przykłady regionów

**Import jednego regionu przez lokalną konsolę**

Pierwszy znak linii z nazwą regionu to spacja. Pusta linia kończy import; następne polecenie zapisuje wynik.

```mccli
region load
 #Europe F

region save
```

**Dodanie hierarchii bez importu**

`region def` nie wymaga interaktywnego wprowadzania. Poniższe polecenie tworzy `#UK` i `#France` jako regiony podrzędne `#Europe`. Każdy utworzony region zezwala na flood.

```mccli
region def #Europe #UK|#Europe #France
region save
```

**Ruch bez przypisanego regionu**

`*` dotyczy pakietów bez kodów transportu regionu. Nie oznacza automatycznego zezwolenia dla wszystkich nazwanych regionów.

```mccli
region allowf *
region save
```

Aby zablokować taki ruch, użyj `region denyf *`. Flagi regionów nazwanych ustawiaj oddzielnie; samo zagnieżdżenie nie powoduje dziedziczenia zezwolenia na flood.

### GPS (gdy obsługa GPS jest wkompilowana)

#### Podgląd stanu GPS <span id="podglad-lub-zmiana-stanu-gps"></span>

{badges: v1.10.0}

```mccli
gps
```

Polecenie pokazuje ustawiony stan GPS, aktywność odbiornika, tryb pracy oraz informacje o ostatniej ustalonej pozycji, w tym liczbę satelitów i czas od jej uzyskania. W trybie okresowym `waiting` oznacza, że odbiornik jest wyłączony między próbami, a ostatnia pozycja pozostaje dostępna. `off(hw)` oznacza, że sprzętowy przełącznik GPS jest wyłączony.

---

#### Zmiana stanu GPS

{badges: v1.10.0}

```mccli
gps <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

**Domyślnie:** `off`

---

#### Podgląd lub zmiana okresu ustalania pozycji GPS

{badges: v1.19.0}

```mccli
gps period
gps period <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Okres między próbami lub `0` dla ciągłego śledzenia. Przyrostki `s`, `m`, `h` i `d` oznaczają odpowiednio sekundy, minuty, godziny i dni. Bez przyrostka wartość jest podawana w sekundach. |

W trybie okresowym odbiornik kończy próbę po uzyskaniu prawidłowej pozycji i wznawia pracę po ustawionym okresie. Bez pozycji próba kończy się po 5 minutach (`GPS_PERIODIC_ACQUISITION_TIMEOUT_MS`). Do pierwszej prawidłowej pozycji od uruchomienia obowiązuje limit z `gps firstfix`.

---

#### Podgląd lub zmiana limitu czasu na pierwszą pozycję GPS

{badges: v1.19.0}

```mccli
gps firstfix
gps firstfix <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Czas do `1d` lub `0` bez limitu. Dostępne przyrostki to `s`, `m`, `h` i `d`. Bez przyrostka wartość jest podawana w sekundach. |

**Domyślnie:** `1h` (`GPS_FIRST_FIX_TIMEOUT_MS`)

Limit obowiązuje w trybie okresowym do pierwszej prawidłowej pozycji od uruchomienia. Zimny start przy słabej widoczności nieba może potrwać znacznie dłużej niż zwykłe 5 minut. Po upływie limitu GPS usypia na ustawiony okres i ponawia próbę. Wartość jest zapisywana razem z ustawieniami GPS.

---

#### Podgląd ostatniej pozycji GPS

{badges: v1.19.0}

```mccli
gps fix
```

| Odpowiedź | Znaczenie |
|-----------|-----------|
| `> Fix (n sat): <lat>, <lon>` | Odbiornik ma aktualną pozycję. |
| `> Fix <age> ago (n sat)[, acq <time>]: <lat>, <lon>` | Ostatnia prawidłowa pozycja. Pole `acq` pojawia się tylko podczas pracy odbiornika i wskazuje, od jak dawna trwa bieżąca próba. |
| `> No fix[, acq <time>]` | Od uruchomienia węzła nie ustalono prawidłowej pozycji. |

Czas jest podawany z przyrostkiem `s`, `m` lub `h`.

---

#### Synchronizacja zegara tego węzła z czasem GPS

{badges: v1.10.0}

```mccli
gps sync
```

---

#### Ustalenie pozycji GPS na żądanie

{badges: v1.19.0}

```mccli
gps once
gps once -s
```

| Parametr | Opis |
|----------|------|
| `-s` | Dodatkowo synchronizuje zegar węzła z czasem GPS, tak jak `gps sync` |

Polecenie natychmiast rozpoczyna próbę ustalenia pozycji. Jeśli GPS był wyłączony, odbiornik włącza się na czas próby i wyłącza po uzyskaniu prawidłowej pozycji.

| Odpowiedź | Znaczenie |
|-----------|-----------|
| `OK - turning on and acquiring` | GPS był wyłączony. |
| `OK - waking gps` | Odbiornik był uśpiony w trybie okresowym. |
| `OK - gps already on` | Odbiornik już pracował. |
| `Error, gps hw switch off` | Sprzętowy przełącznik GPS jest wyłączony. |
| `Error, gps once not supported` | Odbiornik nie obsługuje tego polecenia. |

---

#### Statystyki czasu do pierwszej pozycji GPS

{badges: v1.19.0}

```mccli
gps fix_stats
```

**Format odpowiedzi:** `> ttf:<last>/<max> ok:<n> miss:<n>`

`ttf` podaje ostatni i najdłuższy czas od włączenia odbiornika do uzyskania prawidłowej pozycji. `ok` i `miss` oznaczają liczbę kolejnych uruchomień odbiornika odpowiednio z pozycją i bez niej.

---

#### Diagnostyka GPS

{badges: v1.18.0}

```mccli
gps diag
```

---

#### Ochrona przed fałszowaniem sygnału GPS (kompilacja z `GPS_GUARD`)

{badges: v1.19.0}

```mccli
gps guard
gps guard on
gps guard off
gps guard accept
gps fence
gps fence <meters>
gps ref
```

| Polecenie | Działanie |
|-----------|-----------|
| `gps guard` | Pokazuje stan ochrony. Przykładowe odpowiedzi opisano poniżej. |
| `gps guard on`, `gps guard off` | Włącza lub wyłącza ochronę. Wartość jest zapisywana, domyślnie `on`. Po wyłączeniu węzeł akceptuje każdy odczyt pozycji i czasu GPS, a `gps guard` pokazuje `off`. |
| `gps guard accept` | Podczas aktywnego alertu potwierdza czas GPS i ustawia według niego zegar. |
| `gps fence`, `gps fence <meters>` | Odczytuje lub ustawia promień wokół skonfigurowanych `lat` i `lon`. `0` wyłącza ograniczenie. Domyślna wartość to `GPS_GUARD_FENCE_M` (1000 m). Ustawiona wartość jest zapisywana. |
| `gps ref` | Pokazuje pozycję odniesienia ustawianą przez `set lat`, `set lon` i `gps setloc`. |

Przykładowe odpowiedzi `gps guard` to `> ok 7sat time ok +1s`, `> rej region time rej nofix` i `> ok 7sat time wait`. Ostatnia oznacza, że kontrola się powiodła, ale bieżący zaufany odczyt jest niedostępny, np. podczas uśpienia. `... ALERT gps-clk +3600s 75m` oznacza, że różnica między czasem z zaufanego odczytu a zegarem utrzymuje się przez `GPS_GUARD_ALERT_MIN` minut.

Ochrona obejmuje szeregowe odbiorniki NMEA (`MicroNMEALocationProvider`). Odczyt staje się ostatnią pozycją używaną przez węzeł, telemetrię i adverty dopiero po spełnieniu wszystkich warunków:

- Co najmniej `GPS_GUARD_MIN_SATS` satelitów i HDOP ≤ `GPS_GUARD_MAX_HDOP10`/10.
- Pozycja mieści się w opcjonalnym obszarze ustawionym przy kompilacji (`GPS_GUARD_LAT_MIN/MAX`, `GPS_GUARD_LON_MIN/MAX`) oraz w promieniu od ustawionych współrzędnych `lat` i `lon`, jeśli włączono to ograniczenie.
- Zmiana pozycji nie przekracza prędkości `GPS_GUARD_MAX_SPEED_KMH`.
- `GPS_GUARD_STABLE_FIXES` kolejnych odczytów potwierdza pozycję.

Zegar przyjmuje czas z GPS tylko przy aktualnej zweryfikowanej pozycji i tylko wtedy, gdy czas nie jest wcześniejszy niż data kompilacji firmware. Gdy zegar wskazuje datę między datą kompilacji a upływem 10 lat od niej, różnica przy pierwszej synchronizacji musi mieścić się w granicy `GPS_GUARD_TIME_MAX_STEP` sekund. Przy kolejnych synchronizacjach stosowany jest limit dryfu zegara (`GPS_GUARD_TIME_DRIFT_BASE` s + `GPS_GUARD_TIME_DRIFT_PPM`). Ręczne ustawienie zegara (`time`, `clock sync`) resetuje punkt odniesienia. Jeśli zegar wskazuje datę poza tym przedziałem, koryguje go pierwszy zaufany odczyt.

---

#### Ustawienie lokalizacji tego węzła na podstawie współrzędnych GPS

{badges: v1.10.0}

```mccli
gps setloc
```

---

#### Podgląd lub zmiana polityki advertu GPS

{badges: v1.19.0}

```mccli
get advert.loc
set advert.loc <policy>
```

| Wartość `policy` | Znaczenie |
|------------------|-----------|
| `none` | Nie dołączaj lokalizacji do advertów |
| `share` | Udostępniaj lokalizację GPS (z SensorManager) |
| `prefs` | Lokalizacja przechowywana w ustawieniach `lat` i `lon` węzła, która może różnić się od pozycji GPS |

**Domyślnie:** `prefs`

Starsze polecenia `gps advert` i `gps advert <policy>` (od v1.10.0) zachowano dla zgodności. Są dostępne tylko na urządzeniu z podłączonym GPS.

---

### Czujniki (gdy obsługa czujników jest wkompilowana)

#### Podgląd listy czujników tego węzła

{badges: v1.10.0}

```mccli
sensor list [start]
```

| Parametr | Opis |
|----------|------|
| `start` | Opcjonalny indeks początkowy (domyślnie 0) |

**Format odpowiedzi:** najpierw liczba zmiennych (`<n> vars`), następnie linie `<var_name>=<value>`. Jeśli wynik się nie mieści, kończy się wpisem `... next:<index>`. Podaj ten indeks w następnym `sensor list`, aby kontynuować.

---

#### Podgląd lub zmiana wartości czujnika

{badges: v1.10.0}

```mccli
sensor get <key>
sensor set <key> <value>
```

| Parametr | Opis |
|----------|------|
| `key` | Nazwa ustawienia czujnika |
| `value` | Wartość do ustawienia dla czujnika |

---

### Bridge (gdy obsługa bridge jest wkompilowana)

#### Podgląd wkompilowanego typu bridge

{badges: v1.10.0}

```mccli
get bridge.type
```

---

#### Podgląd lub zmiana flagi włączenia bridge

{badges: v1.10.0}

```mccli
get bridge.enabled
set bridge.enabled <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

**Domyślnie:** `off`

---

#### Dodanie opóźnienia do pakietów trasowanych przez ten bridge

{badges: v1.10.0}

```mccli
get bridge.delay
set bridge.delay <ms>
```

| Parametr | Opis |
|----------|------|
| `ms` | Opóźnienie w milisekundach (0-10000) |

**Domyślnie:** `500`

---

#### Podgląd lub zmiana źródła pakietów mostkowanych do interfejsu zewnętrznego

{badges: v1.10.0}

```mccli
get bridge.source
set bridge.source <source>
```

| Wartość `source` | Odpowiedź `get` | Znaczenie |
|------------------|-----------------|-----------|
| `rx` | `logRx` | Mostkuje odebrane pakiety |
| `tx` | `logTx` | Mostkuje wysłane pakiety |

**Domyślnie:** `tx`

---

#### Podgląd lub zmiana prędkości bridge (tylko RS-232)

{badges: v1.10.0}

```mccli
get bridge.baud
set bridge.baud <rate>
```

| Parametr | Opis |
|----------|------|
| `rate` | Prędkość transmisji od 9600 do wartości `BRIDGE_MAX_BAUD` z kompilacji. Wybierz prędkość obsługiwaną przez oba urządzenia. |

**Domyślnie:** `115200`

---

#### Podgląd lub zmiana kanału używanego do mostkowania (tylko ESPNow)

{badges: v1.10.0}

```mccli
get bridge.channel
set bridge.channel <channel>
```

| Parametr | Opis |
|----------|------|
| `channel` | Numer kanału (1-14) |

---

#### Ustawienie sekretu ESP-Now

{badges: v1.10.0}

```mccli
get bridge.secret
set bridge.secret <secret>
```

| Parametr | Opis |
|----------|------|
| `secret` | Sekret bridge ESP-NOW, do 15 znaków |

**Domyślnie:** zależy od płytki

---

#### Podgląd lub zmiana mocy nadawania bridge (tylko nRF52)

{badges: dev}

```mccli
get bridge.txpower
set bridge.txpower <dbm>
```

| Parametr | Opis |
|----------|------|
| `dbm` | Moc nadawania w dBm (od -20 do 8 na nRF52840). Wartość jest zaokrąglana w dół do poziomu obsługiwanego przez radio: 8, 7, 6, 5, 4, 3, 2, 0, -4, -8, -12, -16 lub -20. Odpowiedź podaje faktycznie ustawioną moc. |

**Domyślnie:** `4`

Bridge nRF52 używa własnego protokołu 2,4 GHz wzorowanego na ESP-NOW, ale nie połączy się z bridge ESP-NOW. Wymaga podłączonej anteny 2,4 GHz (BLE) i nie działa, gdy BLE jest aktywne. Rozpoczęcie aktualizacji OTA zatrzymuje bridge.

---

#### Podgląd wersji bootloadera (tylko nRF52)

{badges: v1.14.0}

```mccli
get bootloader.ver
```

---

#### Podgląd obsługi zarządzania zasilaniem

{badges: v1.12.0}

```mccli
get pwrmgt.support
```

---

#### Podgląd aktualnego źródła zasilania

{badges: v1.12.0}

```mccli
get pwrmgt.source
```

Zwraca błąd na płytkach bez obsługi zarządzania zasilaniem.

---

#### Podgląd powodów resetu i wyłączenia

{badges: v1.12.0}

```mccli
get pwrmgt.bootreason
```

Działa także na płytkach bez obsługi zarządzania zasilaniem. Jeśli płytka nie udostępnia danej przyczyny, odpowiedź zawiera `Not available`. Na ESP32 dostępna jest przyczyna resetu, a przyczyna wyłączenia ma wartość `Not available`.

---

#### Podgląd napięcia przy starcie

{badges: v1.12.0}

```mccli
get pwrmgt.bootmv
```

Zwraca błąd na płytkach bez obsługi zarządzania zasilaniem.

---

### Ethernet (gdy obsługa Ethernetu jest wkompilowana)

Obsługa Ethernetu jest dostępna na płytkach RAK4631 z modułem RAK13800 (W5100S) Ethernet. Aby włączyć tę funkcję, użyj wariantów firmware `_ethernet` (np. `RAK_4631_repeater_ethernet`).

---

#### Podgląd statusu połączenia Ethernet

{badges: v1.17.0}

```mccli
eth.status
```

| Odpowiedź | Znaczenie |
|-----------|-----------|
| `ETH: <ip>:<port>` | Połączono (np. `ETH: 192.168.1.50:23`) |
| `ETH: not connected` | Ethernet nie jest aktywny |

- Dostępne tylko na firmware repeatera i room serwera. Firmware companion radio ethernet nie udostępnia CLI.
- Interfejs Ethernet automatycznie uzyskuje adres IP przez DHCP przy starcie.
- Serwer TCP nasłuchuje na porcie 23 (domyślnie) dla połączeń CLI.
- Połącz się dowolnym klientem TCP (np. `nc`, PuTTY), aby uzyskać dostęp do tego samego CLI co przez port szeregowy.

---
