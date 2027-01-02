---
title: CLI companiona
description: Polecenia CLI companiona MeshCore do konfiguracji radia, GPS, BLE, Wi-Fi i interfejsu urządzenia.
sourceUrl: https://docs.meshcore.io/companion_cli
createdAt: 3.12.2026
updatedAt: 2.01.2027
---

# CLI companiona

Od wersji 1.18.0 firmware companiona udostępnia wiersz poleceń dostępny lokalnie przez [protokół komunikacji z companionem](./companion_protocol.md) oraz zdalnie przez sieć MeshCore. Polecenia dla repeaterów, room serwerów i czujników opisuje strona [Polecenia CLI](./cli_commands.md).

W aplikacji MeshCore od wersji 1.50.0 lokalny **Wiersz poleceń** znajdziesz na ekranie ustawień. Dla zdalnego companiona otwórz szczegóły jego kontaktu, a następnie **Dodatkowe narzędzia** i **Wiersz poleceń**. Zdalny companion musi wcześniej przyznać Twojemu węzłowi uprawnienie **Zezwól na zdalne CLI**.

Plakietka przy poleceniu podaje pierwsze wydanie firmware companiona, w którym jest ono dostępne w wierszu poleceń.

## Nawigacja

- [Operacyjne](#operacyjne)
- [Konfiguracja](#konfiguracja)
  - [System](#system)
  - [Radio](#radio)
  - [GPS](#gps)
  - [BLE](#ble)
  - [Wi-Fi](#wi-fi)
  - [Interfejs urządzenia](#interfejs-urzadzenia)

## Operacyjne

### Restart węzła

{badges: v1.18.0}

```mccli
reboot
```

Węzeł nie wysyła odpowiedzi.

---

### Wyłączenie węzła

{badges: v1.18.0}

```mccli
poweroff
shutdown
```

Oba polecenia działają tak samo. Węzeł nie wysyła odpowiedzi.

---

## Konfiguracja

### System

#### Podgląd lub zmiana nazwy węzła

{badges: v1.18.0}

```mccli
get name
set name <name>
```

| Parametr | Opis |
|----------|------|
| `name` | Nazwa węzła |

**Domyślnie:** zależy od płytki

**Ustawiane flagą kompilacji:** `ADVERT_NAME`

Nazwa w advercie może zajmować do 23 bajtów, jeśli advert zawiera lokalizację, lub do 31 bajtów bez lokalizacji. Emoji i inne znaki Unicode mogą zajmować więcej niż jeden bajt. W razie przekroczenia limitu firmware skraca nazwę na granicy punktu kodowego UTF-8.

---

#### Podgląd wersji firmware

{badges: v1.18.0}

```mccli
ver
```

---

#### Pokazanie nazwy sprzętu

{badges: v1.18.0}

```mccli
board
```

---

#### Podgląd lub zmiana strefy czasowej

{badges: v1.18.0}

```mccli
get tz.offset
set tz.offset <offset>
```

| Parametr | Opis |
|----------|------|
| `offset` | Przesunięcie względem UTC w godzinach, od -12 do 14. Można podać wartość ułamkową. |

---

#### Precyzyjne dostrojenie odczytu baterii

{badges: v1.19.0}

```mccli
get adc.multiplier
set adc.multiplier <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Mnożnik ADC (0.0-10.0) |

**Domyślnie:** `0.0` (wartość zdefiniowana przez płytkę)

Polecenie działa tak samo jak w repeaterach i służy do kalibracji płytek, w których rezystory dzielnika napięcia baterii mogą mieć różne wartości, np. DIY ProMicro lub Faketec. Jeśli płytka nie obsługuje tego ustawienia, polecenie zwraca `Error: unsupported`.

---

#### Podgląd lub zmiana stanu brzęczyka

{badges: v1.19.0}

```mccli
get buzzer
set buzzer <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

**Domyślnie:** `on`

Polecenie jest dostępne na płytkach z brzęczykiem (`PIN_BUZZER`) i zmienia to samo ustawienie co przełącznik brzęczyka w interfejsie urządzenia.

---

### Radio

Parametry radiowe są wspólne dla wszystkich ról. Obsługuje je `CommonRadioPrefs`.

#### Podgląd lub zmiana parametrów radiowych

{badges: v1.18.0}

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

**Ustawiane flagami kompilacji:** `LORA_FREQ`, `LORA_BW`, `LORA_SF`, `LORA_CR`

Zmiana wymaga restartu.

---

#### Podgląd lub zmiana mocy nadawania

{badges: v1.18.0}

```mccli
get tx
set tx <dbm>
```

| Parametr | Opis |
|----------|------|
| `dbm` | Ustawienie mocy układu LoRa w dBm. Obsługiwany zakres i rzeczywista moc wyjściowa zależą od układu, płytki i ewentualnego dodatkowego wzmacniacza. |

**Domyślnie:** zależy od płytki

**Ustawiane flagą kompilacji:** `LORA_TX_POWER`

> Właściwą wartość sprawdź w instrukcji urządzenia. **Ustawienie zbyt wysokiej wartości może naruszać lokalne przepisy.**

---

#### Podgląd lub zmiana częstotliwości

{badges: v1.18.0}

```mccli
get freq
```

**Domyślnie:** `869.618`

Do zmiany częstotliwości użyj [`set radio <freq>,<bw>,<sf>,<cr>`](#podglad-lub-zmiana-parametrow-radiowych) i uruchom węzeł ponownie. W oryginale wymieniono też `set freq <frequency>`, którego firmware companiona nie obsługuje.

---

#### Podgląd lub zmiana trybu podbitego wzmocnienia odbioru (SX12xx i LR1110)

{badges: v1.18.0}

```mccli
get radio.rxgain
set radio.rxgain <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

**Domyślnie:** `on`

---

#### Podgląd lub zmiana wzmocnienia toru odbiorczego LoRa FEM

{badges: v1.18.0}

```mccli
get radio.fem.rxgain
set radio.fem.rxgain <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

Polecenie steruje zewnętrznym wzmacniaczem LNA toru odbiorczego LoRa FEM na płytkach, które to umożliwiają. Ustawienie działa niezależnie od `radio.rxgain`, które steruje wzmocnieniem odbioru w samym układzie radiowym.

---

#### Podgląd lub zmiana wzmocnienia toru nadawczego LoRa FEM

{badges: v1.18.0}

```mccli
get radio.fem.txgain
set radio.fem.txgain <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

Polecenie steruje zewnętrznym wzmocnieniem nadawania w module LoRa FEM na płytkach, które to umożliwiają. Na Station G3 zdejmij zworkę PA PL1, aby włączyć sterowanie programowe. `on` wybiera stan wysoki (zwarty), a `off` stan niski (rozwarty). Zworka PA PL2 określa, czy przełączanie odbywa się między poziomami mocy 1 i 3, czy 2 i 4. Dobierz poziom i moc nadawania SX1262 do lokalnych limitów radiowych i wymagań zasilania Station G3.

Firmware zapisuje ustawienie od razu. Na Station G3 stosuje je na początku następnego nadawania, aby nie zmieniać napięcia zasilania PA w trakcie transmisji. Do tego czasu `get` może zwrócić stan ustawiony w konfiguracji, zanim zastosuje go sprzęt.

---

#### Podgląd lub zmiana limitu duty cycle

{badges: v1.18.0}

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

---

#### Podgląd lub zmiana współczynnika czasu nadawania

{badges: v1.18.0, deprecated}

Zamiast tego polecenia używaj [`get/set dutycycle`](#podglad-lub-zmiana-limitu-duty-cycle).

```mccli
get af
set af <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Współczynnik czasu nadawania (0-9) |

**Domyślnie:** `1.0`

Po każdej transmisji radio czeka przez czas zbliżony do iloczynu czasu nadawania i ustawionego współczynnika. Długoterminowy duty cycle wynosi w przybliżeniu `1 / (1 + value)`:

| Wartość `af` | Przybliżony duty cycle |
|--------------|------------------------|
| `1` | 50% |
| `2` | 33% |
| `3` | 25% |
| `9` | 10% |

> Dobierz limit do pasma i lokalnych przepisów.

---

#### Podgląd lub zmiana lokalnego progu zakłóceń

{badges: v1.18.0}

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

{badges: v1.18.0}

```mccli
get cad
set cad <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

**Domyślnie:** `off`

Po włączeniu radio sprawdza aktywność kanału przed nadawaniem i odkłada transmisję, jeśli kanał jest zajęty. CAD działa niezależnie od `int.thresh`.

---

#### Podgląd lub zmiana interwału resetu AGC

{badges: v1.18.0}

```mccli
get agc.reset.interval
set agc.reset.interval <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Interwał od 0 do 1020 sekund. Firmware zaokrągla wartość w dół do wielokrotności 4 s, np. 17 do 16. Wartość `0` wyłącza resetowanie. |

**Domyślnie:** `0.0`

---

#### Włączenie lub wyłączenie obsługi Multi-Acks

{badges: v1.18.0}

```mccli
get multi.acks
set multi.acks <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `0` (wyłącz) lub `1` (włącz) |

**Domyślnie:** `0`

---

#### Podgląd lub zmiana rozmiaru hasha ścieżki advertu

{badges: v1.18.0}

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

Ta opcja wybiera rozmiar identyfikatorów ścieżki używany w advertach tego węzła. Repeatery od wersji 1.14 przekazują pakiety ze wszystkimi obsługiwanymi rozmiarami hashy niezależnie od tej wartości.

---

#### Podgląd lub zmiana współczynnika opóźnienia retransmisji dla ruchu flood

{badges: v1.18.0}

```mccli
get txdelay
set txdelay <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Współczynnik opóźnienia nadawania (0-2) |

**Domyślnie:** `0.5`

Gdy kilka pobliskich węzłów z funkcją przekazywania odbiera ten sam pakiet flood, każdy przed retransmisją czeka przez losowy czas. Współczynnik określa rozmiar okna losowania. Większe wartości zmniejszają ryzyko kolizji kosztem opóźnienia. `0` wyłącza losowe opóźnienie.

---

#### Podgląd lub zmiana współczynnika opóźnienia retransmisji dla ruchu bezpośredniego

{badges: v1.18.0}

```mccli
get direct.txdelay
set direct.txdelay <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Współczynnik opóźnienia nadawania bezpośredniego (0-2) |

**Domyślnie:** `0.2`

Okno losowego opóźnienia działa jak `txdelay`, lecz dotyczy pakietów trasowanych do konkretnego następnego węzła. W transmisji bezpośredniej mniej węzłów konkuruje o retransmisję tego samego pakietu.

---

#### Podgląd lub zmiana opóźnienia przetwarzania odebranych pakietów (eksperymentalne)

{badges: v1.18.0}

```mccli
get rxdelay
set rxdelay <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Bazowe opóźnienie odbioru (0-20) |

**Domyślnie:** `0.0`

Węzeł z funkcją przekazywania odkłada przetwarzanie pakietów flood odebranych ze słabym sygnałem. Pakiety z silnym sygnałem przetwarza od razu, dzięki czemu trasy o lepszym sygnale mają pierwszeństwo. Jeśli kolejna kopia pakietu nadejdzie przed upływem opóźnienia, węzeł może odrzucić oczekującą kopię jako duplikat i uniknąć zbędnej retransmisji.

---

### GPS

#### Podgląd stanu GPS

{badges: v1.19.0}

```mccli
gps
```

Polecenie pokazuje ustawiony stan GPS, aktywność odbiornika, tryb pracy oraz informacje o ostatniej ustalonej pozycji, w tym liczbę satelitów i czas od jej uzyskania. W trybie okresowym `waiting` oznacza, że odbiornik jest wyłączony między próbami, a ostatnia pozycja pozostaje dostępna. `off(hw)` oznacza, że sprzętowy przełącznik GPS jest wyłączony.

---

#### Zmiana stanu GPS

{badges: v1.19.0}

```mccli
gps <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `on` lub `off` |

---

#### Podgląd lub zmiana okresu ustalania pozycji GPS

{badges: v1.19.0}

```mccli
gps period
gps period <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Okres między próbami lub `0` dla ciągłego śledzenia. Przyrostki `s`, `m`, `h` i `d` oznaczają sekundy, minuty, godziny i dni. Bez przyrostka wartość jest podawana w sekundach. |

W trybie okresowym odbiornik kończy próbę po uzyskaniu prawidłowej pozycji i wznawia pracę po ustawionym okresie. Bez pozycji próba kończy się po 5 minutach. Do pierwszej prawidłowej pozycji od uruchomienia obowiązuje limit z [`gps firstfix`](#podglad-lub-zmiana-limitu-czasu-na-pierwsza-pozycje-gps).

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

Limit obowiązuje w trybie okresowym. Po jego upływie GPS usypia na ustawiony okres i ponawia próbę.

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

#### Synchronizacja zegara z czasem GPS

{badges: v1.19.0}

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

{badges: v1.19.0}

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
| `gps guard` | Pokazuje stan ochrony |
| `gps guard on`, `gps guard off` | Włącza lub wyłącza ochronę. Wartość jest zapisywana, domyślnie `on`. |
| `gps guard accept` | Podczas aktywnego alertu potwierdza czas GPS i ustawia według niego zegar. |
| `gps fence`, `gps fence <meters>` | Odczytuje lub ustawia dozwolony promień wokół pozycji odniesienia. `0` wyłącza ograniczenie. |
| `gps ref` | Pokazuje pozycję odniesienia |

Firmware companiona w wersji 1.19 nie ustawia pozycji odniesienia, więc `gps ref` zwraca `0.000000, 0.000000`, a `gps fence` nie ogranicza pozycji. Pozostałe kontrole działają.

Zasady sprawdzania pozycji i czasu oraz przykładowe odpowiedzi opisuje [strona poleceń CLI](./cli_commands.md#ochrona-przed-falszowaniem-sygnalu-gps-kompilacja-z-gps_guard).

---

### BLE

#### Zmiana kodu PIN BLE

{badges: v1.18.0}

```mccli
set pin <pin>
```

| Parametr | Opis |
|----------|------|
| `pin` | Nowy kod PIN BLE |

**Ustawiane flagą kompilacji:** `BLE_PIN_CODE`

---

#### Podgląd lub zmiana nazwy BLE

{badges: v1.19.0}

```mccli
get ble.name
set ble.name <name>
set ble.name
```

| Parametr | Opis |
|----------|------|
| `name` | Nowa nazwa BLE. Polecenie bez tego parametru przywraca domyślną nazwę. |

Domyślna nazwa to prefiks `MeshCore-` z nazwą węzła. Flaga kompilacji `BLE_NAME_PREFIX` może ustawić inny prefiks. Zmiana zaczyna obowiązywać po restarcie.

---

### Wi-Fi

> Obsługa Wi-Fi w companionach jest jeszcze niedopracowana, głównie po stronie aplikacji MeshCore.

Te polecenia działają tylko w firmware skompilowanym z obsługą Wi-Fi (`ENABLE_WIFI_INTERFACE`).

#### Podgląd statusu i adresu IP

{badges: v1.18.0}

```mccli
get wifi.status
get wifi.ip
```

---

#### Włączenie lub wyłączenie Wi-Fi

{badges: v1.18.0}

```mccli
get wifi.enabled
set wifi.enabled <value>
```

| Parametr | Opis |
|----------|------|
| `value` | `0` (wyłącz) lub `1` (włącz) |

Zmiana zaczyna obowiązywać po restarcie.

---

#### Podgląd lub zmiana nazwy sieci (SSID)

{badges: v1.18.0}

```mccli
get wifi.ssid
set wifi.ssid <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Nazwa sieci Wi-Fi |

Ustaw też hasło poleceniem `set wifi.pwd`, a potem uruchom węzeł ponownie.

---

#### Podgląd lub zmiana hasła Wi-Fi

{badges: v1.18.0}

```mccli
get wifi.pwd
set wifi.pwd <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Hasło sieci Wi-Fi |

Zmiana zaczyna obowiązywać po restarcie.

---

#### Usunięcie konfiguracji Wi-Fi

{badges: v1.18.0}

```mccli
set wifi.clear
```

Usuwa zapisaną nazwę sieci i hasło. Zmiana zaczyna obowiązywać po restarcie.

---

### Interfejs urządzenia

#### Wyświetlanie zegara

{badges: v1.19.0}

```mccli
get ui.show_clock
set ui.show_clock <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `0` (wyłącz) lub `1` (włącz) |

**Domyślnie:** `0` lub wartość flagi kompilacji `UI_SHOW_CLOCK`

---

#### Działanie przycisku GPS

{badges: v1.19.0}

```mccli
get ui.gps_action
set ui.gps_action <action>
```

| Wartość `action` | Działanie |
|------------------|-----------|
| `toggle` lub `0` | Przełącza stan GPS |
| `once`, `trigger` lub `1` | Uruchamia ustalanie pozycji na żądanie, tak jak `gps once` |

**Domyślnie:** `toggle`, a na płytkach ze sprzętowym przełącznikiem GPS `once`

Ustawienie dotyczy ekranów `ui-new`.

---

#### Wyświetlanie nazw na ekranie wykrywania węzłów

{badges: v1.19.0}

```mccli
get ui.nd_name
set ui.nd_name <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `1` wyświetla nazwę, a `0` prefiks klucza publicznego (`pubkey_prefix`) |

**Domyślnie:** `1`

Gdy ekran pokazuje nazwę, może zabraknąć miejsca na obie wartości SNR, przychodzącą i wychodzącą.

---

#### Automatyczne wyłączanie ekranu

{badges: v1.19.0}

```mccli
get ui.auto_off_delay
set ui.auto_off_delay <delay>
```

| Parametr | Opis |
|----------|------|
| `delay` | Opóźnienie w sekundach. `0` pozostawia ekran stale włączony. |

**Domyślnie:** 15 s lub wartość ustawiona flagą kompilacji `AUTO_OFF_MILLIS` (w milisekundach)

Ekran e-ink może zachować obraz po wyłączeniu, zależnie od ustawień `ui.auto_off_blank` i `ui.backlight_delay`. Zachowany obraz przestaje się odświeżać. Ikona uśpienia sygnalizuje ten stan.

---

#### Czas podświetlenia ekranu

{badges: v1.19.0}

```mccli
get ui.backlight_delay
set ui.backlight_delay <delay>
```

| Wartość `delay` | Działanie |
|-----------------|-----------|
| Większa od `0` | Czas podświetlenia w sekundach |
| `0` | Podświetlenie włącza wyłącznie przycisk podświetlenia |
| `-1` | Podświetlenie jest stale włączone |
| `-2` | Podświetlenie jest stale wyłączone |

---

#### Podświetlenie po naciśnięciu klawisza lub odebraniu wiadomości

{badges: v1.19.0}

```mccli
get ui.backlight_on_keys
set ui.backlight_on_keys <state>
get ui.backlight_on_msgs
set ui.backlight_on_msgs <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `0` (wyłącz) lub `1` (włącz) |

**Domyślnie:** `ui.backlight_on_msgs = 0`. Dla `ui.backlight_on_keys` domyślna wartość to `0` na płytkach z przyciskiem podświetlenia, w pozostałych przypadkach `1`.

Przycisk podświetlenia, jeśli jest dostępny, włącza podświetlenie na czas naciśnięcia i przez ustawiony czas po zwolnieniu. Te opcje pozwalają dodatkowo włączyć podświetlenie po naciśnięciu klawisza lub nadejściu wiadomości. Ustawienie `ui.backlight_delay` na `0` wyłącza oba te wyzwalacze.

---

#### Czyszczenie obrazu po wyłączeniu ekranu e-ink

{badges: v1.19.0}

```mccli
get ui.auto_off_blank
set ui.auto_off_blank <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `0` (wyłącz) lub `1` (włącz) |

**Domyślnie:** `0` lub wartość flagi kompilacji `UI_SCREENOFF_BLANK`

Przy wartości `0` ostatni obraz pozostaje widoczny bez dalszego odświeżania, a wskaźnik baterii zastępuje ikona uśpienia. Przy wartości `1` firmware czyści obraz i przełącza kontroler ekranu w stan hibernacji, co może zmniejszać zużycie energii.

---

#### Zachowanie podglądu wiadomości po wyłączeniu ekranu e-ink

{badges: v1.19.0}

```mccli
get ui.auto_off_keep_msgs
set ui.auto_off_keep_msgs <state>
```

| Parametr | Opis |
|----------|------|
| `state` | `0` (wyłącz) lub `1` (włącz) |

**Domyślnie:** `1`

Ustawienie działa tylko przy włączonym `ui.auto_off_blank`. Jeśli w momencie wyłączenia ekranu widać podgląd wiadomości, przy wartości `1` pozostaje on widoczny.

---

#### Maksymalna liczba częściowych odświeżeń ekranu

{badges: v1.19.0}

```mccli
get ui.max_partial
set ui.max_partial <value>
```

| Parametr | Opis |
|----------|------|
| `value` | Maksymalna liczba częściowych odświeżeń przed pełnym odświeżeniem |

**Domyślnie:** `0` (bez częściowego odświeżania) lub wartość flagi kompilacji `EINK_MAX_PARTIAL_REFRESH`

Pełne odświeżenie pomaga usunąć artefakty obrazu. Aby wymusić je ręcznie, naciśnij dwukrotnie przycisk podświetlenia. Jeśli artefakty często wracają, ustaw pełne odświeżenie co `value` częściowych odświeżeń.
