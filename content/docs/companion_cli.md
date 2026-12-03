---
title: CLI companiona
description: Polecenia CLI companiona MeshCore do konfiguracji radia, GPS, BLE, Wi-Fi i interfejsu urządzenia.
sourceUrl: https://docs.meshcore.io/companion_cli
createdAt: 3.12.2026
---

# CLI companiona

Od wersji 1.18.0 firmware companiona udostępnia wiersz poleceń dostępny lokalnie przez [protokół komunikacji z companionem](./companion_protocol.md) oraz zdalnie przez sieć MeshCore. Polecenia dla repeaterów, room serwerów i czujników opisuje strona [Polecenia CLI](./cli_commands.md).

W aplikacji MeshCore od wersji 1.50.0 lokalny **Wiersz poleceń** znajdziesz na ekranie ustawień. Dla zdalnego companiona otwórz szczegóły jego kontaktu, a następnie **Dodatkowe narzędzia** i **Wiersz poleceń**. Zdalny companion musi wcześniej przyznać Twojemu węzłowi uprawnienie **Zezwól na zdalne CLI**.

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
**Użycie:** `reboot`

Węzeł nie wysyła odpowiedzi.

---

### Wyłączenie węzła
**Użycie:** `poweroff` lub `shutdown`

Węzeł nie wysyła odpowiedzi.

---

## Konfiguracja

### System

#### Podgląd lub zmiana nazwy węzła
**Użycie:**
- `get name`
- `set name <name>`

**Parametry:**
- `name`: nazwa węzła

**Ustawiane flagą kompilacji:** `ADVERT_NAME`

**Domyślnie:** zależy od płytki

Nazwa w advercie może zajmować do 23 bajtów, jeśli advert zawiera lokalizację, lub do 31 bajtów bez lokalizacji. Emoji i inne znaki Unicode mogą zajmować więcej niż jeden bajt. W razie przekroczenia limitu firmware skraca nazwę na granicy punktu kodowego UTF-8.

---

#### Podgląd wersji firmware
**Użycie:** `ver`

---

#### Podgląd lub zmiana strefy czasowej
**Użycie:**
- `get tz.offset`
- `set tz.offset <offset>`

**Parametry:**
- `offset`: przesunięcie względem UTC w godzinach. Można podać wartość ułamkową.

---

#### Precyzyjne dostrojenie odczytu baterii
**Użycie:**
- `get adc.multiplier`
- `set adc.multiplier <value>`

**Parametry:**
- `value`: mnożnik ADC (0.0-10.0)

**Domyślnie:** `0.0` (wartość zdefiniowana przez płytkę)

Polecenie działa tak samo jak w repeaterach i służy do kalibracji płytek, w których rezystory dzielnika napięcia baterii mogą mieć różne wartości, np. DIY ProMicro lub Faketec. Jeśli płytka nie obsługuje tego ustawienia, polecenie zwraca `Error: unsupported`.

---

#### Podgląd lub zmiana stanu brzęczyka
**Użycie:**
- `get buzzer`
- `set buzzer <state>`

**Parametry:**
- `state`: `on` lub `off`

**Domyślnie:** `on`

Polecenie jest dostępne na płytkach z brzęczykiem (`PIN_BUZZER`) i zmienia to samo ustawienie co przełącznik brzęczyka w interfejsie urządzenia.

---

### Radio

Parametry radiowe są wspólne dla wszystkich ról. Obsługuje je `CommonRadioPrefs`.

#### Podgląd lub zmiana parametrów radiowych
**Użycie:**
- `get radio`
- `set radio <freq>,<bw>,<sf>,<cr>`

**Parametry:**
- `freq`: częstotliwość w MHz
- `bw`: szerokość pasma w kHz
- `sf`: współczynnik rozpraszania (5-12)
- `cr`: współczynnik kodowania (5-8)

**Ustawiane flagami kompilacji:** `LORA_FREQ`, `LORA_BW`, `LORA_SF`, `LORA_CR`

**Domyślnie:** `869.618,62.5,8,5`

Zmiana wymaga restartu.

---

#### Podgląd lub zmiana mocy nadawania
**Użycie:**
- `get tx`
- `set tx <dbm>`

**Parametry:**
- `dbm`: ustawienie mocy układu LoRa w dBm. Obsługiwany zakres i rzeczywista moc wyjściowa zależą od układu, płytki i ewentualnego dodatkowego wzmacniacza.

**Ustawiane flagą kompilacji:** `LORA_TX_POWER`

**Domyślnie:** zależy od płytki

Właściwą wartość sprawdź w instrukcji urządzenia. **Ustawienie zbyt wysokiej wartości może naruszać lokalne przepisy.**

---

#### Podgląd lub zmiana częstotliwości
**Użycie:**
- `get freq`

**Domyślnie:** `869.618`

Do zmiany częstotliwości użyj [`set radio <freq>,<bw>,<sf>,<cr>`](#podglad-lub-zmiana-parametrow-radiowych) i uruchom węzeł ponownie. W oryginale wymieniono też `set freq <frequency>`, którego ta wersja firmware nie obsługuje.

---

#### Podgląd lub zmiana trybu podbitego wzmocnienia odbioru (SX12xx i LR1110)
**Użycie:**
- `get radio.rxgain`
- `set radio.rxgain <state>`

**Parametry:**
- `state`: `on` lub `off`

**Domyślnie:** `on`

---

#### Podgląd lub zmiana wzmocnienia toru odbiorczego LoRa FEM
**Użycie:**
- `get radio.fem.rxgain`
- `set radio.fem.rxgain <state>`

**Parametry:**
- `state`: `on` lub `off`

Polecenie steruje zewnętrznym wzmacniaczem LNA toru odbiorczego LoRa FEM na płytkach, które to umożliwiają. Ustawienie działa niezależnie od `radio.rxgain`, które steruje wzmocnieniem odbioru w samym układzie radiowym.

---

#### Podgląd lub zmiana wzmocnienia toru nadawczego LoRa FEM
**Użycie:**
- `get radio.fem.txgain`
- `set radio.fem.txgain <state>`

**Parametry:**
- `state`: `on` lub `off`

Polecenie steruje zewnętrznym wzmocnieniem nadawania w module LoRa FEM na płytkach, które to umożliwiają. Na Station G3 zdejmij zworkę PA PL1, aby włączyć sterowanie programowe. `on` wybiera stan wysoki (zwarty), a `off` stan niski (rozwarty). Zworka PA PL2 określa, czy przełączanie odbywa się między poziomami mocy 1 i 3, czy 2 i 4. Dobierz poziom i moc nadawania SX1262 do lokalnych limitów radiowych i wymagań zasilania Station G3.

Firmware zapisuje ustawienie od razu. Na Station G3 stosuje je na początku następnego nadawania, aby nie zmieniać napięcia zasilania PA w trakcie transmisji. Do tego czasu `get` może zwrócić stan ustawiony w konfiguracji, zanim zastosuje go sprzęt.

---

#### Podgląd lub zmiana limitu duty cycle
**Użycie:**
- `get dutycycle`
- `set dutycycle <value>`

**Parametry:**
- `value`: duty cycle w procentach (1-100)

**Domyślnie:** `50%` (odpowiednik współczynnika czasu nadawania 1.0)

**Przykłady:**
- `set dutycycle 100` - brak limitu duty cycle
- `set dutycycle 50` - duty cycle 50% (domyślnie)
- `set dutycycle 10` - duty cycle 10%
- `set dutycycle 1` - duty cycle 1%

> **Uwaga:** dodane w firmware v1.15.0.

---

#### Podgląd lub zmiana współczynnika czasu nadawania
> **Przestarzałe** od firmware v1.15.0. Użyj [`get/set dutycycle`](#podglad-lub-zmiana-limitu-duty-cycle).

**Użycie:**
- `get af`
- `set af <value>`

**Parametry:**
- `value`: współczynnik czasu nadawania (0-9)

**Domyślnie:** `1.0`

Po każdej transmisji radio czeka przez czas zbliżony do iloczynu czasu nadawania i ustawionego współczynnika. Długoterminowy duty cycle wynosi w przybliżeniu `1 / (1 + value)`. Dla `af` równego 1, 2, 3 i 9 daje to odpowiednio około 50%, 33%, 25% i 10%. Dobierz limit do pasma i lokalnych przepisów.

---

#### Podgląd lub zmiana lokalnego progu zakłóceń
**Użycie:**
- `get int.thresh`
- `set int.thresh <value>`

**Parametry:**
- `value`: wartość progu zakłóceń

**Domyślnie:** `0.0`

---

#### Włączenie lub wyłączenie sprzętowego wykrywania aktywności kanału (CAD)
**Użycie:**
- `get cad`
- `set cad <on|off>`

**Domyślnie:** `off`

Po włączeniu radio sprawdza aktywność kanału przed nadawaniem i odkłada transmisję, jeśli kanał jest zajęty. CAD działa niezależnie od `int.thresh`.

---

#### Podgląd lub zmiana interwału resetu AGC
**Użycie:**
- `get agc.reset.interval`
- `set agc.reset.interval <value>`

**Parametry:**
- `value`: interwał od 0 do 1020 sekund. Firmware zaokrągla wartość w dół do wielokrotności 4 s, np. 17 do 16. Wartość `0` wyłącza resetowanie.

**Domyślnie:** `0.0`

---

#### Włączenie lub wyłączenie obsługi Multi-Acks
**Użycie:**
- `get multi.acks`
- `set multi.acks <state>`

**Parametry:**
- `state`: `0` (wyłącz) lub `1` (włącz)

**Domyślnie:** `0`

---

#### Podgląd lub zmiana rozmiaru hasha ścieżki advertu
**Użycie:**
- `get path.hash.mode`
- `set path.hash.mode <value>`

| Wartość | Rozmiar hasha | Liczba unikatowych identyfikatorów | Maksymalna liczba hopów flood |
|---------|---------------|-----------------------------------|-------------------------------|
| `0` | 1 bajt | 256 | 64 |
| `1` | 2 bajty | 65 536 | 32 |
| `2` | 3 bajty | 16 777 216 | 21 |
| `3` | Zarezerwowane | - | - |

**Domyślnie:** `0`

Od firmware 1.14 ta opcja wybiera rozmiar identyfikatorów ścieżki używany w advertach tego węzła. Repeatery od wersji 1.14 przekazują pakiety ze wszystkimi obsługiwanymi rozmiarami hashy niezależnie od tej wartości.

---

#### Podgląd lub zmiana współczynnika opóźnienia retransmisji dla ruchu flood
**Użycie:**
- `get txdelay`
- `set txdelay <value>`

**Parametry:**
- `value`: współczynnik opóźnienia nadawania (0-2)

**Domyślnie:** `0.5`

Gdy kilka pobliskich węzłów z funkcją przekazywania odbiera ten sam pakiet flood, każdy przed retransmisją czeka przez losowy czas. Współczynnik określa rozmiar okna losowania. Większe wartości zmniejszają ryzyko kolizji kosztem opóźnienia. `0` wyłącza losowe opóźnienie.

---

#### Podgląd lub zmiana współczynnika opóźnienia retransmisji dla ruchu bezpośredniego
**Użycie:**
- `get direct.txdelay`
- `set direct.txdelay <value>`

**Parametry:**
- `value`: współczynnik opóźnienia nadawania bezpośredniego (0-2)

**Domyślnie:** `0.2`

Okno losowego opóźnienia działa jak `txdelay`, lecz dotyczy pakietów trasowanych do konkretnego następnego węzła. W transmisji bezpośredniej mniej węzłów konkuruje o retransmisję tego samego pakietu.

---

#### Podgląd lub zmiana opóźnienia przetwarzania odebranych pakietów (eksperymentalne)
**Użycie:**
- `get rxdelay`
- `set rxdelay <value>`

**Parametry:**
- `value`: bazowe opóźnienie odbioru (0-20)

**Domyślnie:** `0.0`

Węzeł z funkcją przekazywania odkłada przetwarzanie pakietów flood odebranych ze słabym sygnałem. Pakiety z silnym sygnałem przetwarza od razu, dzięki czemu trasy o lepszym sygnale mają pierwszeństwo. Jeśli kolejna kopia pakietu nadejdzie przed upływem opóźnienia, węzeł może odrzucić oczekującą kopię jako duplikat i uniknąć zbędnej retransmisji.

---

### GPS

#### Podgląd stanu GPS
**Użycie:** `gps`

Polecenie pokazuje ustawiony stan GPS, aktywność odbiornika, tryb pracy oraz informacje o ostatniej ustalonej pozycji, w tym liczbę satelitów i czas od jej uzyskania. W trybie okresowym `waiting` oznacza, że odbiornik jest wyłączony między próbami, a ostatnia pozycja pozostaje dostępna. `off(hw)` oznacza, że sprzętowy przełącznik GPS jest wyłączony.

---

#### Zmiana stanu GPS
**Użycie:** `gps <state>`

**Parametry:**
- `state`: `on` lub `off`

---

#### Podgląd lub zmiana okresu ustalania pozycji GPS
**Użycie:**
- `gps period`
- `gps period <value>`

**Parametry:**
- `value`: okres między próbami lub `0` dla ciągłego śledzenia. Przyrostki `s`, `m`, `h` i `d` oznaczają sekundy, minuty, godziny i dni. Bez przyrostka wartość jest podawana w sekundach.

W trybie okresowym odbiornik kończy próbę po uzyskaniu prawidłowej pozycji i wznawia pracę po ustawionym okresie. Limit czasu pierwszej próby opisano przy poleceniu [`gps firstfix`](./cli_commands.md#podglad-lub-zmiana-limitu-czasu-na-pierwsza-pozycje-gps).

---

#### Podgląd ostatniej pozycji GPS
**Użycie:** `gps fix`

**Odpowiedź:**
- `> Fix (n sat): <lat>, <lon>` - odbiornik ma aktualną pozycję.
- `> Fix <age> ago (n sat)[, acq <time>]: <lat>, <lon>` - ostatnia prawidłowa pozycja. Pole `acq` pojawia się tylko podczas pracy odbiornika i wskazuje, od jak dawna trwa bieżąca próba.
- `> No fix[, acq <time>]` - od uruchomienia węzła nie ustalono prawidłowej pozycji.

Czas jest podawany z przyrostkiem `s`, `m` lub `h`.

---

#### Synchronizacja zegara z czasem GPS
**Użycie:** `gps sync`

---

#### Ustalenie pozycji GPS na żądanie
**Użycie:**
- `gps once`
- `gps once -s`

**Parametry:**
- `-s`: dodatkowo synchronizuje zegar węzła z czasem GPS, tak jak `gps sync`

Polecenie natychmiast rozpoczyna próbę ustalenia pozycji. Jeśli GPS był wyłączony, odbiornik włącza się na czas próby i wyłącza po uzyskaniu prawidłowej pozycji.

**Odpowiedź:** `OK - turning on and acquiring` (GPS był wyłączony), `OK - waking gps` (odbiornik był uśpiony w trybie okresowym) lub `OK - gps already on`. Polecenie może też zwrócić `Error, gps hw switch off` (wyłączony sprzętowy przełącznik) lub `Error, gps once not supported` (brak obsługi).

---

#### Statystyki czasu do pierwszej pozycji GPS
**Użycie:** `gps fix_stats`

**Odpowiedź:** `> ttf:<last>/<max> ok:<n> miss:<n>`. `ttf` podaje ostatni i najdłuższy czas od włączenia odbiornika do uzyskania prawidłowej pozycji. `ok` i `miss` oznaczają liczbę kolejnych uruchomień odbiornika odpowiednio z pozycją i bez niej.

---

#### Diagnostyka GPS
**Użycie:** `gps diag`

---

### BLE

#### Zmiana kodu PIN BLE
**Użycie:** `set pin <pin>`

**Parametry:**
- `pin`: nowy kod PIN BLE

**Ustawiane flagą kompilacji:** `BLE_PIN_CODE`

---

#### Podgląd lub zmiana nazwy BLE
**Użycie:**
- `get ble.name`
- `set ble.name <name>`
- `set ble.name` (przywraca domyślną nazwę)

**Parametry:**
- `name`: nowa nazwa BLE

Domyślna nazwa to prefiks `MeshCore-` z nazwą węzła. Flaga kompilacji `BLE_NAME_PREFIX` może ustawić inny prefiks. Zmiana zaczyna obowiązywać po restarcie.

---

### Wi-Fi

#### Podgląd statusu i adresu IP
**Użycie:**
- `get wifi.status`
- `get wifi.ip`

---

#### Włączenie lub wyłączenie Wi-Fi
**Użycie:**
- `get wifi.enabled`
- `set wifi.enabled <value>`

**Parametry:**
- `value`: `0` (wyłącz) lub `1` (włącz)

---

#### Podgląd lub zmiana nazwy sieci (SSID)
**Użycie:**
- `get wifi.ssid`
- `set wifi.ssid <value>`

**Parametry:**
- `value`: nazwa sieci Wi-Fi

---

#### Podgląd lub zmiana hasła Wi-Fi
**Użycie:**
- `get wifi.pwd`
- `set wifi.pwd <value>`

**Parametry:**
- `value`: hasło sieci Wi-Fi

---

### Interfejs urządzenia

#### Wyświetlanie zegara
**Użycie:**
- `get ui.show_clock`
- `set ui.show_clock <state>`

**Parametry:**
- `state`: `0` (wyłącz) lub `1` (włącz)

**Domyślnie:** `0` lub wartość flagi kompilacji `UI_SHOW_CLOCK`

---

#### Działanie przycisku GPS
**Użycie:**
- `get ui.gps_action`
- `set ui.gps_action <action>`

**Parametry:**
- `action`: `toggle` lub `0` przełącza stan GPS. `once`, `trigger` lub `1` uruchamia ustalanie pozycji na żądanie, tak jak `gps once`.

**Domyślnie:** `toggle`, a na płytkach ze sprzętowym przełącznikiem GPS `once`

Ustawienie dotyczy ekranów `ui-new`.

---

#### Wyświetlanie nazw na ekranie wykrywania węzłów
**Użycie:**
- `get ui.nd_name`
- `set ui.nd_name <state>`

**Parametry:**
- `state`: `1` wyświetla nazwę, a `0` prefiks klucza publicznego (`pubkey_prefix`)

**Domyślnie:** `1`

Gdy ekran pokazuje nazwę, może zabraknąć miejsca na obie wartości SNR, przychodzącą i wychodzącą.

---

#### Automatyczne wyłączanie ekranu
**Użycie:**
- `get ui.auto_off_delay`
- `set ui.auto_off_delay <delay>`

**Parametry:**
- `delay`: opóźnienie w sekundach. `0` pozostawia ekran stale włączony.

**Domyślnie:** 15 s lub wartość ustawiona flagą kompilacji `AUTO_OFF_MILLIS` (w milisekundach)

Ekran e-ink może zachować obraz po wyłączeniu, zależnie od ustawień `ui.auto_off_blank` i `ui.backlight_delay`. Zachowany obraz przestaje się odświeżać. Ikona uśpienia sygnalizuje ten stan.

---

#### Czas podświetlenia ekranu
**Użycie:**
- `get ui.backlight_delay`
- `set ui.backlight_delay <delay>`

**Parametry:**
- `delay`: czas w sekundach. `0` pozwala włączyć podświetlenie wyłącznie przyciskiem podświetlenia, `-1` pozostawia podświetlenie stale włączone, a `-2` stale wyłączone.

---

#### Podświetlenie po naciśnięciu klawisza lub odebraniu wiadomości
**Użycie:**
- `get ui.backlight_on_keys`
- `set ui.backlight_on_keys <state>`
- `get ui.backlight_on_msgs`
- `set ui.backlight_on_msgs <state>`

**Parametry:**
- `state`: `0` (wyłącz) lub `1` (włącz)

**Domyślnie:** `ui.backlight_on_msgs = 0`. Dla `ui.backlight_on_keys` domyślna wartość to `0` na płytkach z przyciskiem podświetlenia, w pozostałych przypadkach `1`.

Przycisk podświetlenia, jeśli jest dostępny, włącza podświetlenie na czas naciśnięcia i przez ustawiony czas po zwolnieniu. Te opcje pozwalają dodatkowo włączyć podświetlenie po naciśnięciu klawisza lub nadejściu wiadomości. Ustawienie `ui.backlight_delay` na `0` wyłącza oba te wyzwalacze.

---

#### Czyszczenie obrazu po wyłączeniu ekranu e-ink
**Użycie:**
- `get ui.auto_off_blank`
- `set ui.auto_off_blank <state>`

**Parametry:**
- `state`: `0` (wyłącz) lub `1` (włącz)

**Domyślnie:** `0` lub wartość flagi kompilacji `UI_SCREENOFF_BLANK`

Przy wartości `0` ostatni obraz pozostaje widoczny bez dalszego odświeżania, a wskaźnik baterii zastępuje ikona uśpienia. Przy wartości `1` firmware czyści obraz i przełącza kontroler ekranu w stan hibernacji, co może zmniejszać zużycie energii.

---

#### Zachowanie podglądu wiadomości po wyłączeniu ekranu e-ink
**Użycie:**
- `get ui.auto_off_keep_msgs`
- `set ui.auto_off_keep_msgs <state>`

**Parametry:**
- `state`: `0` (wyłącz) lub `1` (włącz)

**Domyślnie:** `1`

Ustawienie działa tylko przy włączonym `ui.auto_off_blank`. Jeśli w momencie wyłączenia ekranu widać podgląd wiadomości, przy wartości `1` pozostaje on widoczny.

---

#### Maksymalna liczba częściowych odświeżeń ekranu
**Użycie:**
- `get ui.max_partial`
- `set ui.max_partial <value>`

**Parametry:**
- `value`: maksymalna liczba częściowych odświeżeń przed pełnym odświeżeniem

**Domyślnie:** `0` (bez częściowego odświeżania) lub wartość flagi kompilacji `EINK_MAX_PARTIAL_REFRESH`

Pełne odświeżenie pomaga usunąć artefakty obrazu. Aby wymusić je ręcznie, naciśnij dwukrotnie przycisk podświetlenia. Jeśli artefakty często wracają, ustaw pełne odświeżenie co `value` częściowych odświeżeń.
